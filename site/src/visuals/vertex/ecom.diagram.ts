import { defineDiagram } from "@docframes/diagram/validate"

/**
 * Chương 2, mục 2.3: a fashion shop online using Vertex AI on top of its data platform.
 * Four flows, labelled on the edges: Đ (ban đêm, AI processor), K (khi khách hỏi, AI consumer),
 * G (gợi ý trang chủ, AI consumer), S (mỗi sáng, AI operator). Facts: notes/vertex-ai-components.md.
 */
const n = (col: number, row: number) => ({ col, row })

export const vertexEcom = defineDiagram({
  schemaVersion: 1,
  id: "vertex-ecom",
  title: "Shop thời trang online dùng Vertex AI trên Data Platform",
  description:
    "Bốn luồng chạy trên cùng một Data Platform: ban đêm AI gắn thuộc tính và tạo embedding (Đ), khách hỏi chatbot (K), trang chủ gợi ý sản phẩm (G), mỗi sáng agent kiểm tra pipeline (S).",
  layout: { mode: "grid" },
  groups: [
    { id: "dp", label: "Dịch vụ Data Platform · Google Cloud" },
    { id: "vertex", label: "Vertex AI · Gemini Enterprise Agent Platform" },
    { id: "v1", label: "V1 · Model", parent: "vertex" },
    { id: "v2", label: "V2 · Build & Train", parent: "vertex" },
    { id: "v3", label: "V3 · Knowledge", parent: "vertex" },
    { id: "v4", label: "V4 · Serve & Agent", parent: "vertex" },
    { id: "v5", label: "V5 · Govern & Operate", parent: "vertex" },
    { id: "users", label: "Người dùng của shop" },
  ],
  nodes: [
    // ---- Data Platform
    { id: "files", docs: "vertex/docs/cloud-storage", kind: "storage", label: "Ảnh, mô tả, review", sublabel: "Cloud Storage", group: "dp", pos: n(0, 0),
      explanation: "Ảnh sản phẩm, mô tả do nhà cung cấp gửi, review của khách. DE đưa chúng vào Cloud Storage." },
    { id: "bq-raw", docs: "vertex/docs/bigquery", kind: "storage", label: "products · reviews", sublabel: "BigQuery", group: "dp", pos: n(0, 1.3),
      explanation: "Bảng sản phẩm và review trong BigQuery. Mỗi dòng sản phẩm có URI trỏ tới ảnh ở Cloud Storage." },
    { id: "bq-ai", docs: "vertex/docs/bigquery-ai", kind: "compute", label: "BigQuery AI functions", sublabel: "AI.GENERATE_TEXT · EMBEDDING", group: "dp", pos: n(1.25, 1.3), emphasis: true,
      explanation: "Một job SQL chạy hằng đêm gọi Gemini qua remote model: trích thuộc tính (loại, chất liệu, mùa), đọc cảm xúc và lý do trong review, tạo embedding cho từng sản phẩm. Đây là AI processor ngay trong luồng transform của DE." },
    { id: "bq-attr", docs: "vertex/docs/bigquery", kind: "storage", label: "Thuộc tính · embedding", sublabel: "BigQuery", group: "dp", pos: n(0, 2.6),
      explanation: "Kết quả của Gemini ghi về bảng: cột loai, chat_lieu, mua, cảm xúc review, và cột embedding." },
    { id: "gcs-emb", docs: "vertex/docs/cloud-storage", kind: "storage", label: "File embedding", sublabel: "Cloud Storage", group: "dp", pos: n(1.25, 2.6),
      explanation: "Embedding xuất ra Cloud Storage, vì Vector Search cập nhật index kiểu batch bằng file ở Cloud Storage." },
    { id: "bq-orders", docs: "vertex/docs/bigquery", kind: "storage", label: "Đơn hàng · giá · tồn kho", sublabel: "BigQuery", group: "dp", pos: n(0, 3.9),
      explanation: "Lịch sử đơn hàng, giá, tồn kho. Là nguồn train model gợi ý, nguồn feature của khách, và nơi agent tra giá và tồn kho." },
    { id: "bigtable", docs: "vertex/docs/bigtable", kind: "storage", label: "Bigtable", sublabel: "feature online", group: "dp", pos: n(1.25, 5.2),
      explanation: "Online store của Feature Store: đồng bộ liên tục từ BigQuery để Endpoint đọc feature của khách trong vài mili giây." },

    // ---- V1
    { id: "gemini", docs: "vertex/docs/maas", kind: "service", label: "Gemini", sublabel: "Model as a Service", group: "v1", pos: n(2.6, 1.3), emphasis: true,
      explanation: "Model được gọi qua API, không phải deploy: BigQuery gọi nó ban đêm, agent gọi nó khi khách hỏi." },

    // ---- V2
    { id: "training", docs: "vertex/docs/managed-training", kind: "compute", label: "Managed Training", sublabel: "model gợi ý", group: "v2", pos: n(3.85, 3.9),
      explanation: "Train model 'khách mua A thường mua B' từ lịch sử đơn hàng trong BigQuery." },

    // ---- V3
    { id: "vector", docs: "vertex/docs/vector-search", kind: "storage", label: "Vector Search", sublabel: "index sản phẩm · batch", group: "v3", pos: n(5.1, 2.6),
      explanation: "Index embedding của sản phẩm, cập nhật batch mỗi đêm. Câu 'áo giữ ấm' tìm ra 'áo phao lông vũ' dù không trùng chữ." },
    { id: "feature", docs: "vertex/docs/feature-store", kind: "storage", label: "Feature Store", sublabel: "offline = BigQuery", group: "v3", pos: n(5.1, 5.2),
      explanation: "Feature của khách (nhóm giá hay mua, danh mục hay xem) định nghĩa trên bảng BigQuery, phục vụ online qua Bigtable." },

    // ---- V4
    { id: "agent", docs: "vertex/docs/agent-runtime", kind: "compute", label: "Agent tư vấn", sublabel: "ADK · Agent Runtime", group: "v4", pos: n(6.35, 1.3), emphasis: true,
      explanation: "Agent viết bằng ADK, chạy trên Agent Runtime. Hiểu câu hỏi bằng Gemini, tìm sản phẩm bằng Vector Search, tra giá và tồn kho bằng BigQueryToolset (chặn ghi), rồi trả lời kèm link." },
    { id: "ops-agent", docs: "vertex/docs/agent-runtime", kind: "compute", label: "Agent vận hành", sublabel: "BigQueryToolset", group: "v4", pos: n(6.35, 3.9),
      explanation: "Mỗi sáng đọc các bảng của Data Platform, dùng detect_anomalies để tìm bảng thiếu dữ liệu hay số liệu bất thường, rồi báo cho DE." },
    { id: "endpoint", docs: "vertex/docs/online-inference", kind: "service", label: "Endpoint gợi ý", sublabel: "Online Inference", group: "v4", pos: n(6.35, 5.2),
      explanation: "Model gợi ý deploy từ Model Registry ra Endpoint. Trang chủ gọi mỗi khi khách mở web, kèm feature realtime từ Feature Store." },

    // ---- V5
    { id: "registry", docs: "vertex/docs/model-registry", kind: "storage", label: "Model Registry", sublabel: "phiên bản model", group: "v5", pos: n(3.85, 6.5),
      explanation: "Lưu từng phiên bản model gợi ý; bản nào tốt thì deploy." },
    { id: "evals", docs: "vertex/docs/evals", kind: "concept", label: "Evals", sublabel: "chấm câu trả lời", group: "v5", pos: n(5.1, 6.5),
      explanation: "Chấm câu trả lời và hành trình của agent tư vấn: có đúng sản phẩm, có bám dữ liệu không." },
    { id: "observe", docs: "vertex/docs/agent-governance", kind: "concept", label: "Observability", sublabel: "trace agent", group: "v5", pos: n(6.35, 6.5),
      explanation: "Trace từng bước agent làm, để debug khi agent trả lời sai." },

    // ---- users
    { id: "customer", kind: "actor", label: "Khách", sublabel: "áo ấm đi Đà Lạt, dưới 500k", group: "users", pos: n(7.7, 1.3),
      explanation: "Khách gõ câu hỏi tự nhiên vào chatbot của shop." },
    { id: "de", kind: "actor", label: "Team DE", sublabel: "nhận báo cáo sáng", group: "users", pos: n(7.7, 3.9),
      explanation: "Nhận báo cáo của agent vận hành và xử lý lỗi pipeline." },
    { id: "home", kind: "client", label: "Trang chủ", sublabel: "gợi ý cho bạn", group: "users", pos: n(7.7, 5.2),
      explanation: "Mục 'gợi ý cho bạn' trên trang chủ, lấy từ Endpoint gợi ý." },
  ],
  edges: [
    // Đ · ban đêm · AI processor
    { from: "files", to: "bq-raw", variant: "data", label: "Đ1 nạp" },
    { from: "bq-raw", to: "bq-ai", variant: "data", label: "Đ2 SQL" },
    { from: "bq-ai", to: "gemini", variant: "control", label: "Đ2 gọi model" },
    { from: "bq-ai", to: "bq-attr", variant: "data", label: "Đ3 ghi kết quả" },
    { from: "bq-attr", to: "gcs-emb", variant: "data", label: "Đ4 xuất" },
    { from: "gcs-emb", to: "vector", variant: "data", label: "Đ5 batch update" },
    // K · khi khách hỏi · AI consumer
    { from: "customer", to: "agent", variant: "data", label: "K1 hỏi" },
    { from: "agent", to: "gemini", variant: "control", label: "K2 hiểu câu hỏi" },
    { from: "agent", to: "vector", variant: "control", label: "K3 tìm theo nghĩa" },
    { from: "agent", to: "bq-orders", variant: "control", label: "K4 giá, tồn kho" },
    // G · gợi ý trang chủ · AI consumer
    { from: "bq-orders", to: "training", variant: "data", label: "G1 lịch sử mua" },
    { from: "training", to: "registry", variant: "data", label: "G2" },
    { from: "registry", to: "endpoint", variant: "control", label: "G3 deploy" },
    { from: "bq-orders", to: "feature", variant: "data", label: "G4 feature" },
    { from: "feature", to: "bigtable", variant: "dashed", label: "online" },
    { from: "feature", to: "endpoint", variant: "data", label: "G5 realtime" },
    { from: "endpoint", to: "home", variant: "data", label: "G6 gợi ý" },
    // S · mỗi sáng · AI operator
    { from: "ops-agent", to: "bq-attr", variant: "control", label: "S1 kiểm tra bảng" },
    { from: "ops-agent", to: "de", variant: "data", label: "S2 báo lỗi" },
    // V5
    { from: "agent", to: "observe", variant: "dashed", label: "trace" },
    { from: "agent", to: "evals", variant: "dashed" },
  ],
})
