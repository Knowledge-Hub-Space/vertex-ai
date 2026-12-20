import { defineChanges } from "@docframes/flow/validate"

/** Maturity stages, not software releases. Source: docs/dp-for-ai/06-versions.md. */
const doc = [{ label: "docs/dp-for-ai/06-versions.md" }]

export const dpForAiVersions = defineChanges({
  schemaVersion: 1,
  id: "dp-for-ai-versions",
  title: { vi: "Các bậc trưởng thành của DP cho AI", en: "Maturity stages of a DP for AI" },
  diagram: "dp-for-ai-system",
  releases: [
    { version: "Bậc 0", summary: { vi: "Bypass: AI đọc thẳng nguồn. Chỉ hợp cho PoC.", en: "Bypass: AI reads the source directly. Fine for a PoC only." } },
    { version: "Bậc 1", summary: { vi: "Hình dạng quan hệ: raw zone, master ID, dedup.", en: "Relational shape: raw zone, master ID, deduplication." } },
    { version: "Bậc 2", summary: { vi: "Ngữ nghĩa và metadata: metric chung, catalog, lineage, dataset có version.", en: "Semantics and metadata: shared metrics, catalog, lineage, versioned datasets." } },
    { version: "Bậc 3", summary: { vi: "Phi cấu trúc thành dữ liệu hạng nhất: AI processor, vector, đồ thị có ACL.", en: "Unstructured data as first-class: AI processor, vector and graph with ACLs." } },
    { version: "Bậc 4", summary: { vi: "Vòng khép kín: agent ghép bốn hình dạng, AI for DP, feedback.", en: "Closed loop: agents combine four shapes, AI for DP, feedback." } },
  ],
  changes: [
    {
      id: "raw-zone-master-id",
      title: { vi: "Raw zone, master entity ID và dedup", en: "Raw zone, master entity ID and deduplication" },
      type: "new",
      problem: {
        vi: "Một khách mang hai mã ở hai kênh nên agent nói \"khách mới\". Yêu cầu gửi hai lần bị xử lý hai lần.",
        en: "One customer has two IDs in two channels, so the agent says \"new customer\". A request sent twice is handled twice.",
      },
      solution: {
        vi: "Mọi dữ liệu qua Ingest vào raw zone. Transform có cấu trúc gán master entity ID và dedup trước khi ai dùng.",
        en: "All data goes through Ingest into the raw zone. The structured transform assigns master entity IDs and deduplicates before anyone uses it.",
      },
      milestones: [{ version: "Bậc 1", type: "new" }],
      affects: ["ingest", "transform-struct"],
      claim: "background",
      sources: doc,
    },
    {
      id: "semantic-metadata",
      title: { vi: "Semantic layer và metadata interfaces", en: "Semantic layer and metadata interfaces" },
      type: "new",
      problem: {
        vi: "Agent nói một tỷ lệ đổi trả, BI nói một tỷ lệ khác. Không ai tái lập được lần train cũ.",
        en: "The agent reports one return rate, BI another. Nobody can reproduce an old training run.",
      },
      solution: {
        vi: "Định nghĩa metric một lần ở hình dạng ngữ nghĩa. Catalog, lineage, version và snapshot được mở thành lớp metadata interfaces.",
        en: "Metrics are defined once in the semantic shape. Catalog, lineage, versions and snapshots are exposed as the metadata interfaces.",
      },
      milestones: [{ version: "Bậc 2", type: "new" }],
      affects: ["data-if", "meta-if", "ml"],
      claim: "background",
      sources: doc,
    },
    {
      id: "ai-processor",
      title: { vi: "AI processor nằm trong Transform", en: "The AI processor lives inside Transform" },
      type: "new",
      problem: {
        vi: "Lý do đổi trả do LLM trích ra được coi là sự thật, dù độ tin cậy thấp. Không ai biết trường nào do version model nào sinh ra.",
        en: "Return reasons extracted by an LLM are treated as facts even with low confidence. Nobody knows which model version produced which field.",
      },
      solution: {
        vi: "Trích xuất phi cấu trúc trở thành một nhánh Transform, có extraction contract, độ tin cậy và AI lineage ghi vào metadata.",
        en: "Unstructured extraction becomes a Transform branch with an extraction contract, confidence, and AI lineage recorded in the metadata.",
      },
      milestones: [{ version: "Bậc 3", type: "new" }],
      affects: ["transform-ai", "meta-if"],
      claim: "background",
      sources: doc,
    },
    {
      id: "vector-graph-acl",
      title: { vi: "Vector và đồ thị dùng chung master ID, mang ACL", en: "Vector and graph share the master ID and carry ACLs" },
      type: "improved",
      problem: {
        vi: "Agent trích chính sách cũ vì index không được refresh. Transcript có số điện thoại lộ ra cho người không có quyền.",
        en: "The agent quotes an old policy because the index was never refreshed. Transcripts leak phone numbers to people without access.",
      },
      solution: {
        vi: "Vector và đồ thị được sinh từ hình dạng quan hệ, refresh theo lineage, mỗi chunk mang entity ID, ACL và tag PII.",
        en: "Vector and graph are derived from the relational shape and refreshed along lineage; each chunk carries its entity ID, ACL and PII tags.",
      },
      milestones: [{ version: "Bậc 3", type: "new" }],
      affects: ["data-if", "ds", "agent"],
      claim: "background",
      sources: doc,
    },
    {
      id: "closed-loop",
      title: { vi: "Agent, AI for DP và feedback", en: "Agent, AI for DP and feedback" },
      type: "new",
      problem: {
        vi: "Lỗi dữ liệu chỉ được phát hiện khi agent đã trả lời sai. Kết quả thật của từng ca không quay lại để đánh giá model.",
        en: "Data errors are found only after the agent has answered wrongly. The real outcome of each case never comes back to evaluate the model.",
      },
      solution: {
        vi: "AI for DP đọc metadata để đề xuất quy tắc DQ trước khi lỗi tới người dùng. Log và kết quả thật được ingest lại như một nguồn mới.",
        en: "AI for DP reads the metadata to suggest DQ rules before errors reach users. Logs and real outcomes are ingested back as a new source.",
      },
      milestones: [{ version: "Bậc 4", type: "new" }],
      affects: ["agent", "ai-for-dp"],
      claim: "background",
      sources: doc,
    },
  ],
})
