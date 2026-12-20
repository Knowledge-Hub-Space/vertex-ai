import type { NotebookInput } from "@docframes/notebook/schema"
import { defineNotebook } from "@docframes/notebook/validate"

/**
 * Chương 2 of the course: Vertex AI (now Gemini Enterprise Agent Platform) placed into the picture of Chương 1.
 * Why (what a team needs without a platform), what (5 layers, upper and lower bounds), how (a fashion shop, links to the DP, who does what).
 * Unlike Chương 1 it follows a running example. Facts and links: notes/vertex-ai-components.md (F1–F22, L1–L11).
 */

type Chapter = NotebookInput["chapters"][number]
type Figure = Extract<Chapter["blocks"][number], { figure: unknown }>["figure"]
type At = [number, number]

const RENAME = { label: "Google Cloud · Name changes from previous versions", href: "https://docs.cloud.google.com/gemini-enterprise-agent-platform/vertex-ai-name-changes" }
const OVERVIEW = { label: "Google Cloud · Agent Platform overview", href: "https://docs.cloud.google.com/gemini-enterprise-agent-platform/overview" }

// ---- figures

/** A zone with its line split in two, since a figure's text stays on one line. */
const part = (id: string, x: number, title: string, [first, second]: [string, string]) => [
  { id, is: "zone" as const, at: [x, 40] as At, wide: 165, high: 150, title },
  { id: `${id}-t`, is: "text" as const, at: [x + 82, 108] as At, text: first },
  { id: `${id}-u`, is: "text" as const, at: [x + 82, 134] as At, text: second },
]
const fade = (...ids: string[]) => Object.fromEntries(ids.flatMap((id) => [id, `${id}-t`, `${id}-u`]).map((id) => [id, { faded: true }]))

/** steps: the order of the chapter, why → what → how. */
const order: Figure = {
  how: "steps", asks: "Chương này đi theo thứ tự nào?", claim: "background",
  picture: {
    high: 220,
    things: [...part("why", 10, "2.1 Vì sao", ["Lý do cần", "Vertex AI"]), ...part("what", 197, "2.2 Là gì", ["5 lớp của Vertex", "và giới hạn"]), ...part("how", 384, "2.3 Làm thế nào", ["Nối Vertex với DP", "qua ví dụ ecom"])],
  },
  states: [
    { name: "Vì sao", says: "Không có nền tảng thì team AI phải tự lo những gì, và Vertex gom các việc đó lại ra sao.", put: fade("what", "how") },
    { name: "Là gì", says: "Năm lớp của Vertex, mỗi lớp gồm thành phần nào, Vertex làm được và không làm được gì.", put: fade("why", "how") },
    { name: "Làm thế nào", says: "Một shop thời trang online dùng Vertex trên Data Platform: các điểm nối, và DE, AI làm gì ở mỗi điểm.", put: fade("why", "what") },
  ],
}

/** steps: the three things every AI role needs; first the team runs them itself, then Vertex runs them. */
const need = (id: string, x: number, title: string, self: string, managed: string) => [
  { id, is: "zone" as const, at: [x, 30] as At, wide: 170, high: 200, title },
  { id: `${id}-p`, is: "person" as const, at: [x + 85, 150] as At, role: "helper" as const },
  { id: `${id}-s`, is: "text" as const, at: [x + 85, 185] as At, text: self },
  { id: `${id}-v`, is: "text" as const, at: [x + 85, 185] as At, text: managed },
]
const hide = { show: false }
const needs: Figure = {
  how: "steps", asks: "AI cần gì, và ai lo phần đó?", claim: "background",
  picture: {
    high: 250,
    things: [
      ...need("model", 10, "Model", "tự cài model", "gọi qua API"),
      ...need("run", 195, "Chỗ chạy model", "tự thuê GPU, scale", "Google vận hành"),
      ...need("data", 380, "Nối với dữ liệu", "tự kéo dữ liệu", "đọc thẳng BigQuery"),
    ],
  },
  states: [
    { name: "Tự làm", says: "Không có nền tảng: team tự cài model, tự thuê GPU và scale, tự kéo dữ liệu từ BigQuery sang hệ khác.", put: { "model-v": hide, "run-v": hide, "data-v": hide } },
    { name: "Có Vertex", says: "Vertex lo cả ba: model gọi qua API, chỗ chạy do Google vận hành, và đọc thẳng dữ liệu trong BigQuery, Cloud Storage.", put: { "model-p": hide, "run-p": hide, "data-p": hide, "model-s": hide, "run-s": hide, "data-s": hide } },
  ],
}

export const vertexNotebook = defineNotebook({
  schemaVersion: 1,
  kind: "notebook",
  id: "vertex",
  title: "Vertex AI trong Data Platform",
  cover: { question: "Vertex AI là gì, và nó đứng ở đâu trong một hệ thống dữ liệu có AI?", object: "crate", color: "blue" },
  hero: { mark: "2", name: "chương 2", ticket: { tag: "Chương 2", value: "Vertex AI" } },
  chapters: [
    {
      id: "intro", part: "intro", title: "Chương 2 · Giới thiệu", asks: "Chương này để làm gì?", minutes: 2,
      summary: "Đặt Vertex AI vào bức tranh Data Platform có AI của Chương 1: vì sao cần nó, nó gồm những gì, và nó nối với Data Platform thế nào qua một shop thời trang online.",
      blocks: [
        { lead: "Chương 1 dựng bức tranh một hệ thống dữ liệu có AI. Chương này đặt Vertex AI vào bức tranh đó, đi theo ba câu hỏi vì sao, là gì, làm thế nào. Lần này có một ví dụ xuyên suốt: một shop thời trang online." },
        { figure: order },
        { muted: "Vertex AI đã được Google đổi tên thành **Gemini Enterprise Agent Platform** (gọi tắt Agent Platform). Chương này dùng tên mới cho từng thành phần, kèm tên cũ, và vẫn gọi chung là Vertex.", sources: [RENAME] },
        { h: "Chương này có hai vai trò" },
        { list: ["Giải thích Vertex AI cho người chưa biết gì: nó gồm những thành phần nào, gom thành lớp nào, làm được và không làm được gì.", "Chỉ ra Vertex nối với Data Platform ở những điểm nào, và team DE, team AI làm gì ở mỗi điểm."], ordered: true },
        { h: "Đọc xong bạn trả lời được" },
        { answers: ["Vertex AI gồm những lớp nào, mỗi lớp làm gì?", "Vertex làm được gì và không làm được gì so với Data Platform?", "Vertex nối với Data Platform ở những điểm nào, và DE, AI làm gì ở mỗi điểm?"] },
        // Required by Docframes; hidden by globals.css (no trust labels in this site).
        { claims: true },
        // Required by Docframes; hidden by globals.css (the pager already leads to 2.1).
        { ways: [{ title: "Đọc từ đầu", text: "Đi lần lượt 2.1, 2.2, 2.3.", to: "why" }, { title: "Chỉ có 10 phút", text: "Xem 5 lớp ở 2.2, rồi ví dụ shop ở 2.3.", to: "what" }] },
      ],
      close: "Vì sao cần Vertex, Vertex gồm những gì, và nó nối với Data Platform ra sao.",
    },
    {
      id: "why", part: "overview", title: "2.1 Vì sao", asks: "Vì sao cần Vertex AI?", minutes: 4,
      summary: "Ba vai trò của AI ở Chương 1 đều cần model, chỗ chạy model và cách nối model với dữ liệu. Không có nền tảng thì team tự lo hết; Vertex gom các việc đó lại, đặt cạnh Data Platform.",
      blocks: [
        { lead: "Ở Chương 1, AI có ba vai trò: processor, consumer, operator. Vai trò nào cũng cần ba thứ: một model, một chỗ để chạy model, và một cách nối model với dữ liệu của doanh nghiệp." },
        { figure: needs },
        { h: "Không có nền tảng thì team phải tự lo" },
        { list: ["Thuê GPU, cài model, viết API, tự scale khi traffic tăng.", "Tự lưu các phiên bản model, tự theo dõi model có trả lời sai dần hay không.", "Tự lo phân quyền, và tự kéo dữ liệu từ BigQuery sang một hệ thống khác để AI dùng."] },
        { h: "Vertex AI là gì, nói gọn" },
        "**Vertex AI là nền tảng AI của Google Cloud**, gom các việc đó vào một chỗ và để Google vận hành. Nó hỗ trợ cả vòng đời AI, từ truy cập hơn 200 foundation model tới deploy và quản lý agent.",
        "Hình dung **Data Platform là kho nguyên liệu đã sơ chế**, còn **Vertex là gian bếp đặt ngay cạnh kho**: có đầu bếp (các model), dụng cụ để luyện công thức mới (train), và quầy phục vụ khách (serving). Bếp cạnh kho nên nguyên liệu không phải chở đi xa: Vertex dùng chung tài khoản, phân quyền và mạng với BigQuery.",
        { muted: "Vertex không phải Data Platform. Nó không thay BigQuery hay Cloud Storage, mà nằm cạnh, nhận dữ liệu đã tổ chức và trả kết quả về.", sources: [OVERVIEW] },
        { h: "Ví dụ: một shop thời trang online" },
        { table: { columns: ["Vai trò AI", "Cần gì từ Vertex"], rows: [
          ["Gắn thuộc tính màu, chất liệu, kiểu dáng cho hàng chục nghìn sản phẩm", "AI processor", "Model đọc được ảnh và chữ, chạy hàng loạt"],
          ["Chatbot hiểu câu 'áo khoác giữ ấm dưới 500k'", "AI consumer", "LLM, tìm kiếm theo nghĩa, chỗ chạy agent"],
          ["Gợi ý sản phẩm trên trang chủ", "AI consumer", "Train model riêng, gọi realtime"],
          ["Mỗi sáng kiểm tra pipeline nào lỗi, bảng nào thiếu dữ liệu", "AI operator", "Agent đọc được bảng của Data Platform"],
        ] } },
      ],
      close: "Model, chỗ chạy model, cách nối với dữ liệu: Vertex gom cả ba, đặt cạnh Data Platform.",
    },
    {
      id: "what", part: "architecture", title: "2.2 Là gì", asks: "Vertex AI gồm những gì, làm được và không làm được gì?", minutes: 8, before: "why",
      summary: "Vertex chia thành năm lớp: Model, Build & Train, Knowledge, Serve & Agent, và Govern & Operate xuyên suốt. Mỗi lớp tương ứng một lớp của Data Platform; cuối trang là giới hạn trên và dưới.",
      blocks: [
        { diagram: "vertex-components" },
        { lead: "Giống Data Platform chia thành ingestion, storage, transform, serving, Vertex chia được thành bốn lớp theo luồng, cộng một lớp vận hành xuyên suốt. Bấm vào từng thành phần trong diagram để xem nó làm gì và tên cũ của nó." },
        { h: "Đọc các khung trong diagram" },
        { list: [
          "**Khung giữa, Vertex AI · Gemini Enterprise Agent Platform**: mọi thứ thuộc Vertex, chia thành năm khung con V1–V5.",
          "**Khung trái, Dịch vụ Data Platform · Google Cloud**: Cloud Storage, BigQuery (kể cả BigQuery AI functions và BigQuery ML), Bigtable. Đây là dịch vụ của Data Platform, không phải của Vertex, dù Vertex dùng chúng.",
          "**Khung phải trên, Google, ngoài Vertex**: ADK là framework mã nguồn mở để viết agent, chạy ở đâu cũng được rồi deploy lên Agent Runtime; Gemini Enterprise app là sản phẩm riêng nơi nhân viên dùng agent.",
          "**Khung phải trên cùng, Ứng dụng của doanh nghiệp**: web, app do doanh nghiệp tự viết, gọi vào Vertex.",
        ] },
        { h: "Năm lớp" },
        { list: [
          "**V1 · Model**, giống **nguồn** của trí tuệ: Model Garden (danh mục model của Google, đối tác, mã nguồn mở), Model as a Service (gọi Gemini, Claude, Llama qua API), Pre-trained APIs, Agent Studio để thử prompt.",
          "**V2 · Build & Train**, giống **transform**, biến dữ liệu thành model: Workbench, Colab Enterprise, Data Labeling, Managed Training, AutoML, Forecasting, Tuning, Pipelines.",
          "**V3 · Knowledge**, giống **storage nhưng ở dạng AI dùng được**: Feature Store, Vector Search, RAG Engine, Agent Search.",
          "**V4 · Serve & Agent**, giống **serving**: Online Inference qua Endpoint, Batch Inference, Agent Garden và Agent Designer, Agent Runtime để chạy agent.",
          "**V5 · Govern & Operate**, giống **khối vận hành**: Model Registry, Experiments, Evals, Model Monitoring, Agent Registry, Identity, Gateway, Observability.",
        ] },
        { h: "Tiệm cận trên: Vertex làm được" },
        { list: [
          "Truy cập hơn 200 foundation model, gọi qua API hoặc tự deploy.",
          "Đủ vòng đời ML: notebook, gán nhãn, train, tuning, pipeline, registry, deploy, monitoring.",
          "Chạy agent ở production: session, memory, chạy liên tục tới 7 ngày, có identity, gateway và trace riêng cho agent.",
          "Gắn chặt với BigQuery: SQL gọi model, model BigQuery ML vào Model Registry, Feature Store lấy BigQuery làm offline store, agent truy vấn BigQuery.",
        ] },
        { muted: "Nguồn: tổng quan nền tảng và tài liệu từng thành phần của Google Cloud.", sources: [OVERVIEW, { label: "Google Cloud · BigQuery AI.GENERATE_TEXT", href: "https://docs.cloud.google.com/bigquery/docs/generate-text" }, { label: "Google Cloud · BigQuery ML models in Model Registry", href: "https://docs.cloud.google.com/bigquery/docs/managing-models-vertex" }] },
        { h: "Tiệm cận dưới: Vertex không làm, hoặc làm có điều kiện" },
        { table: { columns: ["Giới hạn", "Nghĩa là với DE"], rows: [
          ["Không phải Data Platform", "Không làm ingestion, ETL, data warehouse. Chỉ đọc dữ liệu có sẵn ở Cloud Storage, BigQuery, Drive, website.", "DE vẫn đưa dữ liệu vào và tổ chức trước."],
          ["Feature Store", "Cần BigQuery làm offline store. Online serving 'Optimized' tắt hẳn ngày 17/02/2027. Với Bigtable, dòng xoá ở nguồn vẫn còn trong feature view.", "Thiết kế bảng feature trong BigQuery, chọn Bigtable cho online."],
          ["Agent Search", "Đồng bộ từ BigQuery một lần hoặc định kỳ 1, 3, 5 ngày.", "Không dùng cho dữ liệu cần realtime."],
          ["Vector Search", "Chọn index batch hay streaming lúc tạo, sau này không đổi được.", "Quyết định độ tươi của dữ liệu ngay từ đầu."],
          ["Region, mã hoá", "Model và bảng phải cùng region. Batch inference cho model custom dùng BigQuery thì không có CMEK.", "Đặt dataset đúng region."],
          ["Monitoring", "Model Monitoring v2 chỉ cho model dạng bảng. LLM và agent đo bằng Evals và Observability.", "Theo dõi LLM bằng Evals, trace."],
        ], sources: [
          { label: "Feature Store · Online serving types", href: "https://docs.cloud.google.com/vertex-ai/docs/featurestore/latest/online-serving-types" },
          { label: "Agent Search · Create a data store", href: "https://docs.cloud.google.com/generative-ai-app-builder/docs/create-data-store-es" },
          { label: "Vector Search · Update and rebuild an index", href: "https://docs.cloud.google.com/vertex-ai/docs/vector-search/update-rebuild-index" },
          { label: "Batch inference cho model custom", href: "https://docs.cloud.google.com/vertex-ai/docs/predictions/get-batch-predictions" },
          { label: "Model Monitoring overview", href: "https://docs.cloud.google.com/vertex-ai/docs/model-monitoring/overview" },
        ] } },
      ],
      close: "Năm lớp, song song với Data Platform. Vertex mạnh ở phần AI, nhưng dữ liệu vẫn phải do Data Platform chuẩn bị.",
    },
    {
      id: "how", part: "deeper", title: "2.3 Làm thế nào", asks: "Vertex nối với Data Platform thế nào, DE và AI làm gì?", minutes: 8, before: "what",
      summary: "Đi theo một shop thời trang online qua bốn luồng: ban đêm AI xử lý dữ liệu, khách hỏi chatbot, trang chủ gợi ý, mỗi sáng agent kiểm tra pipeline. Rồi xem DE và AI chia việc ở mỗi điểm nối.",
      blocks: [
        { lead: "Cùng một Data Platform, bốn luồng chạy qua Vertex. Mã trên mỗi đường nối cho biết nó thuộc luồng nào: Đ ban đêm, K khi khách hỏi, G gợi ý, S mỗi sáng." },
        { diagram: "vertex-ecom" },
        { h: "Ban đêm · AI processor" },
        { list: [
          "**Đ1**: DE nạp ảnh, mô tả, review vào Cloud Storage và BigQuery.",
          "**Đ2**: một job SQL gọi Gemini qua BigQuery AI functions. Với mỗi sản phẩm, Gemini trả về loại, chất liệu, mùa; với mỗi review, cảm xúc và lý do.",
          "**Đ3**: kết quả và embedding của từng sản phẩm ghi về bảng BigQuery.",
          "**Đ4, Đ5**: embedding xuất ra Cloud Storage, rồi nạp batch vào Vector Search.",
        ] },
        { h: "Khi khách hỏi · AI consumer" },
        { list: [
          "**K1**: khách gõ 'áo ấm đi Đà Lạt, dưới 500k'.",
          "**K2**: agent tư vấn (viết bằng ADK, chạy trên Agent Runtime) nhờ Gemini hiểu khách cần đồ giữ ấm, có giới hạn giá.",
          "**K3**: tìm theo nghĩa trong Vector Search, nên 'áo giữ ấm' ra được 'áo phao lông vũ'.",
          "**K4**: lọc giá và tồn kho bằng BigQueryToolset, chỉ đọc, chặn ghi. Agent trả lời ba mẫu, mỗi mẫu một câu vì sao hợp, kèm link.",
        ] },
        { h: "Trang chủ gợi ý · AI consumer" },
        { list: [
          "**G1–G3**: Managed Training train model 'khách mua A thường mua B' từ lịch sử đơn hàng, lưu vào Model Registry, deploy ra Endpoint.",
          "**G4, G5**: Feature Store lấy feature của khách từ BigQuery, phục vụ online qua Bigtable để Endpoint đọc realtime.",
          "**G6**: trang chủ gọi Endpoint mỗi khi khách mở web.",
        ] },
        { h: "Mỗi sáng · AI operator" },
        { list: [
          "**S1**: agent vận hành dùng BigQueryToolset (detect_anomalies) đọc các bảng, tìm bảng thiếu dữ liệu hay số liệu bất thường.",
          "**S2**: báo cho DE, ví dụ 'bảng review hôm qua thiếu dữ liệu, nguồn X lỗi'.",
        ] },
        { h: "DE và AI chia việc" },
        { table: { columns: ["Team DE", "Team AI"], rows: [
          ["Đưa dữ liệu vào Cloud Storage, BigQuery", "Xây luồng nạp, tổ chức bảng", "Không tham gia trực tiếp"],
          ["Job SQL gọi Gemini (Đ2, Đ3)", "Lên lịch, ghi kết quả về bảng, chi phí", "Viết prompt, chọn model, chấm chất lượng kết quả"],
          ["Vector Search, Feature Store (Đ5, G4)", "Giữ index và feature luôn khớp với BigQuery, chọn region", "Chọn model embedding, chọn feature"],
          ["Model gợi ý (G1–G3)", "Cung cấp dữ liệu, pipeline", "Train, đánh giá, deploy"],
          ["Agent tư vấn, agent vận hành (K, S)", "Hạ tầng, phân quyền chỉ đọc, chi phí", "Viết agent, Evals, theo dõi trace"],
        ] } },
        { muted: "Toàn bộ điểm nối giữa Vertex và Data Platform (L1–L11), kèm nguồn, nằm trong ghi chú nghiên cứu của repo.", sources: [{ label: "notes/vertex-ai-components.md" }] },
      ],
      close: "Data Platform chuẩn bị dữ liệu, Vertex biến nó thành sản phẩm AI. DE giữ dữ liệu và hạ tầng, AI giữ model, prompt và agent.",
    },
  ],
})
