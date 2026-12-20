import { defineDiagram } from "@docframes/diagram/validate"

/**
 * Vertex AI (now Gemini Enterprise Agent Platform), component by component, and how it connects to the data platform.
 * Every fact comes from Google's docs; the facts and links are in notes/vertex-ai-components.md (F1–F22, L1–L11).
 */
const n = (col: number, row: number) => ({ col, row })

export const vertexComponents = defineDiagram({
  schemaVersion: 1,
  id: "vertex-components",
  title: "Vertex AI (Gemini Enterprise Agent Platform): thành phần và cách nối với Data Platform",
  description:
    "Khung lớn ở giữa là Vertex (Gemini Enterprise Agent Platform) với 5 lớp: Model, Build & Train, Knowledge, Serve & Agent, Govern & Operate. Bên trái là các dịch vụ Data Platform trên Google Cloud; bên phải là sản phẩm Google ngoài Vertex và ứng dụng của doanh nghiệp. Mỗi đường L1–L11 là một điểm Vertex lấy dữ liệu hoặc trả kết quả.",
  layout: { mode: "grid" },
  // Who owns each box: Data Platform services on Google Cloud, Vertex itself (its 5 layers inside one box),
  // Google products outside Vertex, and the company's own apps.
  groups: [
    { id: "dp", label: "Dịch vụ Data Platform · Google Cloud" },
    { id: "vertex", label: "Vertex AI · Gemini Enterprise Agent Platform" },
    { id: "v1", label: "V1 · Model", parent: "vertex" },
    { id: "v2", label: "V2 · Build & Train", parent: "vertex" },
    { id: "v3", label: "V3 · Knowledge", parent: "vertex" },
    { id: "v4", label: "V4 · Serve & Agent", parent: "vertex" },
    { id: "v5", label: "V5 · Govern & Operate (xuyên suốt)", parent: "vertex" },
    { id: "google", label: "Google, ngoài Vertex" },
    { id: "users", label: "Ứng dụng của doanh nghiệp" },
  ],
  nodes: [
    // ---- Data Platform
    { id: "gcs", docs: "vertex/docs/cloud-storage", kind: "storage", label: "Cloud Storage", sublabel: "file, ảnh, PDF, JSONL", group: "dp", pos: n(0, 0.3),
      explanation: "Storage của DP. Vertex đọc file từ đây để train, nạp Vector Search (batch), import vào RAG Engine, Agent Search, và đọc/ghi Batch Inference." },
    { id: "bq", docs: "vertex/docs/bigquery", kind: "storage", label: "BigQuery", sublabel: "bảng đã tổ chức", group: "dp", pos: n(0, 1.7), emphasis: true,
      explanation: "Trung tâm nối với Vertex: offline store của Feature Store, input/output của Batch Inference, nguồn của Agent Search (sync 1/3/5 ngày), baseline của Model Monitoring, nơi agent truy vấn và ghi log." },
    { id: "bq-ai", docs: "vertex/docs/bigquery-ai", kind: "compute", label: "BigQuery AI functions", sublabel: "AI.GENERATE_TEXT · EMBEDDING", group: "dp", pos: n(0, 3.1), emphasis: true,
      explanation: "Transform gọi model của Vertex bằng SQL qua remote model: sinh text, phân loại, trích thuộc tính, tạo embedding ngay trong bảng. Đây là chỗ AI processor nằm trong luồng của DE. Model và bảng phải cùng region." },
    { id: "bqml", docs: "vertex/docs/bigquery-ml", kind: "compute", label: "BigQuery ML", sublabel: "train bằng SQL", group: "dp", pos: n(0, 4.4),
      explanation: "Model train bằng SQL trong BigQuery, đăng ký được vào Model Registry (MODEL_REGISTRY / ALTER MODEL) để đánh phiên bản và deploy ra Endpoint. Remote model thì không đăng ký được." },
    { id: "bigtable", docs: "vertex/docs/bigtable", kind: "storage", label: "Bigtable", sublabel: "online store của feature", group: "dp", pos: n(0, 5.7),
      explanation: "Kiểu online serving Google khuyên dùng cho Feature Store: đồng bộ liên tục từ BigQuery, độ trễ thấp. Không quản lý embedding; dòng xoá ở nguồn vẫn còn trong feature view." },

    // ---- V1 Model
    { id: "studio", docs: "vertex/docs/agent-studio", kind: "client", label: "Agent Studio", sublabel: "thử prompt · tên cũ Vertex AI Studio", group: "v1", pos: n(1.5, 0),
      explanation: "Giao diện thử prompt, so sánh model, quản lý prompt. Tên cũ: Vertex AI Studio." },
    { id: "garden", docs: "vertex/docs/model-garden", kind: "concept", label: "Model Garden", sublabel: "Google · đối tác · open", group: "v1", pos: n(1.5, 1.1),
      explanation: "Danh mục model để tìm, thử, tuỳ chỉnh và deploy: model của Google, của đối tác và mã nguồn mở. Nền tảng có hơn 200 foundation model." },
    { id: "maas", docs: "vertex/docs/maas", kind: "service", label: "Model as a Service", sublabel: "Gemini · Claude · Llama", group: "v1", pos: n(1.5, 2.2), emphasis: true,
      explanation: "Gọi model qua API, không phải tự deploy: Gemini, Imagen, Veo, Claude, Llama, DeepSeek… Đây là model mà BigQuery AI functions, RAG Engine và agent gọi tới." },
    { id: "pretrained", docs: "vertex/docs/pretrained-apis", kind: "service", label: "Pre-trained APIs", sublabel: "vision · speech…", group: "v1", pos: n(1.5, 3.3),
      explanation: "Model dựng sẵn cho tác vụ cụ thể, gọi qua API." },

    // ---- V2 Build & Train
    { id: "notebook", docs: "vertex/docs/workbench", kind: "client", label: "Workbench · Colab Enterprise", sublabel: "notebook", group: "v2", pos: n(2.75, 0),
      explanation: "Notebook được quản lý để khám phá dữ liệu BigQuery, thử nghiệm model." },
    { id: "labeling", docs: "vertex/docs/data-labeling", kind: "service", label: "Data Labeling", sublabel: "gán nhãn", group: "v2", pos: n(2.75, 1.1),
      explanation: "Gán nhãn dữ liệu để train model có giám sát." },
    { id: "training", docs: "vertex/docs/managed-training", kind: "compute", label: "Managed Training", sublabel: "serverless · clusters · Ray", group: "v2", pos: n(2.75, 2.2),
      explanation: "Chạy job train trên hạ tầng của Google: Managed Training, Serverless Training, Managed Training Clusters, Ray. Dataset đọc từ Cloud Storage hoặc BigQuery. Tên cũ: Vertex AI Training." },
    { id: "automl", docs: "vertex/docs/automl", kind: "compute", label: "AutoML · Forecasting", sublabel: "không viết code model", group: "v2", pos: n(2.75, 3.3),
      explanation: "Train model ảnh, video, bảng và dự báo mà không phải tự viết code model." },
    { id: "tuning", docs: "vertex/docs/tuning", kind: "compute", label: "Tuning · RL", sublabel: "tinh chỉnh foundation model", group: "v2", pos: n(2.75, 4.4),
      explanation: "Tinh chỉnh foundation model, kể cả bằng Reinforcement Learning." },
    { id: "pipelines", docs: "vertex/docs/pipelines", kind: "queue", label: "Pipelines", sublabel: "Kubeflow · TFX", group: "v2", pos: n(2.75, 5.5),
      explanation: "Điều phối serverless chuỗi bước ML (chuẩn bị dữ liệu, train, đánh giá, deploy) viết bằng Kubeflow Pipelines hoặc TFX. Tự ghi lineage vào ML Metadata." },

    // ---- V3 Knowledge
    { id: "feature", docs: "vertex/docs/feature-store", kind: "storage", label: "Feature Store", sublabel: "offline = BigQuery", group: "v3", pos: n(4, 0.3), emphasis: true,
      explanation: "Feature nằm ở BigQuery (offline store). Online store chứa feature view, phục vụ giá trị mới nhất cho model realtime, chủ yếu qua Bigtable. Online serving 'Optimized' tắt hẳn ngày 17/02/2027." },
    { id: "vector", docs: "vertex/docs/vector-search", kind: "storage", label: "Vector Search", sublabel: "index batch / streaming", group: "v3", pos: n(4, 1.6),
      explanation: "Index embedding để tìm theo nghĩa. Batch: nạp file vector từ Cloud Storage. Streaming: upsert, truy vấn được sau vài giây. Chọn kiểu lúc tạo index, không chuyển đổi được. Bản 2.0 đổi tên thành Agent Retrieval." },
    { id: "rag", docs: "vertex/docs/rag-engine", kind: "service", label: "RAG Engine", sublabel: "corpus cho LLM", group: "v3", pos: n(4, 2.9),
      explanation: "Import tài liệu (Cloud Storage, Drive, Slack, Jira, SharePoint), cắt, embed và truy xuất cho LLM. Vector DB: RagManagedDb (mặc định), Vector Search hoặc Feature Store. File không đổi thì không index lại." },
    { id: "search", docs: "vertex/docs/agent-search", kind: "service", label: "Agent Search", sublabel: "tên cũ Vertex AI Search", group: "v3", pos: n(4, 4.2),
      explanation: "Search và recommendation dựng sẵn trên data store: website, BigQuery, Cloud Storage, Drive. Import BigQuery một lần hoặc định kỳ 1, 3, 5 ngày." },

    // ---- V4 Serve & Agent
    { id: "online", docs: "vertex/docs/online-inference", kind: "service", label: "Online Inference", sublabel: "Endpoints · realtime", group: "v4", pos: n(5.25, 0.3),
      explanation: "Deploy model (từ Model Registry hoặc Model Garden) ra Endpoint để gọi realtime, ví dụ gợi ý sản phẩm khi khách mở trang." },
    { id: "batch", docs: "vertex/docs/batch-inference", kind: "compute", label: "Batch Inference", sublabel: "BigQuery / JSONL", group: "v4", pos: n(5.25, 1.6),
      explanation: "Chạy model trên cả bảng hoặc cả file. Input BigQuery hoặc Cloud Storage; output bảng BigQuery hoặc JSONL. Với Gemini, dataset output phải cùng region với job." },
    { id: "garden-agent", docs: "vertex/docs/agent-garden", kind: "client", label: "Agent Garden · Designer", sublabel: "agent, tool mẫu · low-code", group: "v4", pos: n(5.25, 2.9),
      explanation: "Agent Garden có agent và tool mẫu; Agent Designer là trình dựng agent low-code (preview). Cả hai thuộc Agent Builder của nền tảng." },
    { id: "adk", docs: "vertex/docs/adk", kind: "client", label: "ADK", sublabel: "framework mã nguồn mở", group: "google", pos: n(8, 2.9),
      explanation: "Agent Development Kit: framework mã nguồn mở của Google, là cách chính để viết agent. Nó không phải dịch vụ được quản lý: code chạy ở đâu cũng được, rồi deploy lên Agent Runtime. BigQueryToolset cho agent chạy SQL, dự báo, phát hiện bất thường, chặn được thao tác ghi." },
    { id: "runtime", docs: "vertex/docs/agent-runtime", kind: "compute", label: "Agent Runtime", sublabel: "sessions · memory bank", group: "v4", pos: n(5.25, 4.2), emphasis: true,
      explanation: "Runtime được quản lý để chạy agent ở production: Sessions, Memory Bank, Code Execution; agent chạy liên tục được tới 7 ngày. Tên cũ: Vertex AI Agent Engine. Sessions, Memory Bank, Code Execution tính phí từ 28/01/2026." },

    // ---- V5 Govern & Operate
    { id: "registry", docs: "vertex/docs/model-registry", kind: "storage", label: "Model Registry", sublabel: "phiên bản model", group: "v5", pos: n(1.5, 6.9),
      explanation: "Lưu và đánh phiên bản model, gồm model train trên nền tảng và model BigQuery ML. Model phải có ở đây thì mới bật Model Monitoring." },
    { id: "metadata", docs: "vertex/docs/experiments", kind: "concept", label: "Experiments · ML Metadata", sublabel: "lineage", group: "v5", pos: n(2.75, 6.9),
      explanation: "Theo dõi các lần chạy thử, metric, và lineage do Pipelines ghi lại." },
    { id: "evals", docs: "vertex/docs/evals", kind: "concept", label: "Evals", sublabel: "chấm LLM và agent", group: "v5", pos: n(4, 6.9),
      explanation: "Chấm chất lượng LLM và agent: metric chấm bằng model (grounding, safety), metric tính toán (BLEU, ROUGE), metric tự viết; chấm cả hành trình lẫn câu trả lời cuối của agent. Tên cũ: Gen AI evaluation service." },
    { id: "monitoring", docs: "vertex/docs/model-monitoring", kind: "concept", label: "Model Monitoring", sublabel: "drift · chỉ model tabular", group: "v5", pos: n(5.25, 6.9),
      explanation: "Phát hiện drift của feature input và của output so với baseline từ BigQuery hoặc Cloud Storage. Bản v2 chỉ cho model tabular." },
    { id: "agent-gov", docs: "vertex/docs/agent-governance", kind: "concept", label: "Agent Registry · Identity · Gateway", sublabel: "observability · trace", group: "v5", pos: n(6.6, 6.9),
      explanation: "Quản trị agent: danh mục agent, tool, MCP server; identity riêng cho từng agent; gateway áp policy khi agent gọi tool; trace và dashboard (OpenTelemetry bật mặc định cho agent ADK mới từ 18/06/2026)." },

    // ---- Users
    { id: "app", kind: "client", label: "Web · app", sublabel: "khách hàng", group: "users", pos: n(8, 0.3),
      explanation: "Ứng dụng của doanh nghiệp gọi Endpoint, Agent Search hoặc agent để phục vụ khách." },
    { id: "gemini-app", docs: "vertex/docs/gemini-enterprise-app", kind: "actor", label: "Gemini Enterprise app", sublabel: "nhân viên dùng agent", group: "google", pos: n(8, 4.2),
      explanation: "Sản phẩm riêng của Google, không nằm trong Vertex: ứng dụng nơi nhân viên dùng agent. Agent ADK chạy trên Agent Runtime đăng ký được vào đây." },
  ],
  edges: [
    // DP → Vertex (L-numbers in notes/vertex-ai-components.md)
    { from: "bq-ai", to: "maas", variant: "data", label: "L1 SQL gọi model" },
    { from: "bq", to: "batch", variant: "data", label: "L2 input / output" },
    { from: "gcs", to: "training", variant: "data", label: "L3 dataset" },
    { from: "bqml", to: "registry", variant: "data", label: "L4 đăng ký" },
    { from: "bq", to: "feature", variant: "data", label: "L5 offline store" },
    { from: "feature", to: "bigtable", variant: "dashed", label: "online" },
    { from: "gcs", to: "vector", variant: "data", label: "L6 batch update" },
    { from: "gcs", to: "rag", variant: "data", label: "L7 import" },
    { from: "bq", to: "search", variant: "data", label: "L8 sync 1/3/5 ngày" },
    { from: "runtime", to: "bq", variant: "control", label: "L9 BigQueryToolset" },
    { from: "bq", to: "monitoring", variant: "dashed", label: "L11 baseline" },

    // inside Vertex
    { from: "training", to: "registry", variant: "data" },
    { from: "automl", to: "registry", variant: "data" },
    { from: "pipelines", to: "metadata", variant: "dashed", label: "lineage" },
    { from: "registry", to: "online", variant: "control", label: "deploy" },
    { from: "maas", to: "rag", variant: "default", label: "embedding" },
    { from: "vector", to: "rag", variant: "dashed", label: "vector DB" },
    { from: "maas", to: "runtime", variant: "default", label: "LLM" },
    { from: "rag", to: "runtime", variant: "data", label: "grounding" },
    { from: "search", to: "runtime", variant: "data" },
    { from: "garden-agent", to: "adk", variant: "dashed", label: "mẫu" },
    { from: "feature", to: "online", variant: "data", label: "feature" },
    { from: "adk", to: "runtime", variant: "control", label: "deploy" },
    { from: "runtime", to: "evals", variant: "dashed" },
    { from: "runtime", to: "agent-gov", variant: "dashed", label: "trace" },

    // to users
    { from: "online", to: "app", variant: "data" },
    { from: "search", to: "app", variant: "data" },
    { from: "runtime", to: "gemini-app", variant: "data", label: "đăng ký agent" },
  ],
})
