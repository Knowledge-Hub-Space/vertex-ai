import { defineDiagram } from "@docframes/diagram/validate"

/** HOW của bộ lab: dữ liệu shop đi từ file tới người trả lời câu hỏi. Số trên cạnh là số bài lab. */
const n = (col: number, row: number) => ({ col, row })

export const shopLabs = defineDiagram({
  schemaVersion: 1,
  id: "shop-labs",
  title: "Bốn dạng dữ liệu, ba vai AI, một nền dữ liệu",
  description:
    "Nền dữ liệu bên trái. AI processor thêm cột vào bảng. Từ warehouse dựng ra vector, graph và semantic layer cho AI consumer. AI operator đọc metadata để trông coi hệ thống.",
  layout: { mode: "grid" },
  groups: [
    { id: "dp", label: "Nền dữ liệu" },
    { id: "proc", label: "AI processor" },
    { id: "shape", label: "Dạng dữ liệu cho AI" },
    { id: "cons", label: "AI consumer" },
    { id: "ops", label: "AI operator" },
  ],
  nodes: [
    { id: "gcs", docs: "vertex/docs/cloud-storage", kind: "storage", label: "File nguồn", sublabel: "Cloud Storage", group: "dp", pos: n(0, 0.5),
      explanation: "CSV, JSONL và ảnh phiếu nhập. Giữ nguyên như nguồn gửi để nạp lại được." },
    { id: "raw", docs: "vertex/docs/bigquery", kind: "storage", label: "shop_raw · shop_stg", sublabel: "BigQuery", group: "dp", pos: n(0, 1.8),
      explanation: "shop_raw là bản sao của file. shop_stg sửa lỗi nguồn." },
    { id: "mart", docs: "vertex/docs/bigquery", kind: "storage", label: "shop_mart", sublabel: "bảng · mô hình sao", group: "dp", pos: n(0, 3.6), emphasis: true,
      explanation: "Dạng bảng. Fact, dimension và doanh số theo ngày, có mô tả cho bảng và cột. Mọi dạng dữ liệu khác dựng từ đây." },

    { id: "receipt", docs: "vertex/docs/maas", kind: "compute", label: "Ảnh phiếu → bảng", sublabel: "notebook · Gemini", group: "proc", pos: n(1.5, 0.9),
      explanation: "Lab 5. Notebook gửi từng ảnh cho Gemini, đọc phiếu nhập kho thành dòng hàng." },
    { id: "review", docs: "vertex/docs/bigquery-ai", kind: "compute", label: "Bình luận → bảng", sublabel: "AI.GENERATE", group: "proc", pos: n(1.5, 1.8),
      explanation: "Lab 3. Mỗi bình luận thành một dòng: cảm xúc, lý do, tóm tắt." },
    { id: "attr", docs: "vertex/docs/maas", kind: "compute", label: "Mô tả → thuộc tính", sublabel: "notebook · Gemini", group: "proc", pos: n(1.5, 2.7),
      explanation: "Lab 4. Notebook đi qua sáu bước: load, prompt, gọi model, xử lý kết quả, lưu file, nạp bảng. Đọc loại vải và hoàn cảnh mặc." },
    { id: "ai", docs: "vertex/docs/bigquery", kind: "storage", label: "shop_ai", sublabel: "bảng do AI tạo", group: "proc", pos: n(2.8, 1.8), emphasis: true,
      explanation: "Kết quả của các processor, và bảng văn bản sản phẩm tạo ở Lab 6. Không giữ vector." },

    { id: "vector", docs: "vertex/docs/vector-search", kind: "storage", label: "Vector", sublabel: "Agent Retrieval", group: "shape", pos: n(4.1, 1.1),
      explanation: "Lab 6. Vector database nhận văn bản từ warehouse, tự tạo vector, tìm theo nghĩa." },
    { id: "graph", docs: "vertex/docs/bigquery", kind: "storage", label: "Graph", sublabel: "BigQuery Graph", group: "shape", pos: n(4.1, 2.5),
      explanation: "Lab 7. Khách, sản phẩm, nhà cung cấp khai báo thành graph trên view của mart. Không chép dữ liệu." },
    { id: "semantic", kind: "concept", label: "Semantic layer", sublabel: "data agent", group: "shape", pos: n(4.1, 3.9),
      explanation: "Lab 8. Định nghĩa chỉ số, thuật ngữ, quan hệ bảng và câu truy vấn mẫu, gắn vào data agent. Bản gốc nằm trong git." },

    { id: "assistant", docs: "vertex/docs/adk", kind: "compute", label: "Trợ lý mua sắm", sublabel: "ADK", group: "cons", pos: n(5.5, 1.8), emphasis: true,
      explanation: "Lab 10. Tìm theo nghĩa trên vector, gợi ý mua kèm trên graph, tra giá và tồn kho ở bảng." },
    { id: "ask", kind: "actor", label: "Hỏi số liệu", sublabel: "BigQuery Studio · API", group: "cons", pos: n(5.5, 3.9),
      explanation: "Lab 9. Người phân tích và ứng dụng cùng hỏi qua data agent, nên dùng chung một định nghĩa." },

    { id: "meta", kind: "storage", label: "Metadata", sublabel: "Knowledge Catalog · INFORMATION_SCHEMA", group: "ops", pos: n(0, 5.3),
      explanation: "Mô tả bảng, schema, lịch sử job, file SQL, manifest pipeline và runbook. Agent vận hành tìm bảng qua catalog và đọc chi tiết qua INFORMATION_SCHEMA." },
    { id: "opsagent", docs: "vertex/docs/adk", kind: "compute", label: "Agent vận hành", sublabel: "kiểm kê · lineage · debug", group: "ops", pos: n(1.5, 5.3),
      explanation: "Lab 11. Đọc lớp metadata để kiểm kê, lần lineage, tìm nguyên nhân job lỗi, xem bảng nào được dùng. Chỉ đọc." },
    { id: "de", kind: "actor", label: "Team DE", sublabel: "duyệt, quyết định", group: "ops", pos: n(2.8, 5.3),
      explanation: "Nhận cảnh báo, chẩn đoán và đề xuất. Agent không tự sửa dữ liệu." },
  ],
  edges: [
    { from: "gcs", to: "raw", variant: "data", label: "Lab 1" },
    { from: "raw", to: "mart", variant: "data", label: "Lab 2" },
    { from: "gcs", to: "receipt", variant: "data", label: "Lab 5" },
    { from: "raw", to: "review", variant: "data", label: "Lab 3" },
    { from: "raw", to: "attr", variant: "data", label: "Lab 4" },
    { from: "receipt", to: "ai", variant: "data" },
    { from: "review", to: "ai", variant: "data" },
    { from: "attr", to: "ai", variant: "data" },
    { from: "ai", to: "vector", variant: "data", label: "Lab 6" },
    { from: "mart", to: "graph", variant: "data", label: "Lab 7" },
    { from: "mart", to: "semantic", variant: "data", label: "Lab 8" },
    { from: "vector", to: "assistant", variant: "data", label: "Lab 10" },
    { from: "graph", to: "assistant", variant: "data" },
    { from: "graph", to: "semantic", variant: "data" },
    { from: "semantic", to: "ask", variant: "data", label: "Lab 9" },
    { from: "mart", to: "meta", variant: "dashed" },
    { from: "meta", to: "opsagent", variant: "control", label: "Lab 11" },
    { from: "opsagent", to: "de", variant: "data" },
  ],
})
