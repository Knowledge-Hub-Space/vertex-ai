import { defineDiagram } from "@docframes/diagram/validate"

/** Nơi từng phần của lab chạy: file mẫu và trình duyệt ở máy người học, mọi thứ còn lại ở project Google Cloud riêng. */
const n = (col: number, row: number) => ({ col, row })

export const shopEnv = defineDiagram({
  schemaVersion: 1,
  id: "shop-env",
  title: "Môi trường lab",
  description: "File mẫu nằm trên máy người học và được tải lên console. SQL, notebook, agent, dữ liệu và model đều chạy trong một project Google Cloud riêng cho lab.",
  layout: { mode: "grid" },
  groups: [
    { id: "local", label: "Máy người học" },
    { id: "gcp", label: "Project Google Cloud riêng cho lab" },
  ],
  nodes: [
    { id: "files", kind: "storage", label: "labs/data", sublabel: "file mẫu", group: "local", pos: n(0, 0),
      explanation: "File dữ liệu có sẵn trong repo. Đóng vai hệ thống bán hàng gửi file ra mỗi ngày." },
    { id: "term", kind: "client", label: "Console", sublabel: "BigQuery Studio · notebook", group: "local", pos: n(0, 1.3),
      explanation: "SQL và notebook chạy trên console, trong trình duyệt. Lab 0 có thêm cách chạy bằng gcloud và bq trên terminal, với cấu hình đăng nhập riêng." },
    { id: "adk", docs: "vertex/docs/adk", kind: "compute", label: "Cloud Shell", sublabel: "Agent ADK · curl", group: "gcp", pos: n(3.5, 2.6),
      explanation: "Máy ảo có sẵn trên console, đã đăng nhập. Chạy agent ADK ở Lab 10, 11 và gọi API ở Lab 9." },
    { id: "gcs", docs: "vertex/docs/cloud-storage", kind: "storage", label: "Cloud Storage", sublabel: "us-central1", group: "gcp", pos: n(2, 0),
      explanation: "Chứa file nguồn, ảnh phiếu nhập, đáp án để chấm, và kết quả AI dạng JSONL." },
    { id: "bq", docs: "vertex/docs/bigquery", kind: "storage", label: "BigQuery", sublabel: "us-central1", group: "gcp", pos: n(2, 1.3), emphasis: true,
      explanation: "Nơi chứa và xử lý toàn bộ dữ liệu có cấu trúc. Hầu hết công việc của bộ lab diễn ra ở đây." },
    { id: "gemini", docs: "vertex/docs/maas", kind: "service", label: "Gemini", sublabel: "gọi qua API", group: "gcp", pos: n(2, 2.6),
      explanation: "Model của Google, trả tiền theo lượng chữ gửi và nhận. Không phải dựng máy." },
    { id: "services", kind: "service", label: "Dịch vụ cho AI", sublabel: "vector · data agent · catalog", group: "gcp", pos: n(3.5, 1.3),
      explanation: "Agent Retrieval giữ vector, data agent giữ semantic layer, Knowledge Catalog giữ metadata. Chỉ tạo khi tới bài cần dùng, làm xong thì xoá." },
  ],
  edges: [
    { from: "files", to: "gcs", variant: "data", label: "đưa file lên" },
    { from: "term", to: "bq", variant: "control", label: "SQL, notebook" },
    { from: "gcs", to: "bq", variant: "data", label: "nạp" },
    { from: "adk", to: "gemini", variant: "control", label: "hỏi model" },
    { from: "adk", to: "bq", variant: "control", label: "đọc số liệu" },
    { from: "bq", to: "gemini", variant: "control", label: "AI trong SQL" },
    { from: "bq", to: "services", variant: "data", label: "Lab 6, 8" },
    { from: "adk", to: "services", variant: "control", label: "Lab 9, 10, 11" },
  ],
})
