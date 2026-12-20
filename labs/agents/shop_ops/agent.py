"""Agent vận hành Data Platform (Lab 11, vai AI operator).
Agent đọc metadata, không đọc dữ liệu nghiệp vụ để trả lời. Lớp metadata của bộ lab có năm nguồn:
- Lưu trữ: file trong bucket (Cloud Storage JSON API).
- Bảng: danh sách, số dòng, dung lượng, schema, mô tả (INFORMATION_SCHEMA của từng dataset, Knowledge Catalog).
- Code: manifest pipeline và file SQL của từng tầng (labs/metadata/pipeline.yaml, labs/sql).
- Lịch sử chạy: job lỗi, lineage và tần suất đọc bảng (INFORMATION_SCHEMA.JOBS).
- Runbook: cách vận hành (labs/metadata/runbook.md), nạp vào instruction.
Agent chỉ đọc. Người duyệt rồi mới sửa."""
import os
import re
from collections import defaultdict
from pathlib import Path

import google.auth
from google.adk.agents import Agent
from google.adk.tools.mcp_tool import McpToolset, StreamableHTTPConnectionParams
from google.auth.transport.requests import AuthorizedSession, Request
from google.cloud import bigquery

PROJECT, REGION = os.environ["PROJECT_ID"], os.environ["REGION"]
BUCKET = os.getenv("BUCKET", f"{PROJECT}-shop")
LABS = Path(__file__).resolve().parents[2]  # thư mục chứa agents, sql, metadata
DATASETS = ("shop_raw", "shop_stg", "shop_mart", "shop_ai", "shop_graph")
CAP = 100 * 1024**2

client = bigquery.Client(project=PROJECT, location=REGION)
_creds, _ = google.auth.default(scopes=["https://www.googleapis.com/auth/cloud-platform"])


def _rows(sql: str, *params) -> list[dict]:
    config = bigquery.QueryJobConfig(maximum_bytes_billed=CAP, query_parameters=list(params))
    return [{k: str(v) for k, v in r.items()} for r in client.query(sql, job_config=config).result(max_results=50)]


# --- 1. Lưu trữ ---

def storage_inventory(prefix: str = "") -> dict:
    """Kiểm kê file trong bucket của lab: số file, dung lượng và lần cập nhật cuối, gom theo thư mục hai cấp.

    Args:
        prefix: chỉ xem một thư mục, ví dụ "raw/". Để trống là cả bucket.
    """
    session, url, token = AuthorizedSession(_creds), f"https://storage.googleapis.com/storage/v1/b/{BUCKET}/o", None
    groups = defaultdict(lambda: {"files": 0, "bytes": 0, "last_updated": ""})
    while True:
        params = {"prefix": prefix, "fields": "items(name,size,updated),nextPageToken", "pageToken": token}
        page = session.get(url, params={k: v for k, v in params.items() if v}).json()
        if "error" in page:
            return {"error": page["error"].get("message")}
        for o in page.get("items", []):
            g = groups["/".join(o["name"].split("/")[:2])]
            g["files"] += 1
            g["bytes"] += int(o["size"])
            g["last_updated"] = max(g["last_updated"], o["updated"])
        token = page.get("nextPageToken")
        if not token:
            break
    return {"bucket": BUCKET, "folders": dict(sorted(groups.items())),
            "total_files": sum(g["files"] for g in groups.values()),
            "total_bytes": sum(g["bytes"] for g in groups.values())}


# --- 2. Bảng ---

def table_inventory(dataset: str) -> dict:
    """Liệt kê bảng và view của một dataset: loại, số dòng, dung lượng, lần cập nhật cuối. View không có số dòng.

    Args:
        dataset: shop_raw, shop_stg, shop_mart, shop_ai hoặc shop_graph.
    """
    if dataset not in DATASETS:
        return {"error": "dataset không nằm trong danh sách được đọc"}
    return {"tables": _rows(f"""
        SELECT t.table_name, t.table_type, SUM(p.total_rows) AS so_dong, SUM(p.total_logical_bytes) AS dung_luong_bytes,
               MAX(p.last_modified_time) AS cap_nhat_cuoi
        FROM {dataset}.INFORMATION_SCHEMA.TABLES AS t
        LEFT JOIN {dataset}.INFORMATION_SCHEMA.PARTITIONS AS p USING (table_name)
        GROUP BY 1, 2 ORDER BY 1""")}


def get_schema(dataset: str) -> dict:
    """Đọc tên bảng, cột, kiểu dữ liệu và mô tả của một dataset.

    Args:
        dataset: shop_raw, shop_stg, shop_mart, shop_ai hoặc shop_graph.
    """
    if dataset not in DATASETS:
        return {"error": "dataset không nằm trong danh sách được đọc"}
    return {"columns": _rows(f"""
        SELECT table_name, STRING_AGG(CONCAT(field_path, ' ', data_type, IF(description IS NULL, '', CONCAT(' -- ', description))), '\\n') AS columns
        FROM {dataset}.INFORMATION_SCHEMA.COLUMN_FIELD_PATHS GROUP BY table_name""")}


# --- 3. Code ---

def read_pipeline() -> dict:
    """Đọc manifest pipeline: mỗi bước thuộc tầng nào, file code nào, đọc bảng nào, ghi bảng nào, và ai dùng kết quả."""
    return {"pipeline_yaml": (LABS / "metadata" / "pipeline.yaml").read_text()}


def read_sql_file(name: str) -> dict:
    """Đọc một file trong thư mục sql, ví dụ code của một bước pipeline.

    Args:
        name: tên file, ví dụ 02b_marts.sql.
    """
    if not re.fullmatch(r"[\w-]+\.sql", name) or not (LABS / "sql" / name).exists():
        return {"error": "không có file này"}
    return {"sql": (LABS / "sql" / name).read_text()}


# --- 4. Lịch sử chạy ---

def list_failed_jobs() -> dict:
    """Liệt kê tối đa 10 job BigQuery lỗi trong 24 giờ qua: câu SQL, thông báo lỗi, thời điểm."""
    return {"failed_jobs": _rows(f"""
        SELECT creation_time, job_id, error_result.reason AS reason, error_result.message AS message, query
        FROM `region-{REGION}`.INFORMATION_SCHEMA.JOBS
        WHERE creation_time > TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 24 HOUR)
          AND error_result IS NOT NULL AND COALESCE(statement_type, '') != 'SCRIPT'
        ORDER BY creation_time DESC LIMIT 10""")}


def table_lineage(table: str) -> dict:
    """Lineage quan sát được từ lịch sử job 30 ngày: job nào ghi vào bảng và đọc từ đâu, bảng nào được ghi ra từ bảng này.

    Args:
        table: dạng dataset.bảng, ví dụ shop_mart.fct_order_item.
    """
    if not re.fullmatch(r"shop_\w+\.\w+", table):
        return {"error": "bảng phải có dạng dataset.bảng"}
    ds, tb = table.split(".")
    base = f"""
        SELECT CONCAT(j.destination_table.dataset_id, '.', j.destination_table.table_id) AS dich, j.statement_type,
               ARRAY_TO_STRING(ARRAY(SELECT DISTINCT CONCAT(r.dataset_id, '.', r.table_id) FROM UNNEST(j.referenced_tables) AS r ORDER BY 1), ', ') AS nguon,
               MAX(j.creation_time) AS lan_cuoi
        FROM `region-{REGION}`.INFORMATION_SCHEMA.JOBS AS j
        WHERE j.creation_time > TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 30 DAY) AND j.error_result IS NULL
          AND j.statement_type IN ('CREATE_TABLE_AS_SELECT', 'INSERT', 'MERGE', 'LOAD_DATA', 'EXPORT_DATA')"""
    p = (bigquery.ScalarQueryParameter("ds", "STRING", ds), bigquery.ScalarQueryParameter("tb", "STRING", tb))
    upstream = _rows(base + " AND j.destination_table.dataset_id = @ds AND j.destination_table.table_id = @tb GROUP BY 1, 2, 3", *p)
    downstream = _rows(base + """ AND EXISTS (SELECT 1 FROM UNNEST(j.referenced_tables) AS r WHERE r.dataset_id = @ds AND r.table_id = @tb)
          GROUP BY 1, 2, 3""", *p)
    return {"ghi_vao_bang": upstream, "doc_tu_bang": downstream,
            "luu_y": "Job đọc view được ghi là đọc bảng gốc bên dưới view. Đối chiếu với read_pipeline."}


def table_usage(days: int = 7) -> dict:
    """Tần suất đọc từng bảng shop_* bằng câu SELECT trong N ngày qua, nhiều nhất trước.

    Args:
        days: số ngày nhìn lại, tối đa 30.
    """
    return {"usage": _rows(f"""
        SELECT CONCAT(r.dataset_id, '.', r.table_id) AS bang, COUNT(*) AS so_lan_doc, MAX(j.creation_time) AS lan_doc_cuoi
        FROM `region-{REGION}`.INFORMATION_SCHEMA.JOBS AS j, UNNEST(j.referenced_tables) AS r
        WHERE j.creation_time > TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL {min(max(int(days), 1), 30)} DAY)
          AND j.statement_type = 'SELECT' AND r.dataset_id LIKE 'shop_%'
        GROUP BY 1 ORDER BY 2 DESC""")}


# --- Bằng chứng: xem vài dòng dữ liệu khi lỗi do dữ liệu ---

def dry_run(sql: str) -> dict:
    """Kiểm tra một câu SQL mà không chạy: trả về lỗi cú pháp, hoặc loại câu lệnh và số byte sẽ quét.

    Args:
        sql: câu SQL cần kiểm tra.
    """
    try:
        job = client.query(sql, job_config=bigquery.QueryJobConfig(dry_run=True, use_query_cache=False))
        return {"ok": True, "statement_type": job.statement_type, "bytes": job.total_bytes_processed}
    except Exception as e:
        return {"ok": False, "error": str(e)[:800]}


def run_select(sql: str) -> dict:
    """Chạy một câu SELECT để xem vài dòng làm bằng chứng, tối đa 50 dòng. Mọi loại câu lệnh khác bị từ chối.

    Args:
        sql: một câu SELECT.
    """
    check = dry_run(sql)
    if not check["ok"]:
        return check
    if check["statement_type"] != "SELECT":  # BigQuery tự phân loại câu lệnh, chắc hơn dò chữ trong SQL
        return {"ok": False, "error": "chỉ được chạy SELECT"}
    try:
        return {"ok": True, "rows": _rows(sql)}
    except Exception as e:
        return {"ok": False, "error": str(e)[:800]}


# --- 5. Knowledge Catalog: tìm bảng theo nghĩa và đọc mô tả qua remote MCP server ---

def _catalog_headers(_context) -> dict:
    if not _creds.valid:
        _creds.refresh(Request())
    return {"Authorization": f"Bearer {_creds.token}", "x-goog-user-project": PROJECT}


catalog = McpToolset(
    connection_params=StreamableHTTPConnectionParams(url="https://dataplex.googleapis.com/mcp"),
    tool_filter=["search_entries", "lookup_context"],  # hai tool chỉ đọc
    header_provider=_catalog_headers,
)

RUNBOOK = (LABS / "metadata" / "runbook.md").read_text()

root_agent = Agent(
    name="shop_ops",
    model="gemini-3.8-flash",
    description="Vận hành Data Platform bằng metadata: kiểm kê, lineage, job lỗi, tần suất sử dụng.",
    instruction=f"""Bạn hỗ trợ Data Engineer vận hành Data Platform của một shop thời trang, project {PROJECT}, bucket {BUCKET}.
Trả lời bằng tiếng Việt, ngắn gọn, mỗi kết luận kèm bằng chứng bằng số.
Chưa biết bảng nào chứa thông tin cần tìm: gọi search_entries với projectId {PROJECT}, rồi lookup_context.
Làm theo runbook dưới đây.

{RUNBOOK}""",
    tools=[storage_inventory, table_inventory, get_schema, read_pipeline, read_sql_file,
           list_failed_jobs, table_lineage, table_usage, dry_run, run_select, catalog],
)
