"""Trợ lý mua sắm (Lab 10): một agent dùng ba định dạng dữ liệu của Data Platform.
- Vector (Lab 6): tìm sản phẩm theo nghĩa trên Agent Retrieval.
- Graph (Lab 7): khách mua món này còn mua gì, trên BigQuery Graph.
- Bảng (Lab 2): giá và tồn kho ở BigQuery."""
import os

from google.adk.agents import Agent
from google.cloud import bigquery, vectorsearch_v1

PROJECT, REGION = os.environ["PROJECT_ID"], os.environ["REGION"]
COLLECTION = f"projects/{PROJECT}/locations/{REGION}/collections/products"  # Agent Retrieval, Lab 6


def _query(sql: str, *params) -> list[dict]:
    client = bigquery.Client(project=PROJECT, location=REGION)
    config = bigquery.QueryJobConfig(query_parameters=list(params), maximum_bytes_billed=100 * 1024**2)
    return [dict(r) for r in client.query(sql, job_config=config).result()]


def search_products(need: str, max_price: int = 100_000_000) -> dict:
    """Tìm sản phẩm hợp với nhu cầu của khách, chỉ lấy hàng còn trong kho.

    Args:
        need: nhu cầu bằng lời thường, ví dụ "áo ấm đi Đà Lạt".
        max_price: giá cao nhất khách chấp nhận, đơn vị đồng.
    """
    # Bước 1: tìm theo nghĩa trên Agent Retrieval (collection tạo ở Lab 6). Lời khách gửi dạng chữ,
    # Agent Retrieval tự tạo vector cho câu hỏi bằng cùng model với sản phẩm.
    hits = vectorsearch_v1.DataObjectSearchServiceClient().search_data_objects(
        request=vectorsearch_v1.SearchDataObjectsRequest(
            parent=COLLECTION,
            semantic_search=vectorsearch_v1.SemanticSearch(
                search_text=need, search_field="embedding",
                task_type=vectorsearch_v1.EmbeddingTaskType.RETRIEVAL_QUERY, top_k=30,
                output_fields=vectorsearch_v1.OutputFields(data_fields=["product_name"])))).results
    # Giữ đúng thứ tự Agent Retrieval trả về: phần tử đầu là gần nghĩa nhất.
    rank = {h.data_object.name.split("/")[-1]: i for i, h in enumerate(hits)}
    if not rank:
        return {"products": []}
    # Bước 2: giá và tồn kho đổi thường xuyên nên không nằm trong vector database, tra ở BigQuery.
    rows = _query("""
        SELECT p.product_id, p.product_name, p.list_price, ARRAY_AGG(i.size) AS sizes_in_stock
        FROM shop_mart.dim_product AS p
        JOIN shop_raw.inventory AS i ON i.product_id = p.product_id AND i.on_hand > 0
        WHERE p.product_id IN UNNEST(@ids) AND p.list_price <= @max_price
        GROUP BY 1, 2, 3""",
        bigquery.ArrayQueryParameter("ids", "STRING", list(rank)),
        bigquery.ScalarQueryParameter("max_price", "INT64", max_price))  # tham số hoá: lời khách không ghép thẳng vào SQL
    rows.sort(key=lambda r: rank[r["product_id"]])
    return {"products": rows[:5]}


def bought_together(product_id: str) -> dict:
    """Tìm các sản phẩm mà khách đã mua món này cũng hay mua, kèm số khách. Dùng khi khách hỏi nên mua kèm gì.

    Args:
        product_id: mã sản phẩm, ví dụ P097, lấy từ kết quả search_products.
    """
    # Câu hỏi hai bước trên graph của Lab 7: sản phẩm <- khách -> sản phẩm khác.
    rows = _query("""
        GRAPH shop_graph.commerce
        MATCH (p:Product)<-[:Bought]-(:Customer)-[:Bought]->(other:Product)
        WHERE p.product_id = @pid AND other.product_id != p.product_id
        RETURN other.product_id, other.product_name, other.list_price, COUNT(*) AS so_khach
        GROUP BY other.product_id, other.product_name, other.list_price
        ORDER BY so_khach DESC, other.product_id
        LIMIT 5""", bigquery.ScalarQueryParameter("pid", "STRING", product_id))
    return {"bought_together": rows}


root_agent = Agent(
    name="shop_assistant",
    model="gemini-3.8-flash",
    description="Trợ lý mua sắm: tìm sản phẩm theo nhu cầu và gợi ý mua kèm.",
    instruction="""Bạn là trợ lý mua sắm của một shop thời trang. Nói tiếng Việt, thân thiện, tối đa 5 câu.
- Khách cần tìm đồ: gọi search_products. Chỉ giới thiệu sản phẩm có trong kết quả, nêu đúng tên, giá và size còn hàng.
- Khách hỏi nên mua kèm gì với một món: gọi bought_together với mã của món đó, nói rõ là "khách mua món này cũng mua".
- Không tìm thấy thì nói là shop chưa có. Không gợi ý gượng.""",
    tools=[search_products, bought_together],
)
