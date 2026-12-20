# 6. Các bậc trưởng thành và công cụ

Khung này không phải phần mềm nên không có "phiên bản". Thay vào đó, doanh nghiệp đi qua **các bậc trưởng thành**. Mỗi bậc sửa một nhóm lỗi đã gặp ở [trang 2](02-problem.md) và mở thêm được contract mới.

## Các bậc trưởng thành

| Bậc | Có thêm gì | Sửa lỗi nào ở trang 2 | Contract làm được |
|---|---|---|---|
| **0 · Bypass** | AI đọc thẳng nguồn, tự xử lý | Không sửa lỗi nào | PoC, demo |
| **1 · Quan hệ** | Ingest vào raw zone, transform có cấu trúc, master entity ID, dedup, hình dạng quan hệ | Lỗi 1 (một khách nhiều mã), lỗi 2 (trùng yêu cầu) | BI cơ bản, DS trên bảng |
| **2 · Ngữ nghĩa + metadata** | Semantic layer, catalog, lineage, dataset có version, feature point-in-time | Lỗi 3 (metric lệch), lỗi 7 (không tái lập, leakage) | BI nhất quán, ML production, text-to-SQL |
| **3 · Phi cấu trúc thành dữ liệu hạng nhất** | AI processor nằm trong transform, hình dạng vector và đồ thị dùng chung master ID, ACL và tag PII đi theo chunk | Lỗi 4 (index cũ), lỗi 5 (lộ PII), lỗi 6 (tin nhầm trường AI) | RAG có phân quyền, mining trên đồ thị |
| **4 · Vòng khép kín** | Contract agent ghép 4 hình dạng + metadata, AI for DP, feedback được ingest lại | Ngăn lỗi tái diễn nhờ DQ tự đề xuất và nhãn thật từ feedback | Agent production, DP tự cải tiến |

Hai lưu ý khi dùng bảng này:

- **Không nhảy bậc.** Agent ở bậc 4 phụ thuộc gần như mọi thứ ở bậc 1–3. Làm agent khi chưa có master ID và metadata thì sẽ gặp lại đúng các lỗi ở trang 2.
- **Bậc 0 vẫn hợp lệ cho PoC**, với điều kiện dữ liệu được đăng ký trong catalog. Được bypass về vật lý, không được bypass về quản trị.

## Thành phần nào dùng công cụ gì

Repo này dùng **Google Cloud và Vertex AI** để thực hành. Bảng dưới gợi ý dịch vụ cho từng thành phần, kèm lựa chọn mã nguồn mở tương đương.

> Đây là kiến thức nền (`background`), chưa được kiểm chứng bằng lab trong repo. Tên và tính năng dịch vụ thay đổi theo thời gian: kiểm tra tài liệu chính thức trước khi dùng.

| Thành phần | Trên GCP | Lựa chọn khác thường gặp |
|---|---|---|
| Raw zone | Cloud Storage | S3, ADLS, MinIO |
| Ingest (CDC, stream, batch) | Datastream, Pub/Sub, Dataflow | Debezium, Kafka, Airbyte |
| Transform có cấu trúc | BigQuery + Dataform hoặc dbt | Spark, dbt trên warehouse khác |
| Transform phi cấu trúc | Gemini trên Vertex AI, Document AI, Speech-to-Text, Vertex AI embeddings | Model mã nguồn mở (OCR, Whisper, LLM) chạy trên Spark hoặc Ray |
| Hình dạng quan hệ | BigQuery | Snowflake, Postgres, Iceberg + Trino |
| Hình dạng ngữ nghĩa | Looker (LookML), dbt Semantic Layer (MetricFlow) | Cube, MetricFlow tự vận hành |
| Hình dạng vector | Vertex AI Vector Search, vector search trong BigQuery, AlloyDB (pgvector) | pgvector, Qdrant, Milvus |
| Hình dạng đồ thị | Spanner Graph | Neo4j, Apache AGE |
| Metadata interfaces, lineage | Dataplex Universal Catalog | DataHub, OpenMetadata, OpenLineage |
| Feature (quan hệ + thời gian) | Vertex AI Feature Store | Feast |
| Contract ML | Vertex AI Training, Model Registry, Endpoints, Pipelines | MLflow, Kubeflow |
| Contract LLM / agent | Vertex AI Agent Builder, Agent Development Kit (ADK) | LangGraph, LlamaIndex |
| Contract AI for DP | Gemini trong BigQuery và Dataplex | Agent tự xây đọc catalog qua API |

Các lab sau trong repo sẽ đi lần lượt từng dòng của bảng này, theo đúng ví dụ TechMart.

Trang cuối, cũng là trang chính của khoá học: [phối hợp DE × AI engineer](07-collaboration.md).
