import { defineFlow } from "@docframes/flow/validate"

/** Every row and number here is an illustration from docs/dp-for-ai/04-data-flow.md. */
const doc = (section: string) => [{ label: `docs/dp-for-ai/04-data-flow.md ${section}` }]

export const dpForAiFlow = defineFlow({
  schemaVersion: 1,
  id: "dp-for-ai-flow",
  title: { vi: "Theo chân 10 yêu cầu đổi trả của TechMart", en: "Follow 10 TechMart return requests" },
  summary: {
    vi: "10 yêu cầu từ 4 kênh, qua Ingest, hai nhánh Transform, Serving, tới agent CSKH. Mọi số liệu là minh hoạ.",
    en: "10 requests from 4 channels, through Ingest, both Transform branches and Serving, to a customer-care agent. All numbers are illustrations.",
  },
  diagram: "dp-for-ai-system",
  everyday: {
    labels: {
      source: { vi: "Nhà cung cấp", en: "Suppliers" },
      ingest: { vi: "Thủ kho nhận hàng", en: "Storekeeper" },
      "transform-struct": { vi: "Sơ chế theo quy trình", en: "Standard prep" },
      "transform-ai": { vi: "Thợ có tay nghề", en: "Skilled prep cook" },
      "data-if": { vi: "Bày sẵn bốn kiểu", en: "Four ways of laying out" },
      "meta-if": { vi: "Nhãn và sổ lô", en: "Labels and batch log" },
      bi: { vi: "Bảng tổng kết cuối ngày", en: "End-of-day summary" },
      ds: { vi: "Người nghiên cứu món", en: "Recipe researcher" },
      ml: { vi: "Đầu bếp nấu theo dự báo", en: "Cook who plans ahead" },
      agent: { vi: "Người phục vụ tư vấn", en: "Waiter who advises" },
      "ai-for-dp": { vi: "Bếp trưởng", en: "Head chef" },
      "tp-source": { vi: "Chợ", en: "Market" },
      "tp-dp": { vi: "Kho và bếp sơ chế", en: "Store and prep kitchen" },
      "tp-use": { vi: "Bếp nóng và phục vụ", en: "Line and service" },
    },
    icons: {
      source: "truck",
      ingest: "warehouse",
      "transform-struct": "utensils",
      "transform-ai": "chef-hat",
      "data-if": "boxes",
      "meta-if": "clipboard",
      bi: "receipt",
      ds: "book",
      ml: "calculator",
      agent: "users",
      "ai-for-dp": "chef-hat",
    },
  },
  steps: [
    {
      kind: "problem",
      label: { vi: "10 yêu cầu đổi trả, 4 kênh, 4 kiểu nhận diện khách", en: "10 return requests, 4 channels, 4 ways to name a customer" },
      body: {
        vi: "TechMart muốn một **agent CSKH** xử lý đổi trả. Yêu cầu đến từ web, app, hotline và cửa hàng. Mỗi kênh nhận diện khách một kiểu: email, số điện thoại, mã thẻ.\n\nMỗi yêu cầu có phần có cấu trúc (đơn hàng) và phần phi cấu trúc (ảnh, ghi âm, email).",
        en: "TechMart wants a **customer-care agent** to handle returns. Requests come from web, app, hotline and stores. Each channel names the customer differently: email, phone number, member code.\n\nEach request has a structured part (the order) and an unstructured part (photo, recording, email).",
      },
      analogy: {
        icon: "truck",
        text: { vi: "10 thùng hàng đến từ 4 nhà cung cấp, mỗi nhà ghi tên người nhận một kiểu.", en: "10 crates arrive from 4 suppliers, each writing the receiver's name a different way." },
      },
      state: { lit: ["source"], dim: "rest" },
      facts: [
        { label: { vi: "Yêu cầu", en: "Requests" }, value: "10" },
        { label: { vi: "Kênh", en: "Channels" }, value: "4" },
      ],
      everyday: {
        label: { vi: "10 thùng hàng đến cửa", en: "10 crates at the door" },
        body: {
          vi: "Nhà hàng nhận **10 thùng hàng** từ 4 nhà cung cấp. Một nhà ghi tên khách bằng email, nhà khác bằng số điện thoại. Có hai thùng trông giống hệt nhau.",
          en: "The restaurant receives **10 crates** from 4 suppliers. One writes the customer's email, another the phone number. Two crates look exactly alike.",
        },
      },
      data: {
        op: { vi: "Yêu cầu ở nguồn", en: "Requests at the source" },
        at: "source",
        output: {
          columns: ["request_id", { vi: "kênh", en: "channel" }, { vi: "khách (nguồn)", en: "customer (source)" }, "order", { vi: "sản phẩm", en: "product" }, { vi: "đính kèm", en: "attachment" }],
          rows: [
            { id: "RT-01", cells: ["RT-01", "web", "an@x.vn", "ORD-101", "TV 55\"", "ảnh"] },
            { id: "RT-02", cells: ["RT-02", "hotline", "0901-xxx-111", "ORD-102", "Tủ lạnh", "ghi âm"] },
            { id: "RT-03", cells: ["RT-03", "cửa hàng", "KH-889", "ORD-103", "Laptop", "ảnh"] },
            { id: "RT-04", cells: ["RT-04", "web", "binh@x.vn", "ORD-104", "Máy giặt", "email"] },
            { id: "RT-05", cells: ["RT-05", "hotline", "0901-xxx-111", "ORD-105", "TV 43\"", "ghi âm"] },
            { id: "RT-06", cells: ["RT-06", "web", "an@x.vn", "ORD-106", "Loa", "ảnh"] },
            { id: "RT-07", cells: ["RT-07", "cửa hàng", "KH-889", "ORD-103", "Laptop", "ảnh"] },
            { id: "RT-08", cells: ["RT-08", "app", "KH-120", "ORD-108", "Điện thoại", "ảnh"] },
            { id: "RT-09", cells: ["RT-09", "hotline", "0902-xxx-222", "ORD-109", "Máy lạnh", "ghi âm"] },
            { id: "RT-10", cells: ["RT-10", "app", "KH-120", "ORD-110", "Điện thoại", "email"] },
          ],
        },
      },
      claim: "illustration",
      sources: doc("bước 0"),
    },
    {
      kind: "concept",
      label: { vi: "Ba điểm chạm, ba vai của AI", en: "Three touchpoints, three roles for AI" },
      body: {
        vi: "Dữ liệu đi một chiều: **Nguồn → Data Platform → Contracts**. AI xuất hiện ở ba vai:\n\n- **Processor** trong Transform: biến phi cấu trúc thành có cấu trúc.\n- **Consumer** ở điểm chạm 3: train, predict, RAG, agent.\n- **AI for DP**: đọc metadata, đề xuất cải tiến, kết quả quay vào DP.",
        en: "Data flows one way: **Source → Data Platform → Contracts**. AI shows up in three roles:\n\n- **Processor** inside Transform: turns unstructured data into structured data.\n- **Consumer** at touchpoint 3: training, prediction, RAG, agents.\n- **AI for DP**: reads metadata, suggests improvements, and its output goes back into the DP.",
      },
      state: {
        lit: ["transform-ai", "agent", "ai-for-dp"],
        say: [
          { target: "transform-ai", text: { vi: "AI processor", en: "AI processor" } },
          { target: "agent", text: { vi: "AI consumer", en: "AI consumer" } },
          { target: "ai-for-dp", text: { vi: "AI for DP", en: "AI for DP" } },
        ],
      },
      everyday: {
        label: { vi: "Ba chỗ có người giỏi tay nghề", en: "Three places for skilled hands" },
        body: {
          vi: "Người giỏi nghề có mặt ở ba chỗ: **thợ sơ chế** ngồi trong bếp sơ chế, **người phục vụ tư vấn** đứng với khách, và **bếp trưởng** đọc sổ để cải tiến cả bếp.",
          en: "Skilled people stand in three places: the **prep cook** inside the prep kitchen, the **waiter who advises** at the table, and the **head chef** reading the logs to improve the whole kitchen.",
        },
      },
    },
    {
      kind: "mechanics",
      label: { vi: "Ingest: vào raw zone, không sửa gì", en: "Ingest: into the raw zone, nothing changed" },
      body: {
        vi: "10 dòng vào raw zone **nguyên vẹn**. Ảnh, ghi âm, email được lưu dạng object, bảng trỏ tới bằng `raw_uri`.\n\nIngest **không** gộp `RT-03` với `RT-07`, **không** che số điện thoại. Raw phải giữ đúng như nguồn để xử lý lại khi cần.",
        en: "All 10 rows land in the raw zone **untouched**. Photos, recordings and emails are stored as objects; the table points to them with `raw_uri`.\n\nIngest does **not** merge `RT-03` with `RT-07` and does **not** mask phone numbers. Raw must stay as the source had it, so it can be reprocessed.",
      },
      state: { lit: ["ingest"], packets: ["source->ingest"], dim: "rest" },
      everyday: {
        body: {
          vi: "Thủ kho nhận đủ **10 thùng**, ghi phiếu nhập: ai giao, giờ nào, để ở kệ nào. Không mở thùng, không vứt gì.",
          en: "The storekeeper takes in all **10 crates** and writes a receipt: who delivered, when, which shelf. No crate is opened, nothing is thrown away.",
        },
      },
      data: {
        op: { vi: "Lưu nguyên bản vào raw zone", en: "Store as-is in the raw zone" },
        at: "ingest",
        output: {
          columns: ["request_id", { vi: "khách (nguồn)", en: "customer (source)" }, "order", { vi: "sản phẩm", en: "product" }, "raw_uri"],
          rows: [
            { id: "RT-01", cells: ["RT-01", "an@x.vn", "ORD-101", "TV 55\"", "raw/RT-01.jpg"] },
            { id: "RT-02", cells: ["RT-02", "0901-xxx-111", "ORD-102", "Tủ lạnh", "raw/RT-02.wav"] },
            { id: "RT-03", cells: ["RT-03", "KH-889", "ORD-103", "Laptop", "raw/RT-03.jpg"] },
            { id: "RT-04", cells: ["RT-04", "binh@x.vn", "ORD-104", "Máy giặt", "raw/RT-04.eml"] },
            { id: "RT-05", cells: ["RT-05", "0901-xxx-111", "ORD-105", "TV 43\"", "raw/RT-05.wav"] },
            { id: "RT-06", cells: ["RT-06", "an@x.vn", "ORD-106", "Loa", "raw/RT-06.jpg"] },
            { id: "RT-07", cells: ["RT-07", "KH-889", "ORD-103", "Laptop", "raw/RT-07.jpg"] },
            { id: "RT-08", cells: ["RT-08", "KH-120", "ORD-108", "Điện thoại", "raw/RT-08.jpg"] },
            { id: "RT-09", cells: ["RT-09", "0902-xxx-222", "ORD-109", "Máy lạnh", "raw/RT-09.wav"] },
            { id: "RT-10", cells: ["RT-10", "KH-120", "ORD-110", "Điện thoại", "raw/RT-10.eml"] },
          ],
        },
      },
      claim: "illustration",
      sources: doc("bước 1"),
    },
    {
      kind: "mechanics",
      label: { vi: "Transform có cấu trúc: một khách một mã, gộp yêu cầu trùng", en: "Structured transform: one customer, one ID; merge duplicates" },
      body: {
        vi: "Entity resolution gán **master entity ID**: `an@x.vn` và `0901-xxx-111` là cùng một người, **C-01**.\n\n`RT-07` trùng `RT-03` (cùng khách, cùng đơn, cùng sản phẩm) nên được gộp. Còn **9 dòng**.",
        en: "Entity resolution assigns a **master entity ID**: `an@x.vn` and `0901-xxx-111` are the same person, **C-01**.\n\n`RT-07` duplicates `RT-03` (same customer, order and product), so they are merged. **9 rows** remain.",
      },
      analogy: {
        icon: "clipboard",
        text: { vi: "Đối chiếu sổ khách quen: \"anh An email\" và \"anh An số điện thoại\" là một người.", en: "Check the regulars' book: \"Mr An by email\" and \"Mr An by phone\" are one person." },
      },
      state: { lit: ["transform-struct"], packets: ["ingest->transform-struct"], dim: "rest" },
      everyday: {
        body: {
          vi: "Người sơ chế đối chiếu sổ khách quen và thấy hai cái tên là một người. Hai thùng giống hệt nhau được gộp lại. Còn **9 thùng**.",
          en: "The prep cook checks the regulars' book and sees two names are one person. The two identical crates are merged. **9 crates** remain.",
        },
      },
      data: {
        op: { vi: "Gán master ID, dedup", en: "Assign master ID, deduplicate" },
        at: "transform-struct",
        output: {
          columns: ["request_id", "customer_id", "order", { vi: "sản phẩm", en: "product" }],
          rows: [
            { id: "RT-01", cells: ["RT-01", "C-01", "ORD-101", "TV 55\""] },
            { id: "RT-02", cells: ["RT-02", "C-01", "ORD-102", "Tủ lạnh"] },
            { id: "RT-03", cells: ["RT-03", "C-02", "ORD-103", "Laptop"], from: ["RT-03", "RT-07"] },
            { id: "RT-04", cells: ["RT-04", "C-03", "ORD-104", "Máy giặt"] },
            { id: "RT-05", cells: ["RT-05", "C-01", "ORD-105", "TV 43\""] },
            { id: "RT-06", cells: ["RT-06", "C-01", "ORD-106", "Loa"] },
            { id: "RT-08", cells: ["RT-08", "C-04", "ORD-108", "Điện thoại"] },
            { id: "RT-09", cells: ["RT-09", "C-05", "ORD-109", "Máy lạnh"] },
            { id: "RT-10", cells: ["RT-10", "C-04", "ORD-110", "Điện thoại"] },
          ],
        },
      },
      claim: "illustration",
      sources: doc("bước 2a"),
    },
    {
      kind: "mechanics",
      label: { vi: "Transform phi cấu trúc: AI trích lý do, kèm độ tin cậy", en: "Unstructured transform: AI extracts the reason, with confidence" },
      body: {
        vi: "AI đọc ảnh, ghi âm, email và gán `reason_group`. Mỗi giá trị kèm `confidence` và version của extractor (AI lineage).\n\n`RT-05` và `RT-10` dưới ngưỡng **0.7**. Chúng **không bị xoá**: được giữ lại và đánh dấu trong metadata.",
        en: "AI reads the photos, recordings and emails and sets `reason_group`. Each value carries a `confidence` and the extractor version (AI lineage).\n\n`RT-05` and `RT-10` fall below the **0.7** threshold. They are **not deleted**: they stay, flagged in the metadata.",
      },
      state: {
        lit: ["transform-ai", "meta-if"],
        packets: ["ingest->transform-ai", "transform-ai->meta-if"],
        dim: "rest",
        say: [{ target: "meta-if", text: { vi: "2/9 dưới ngưỡng 0.7", en: "2/9 below 0.7" } }],
      },
      everyday: {
        body: {
          vi: "Thợ có tay nghề mở từng thùng, nhìn, nghe, rồi ghi lên nhãn: \"vỡ do va đập\", \"lỗi máy\". Hai thùng thợ ghi thêm: **\"không chắc lắm\"**.",
          en: "The skilled prep cook opens each crate, looks, listens, and writes on the label: \"broken by impact\", \"factory fault\". On two crates the cook adds: **\"not quite sure\"**.",
        },
      },
      data: {
        op: { vi: "AI trích lý do đổi trả", en: "AI extracts the return reason" },
        at: "transform-ai",
        output: {
          columns: ["request_id", "customer_id", { vi: "sản phẩm", en: "product" }, "reason_group", "confidence", "extractor"],
          rows: [
            { id: "RT-01", cells: ["RT-01", "C-01", "TV 55\"", "physical_damage", 0.91, "vision-v2"] },
            { id: "RT-02", cells: ["RT-02", "C-01", "Tủ lạnh", "defect", 0.88, "stt-v1 + llm-v3"] },
            { id: "RT-03", cells: ["RT-03", "C-02", "Laptop", "defect", 0.74, "vision-v2"] },
            { id: "RT-04", cells: ["RT-04", "C-03", "Máy giặt", "wrong_item", 0.95, "llm-v3"] },
            { id: "RT-05", cells: ["RT-05", "C-01", "TV 43\"", "change_of_mind", 0.62, "stt-v1 + llm-v3"] },
            { id: "RT-06", cells: ["RT-06", "C-01", "Loa", "physical_damage", 0.85, "vision-v2"] },
            { id: "RT-08", cells: ["RT-08", "C-04", "Điện thoại", "physical_damage", 0.9, "vision-v2"] },
            { id: "RT-09", cells: ["RT-09", "C-05", "Máy lạnh", "defect", 0.81, "stt-v1 + llm-v3"] },
            { id: "RT-10", cells: ["RT-10", "C-04", "Điện thoại", "defect", 0.58, "llm-v3"] },
          ],
        },
      },
      claim: "illustration",
      sources: doc("bước 2b"),
    },
    {
      kind: "mechanics",
      label: { vi: "Serving: một data model, bốn hình dạng, một lớp metadata", en: "Serving: one data model, four shapes, one metadata layer" },
      body: {
        vi: "Cùng 9 dòng được mở dưới bốn hình dạng: **quan hệ** (bảng `fact_return`), **ngữ nghĩa** (metric `return_count`), **vector** (chunk chính sách, transcript đã che PII), **đồ thị** (C-01 và C-04 chung địa chỉ `ADDR-7`).\n\nBảng dưới là hình dạng ngữ nghĩa: `return_count` theo `reason_group`. Ai hỏi cũng ra đúng con số này.",
        en: "The same 9 rows are exposed in four shapes: **relational** (table `fact_return`), **semantic** (metric `return_count`), **vector** (policy chunks, PII-masked transcripts), **graph** (C-01 and C-04 share address `ADDR-7`).\n\nThe table below is the semantic shape: `return_count` by `reason_group`. Everyone who asks gets this same number.",
      },
      state: {
        lit: ["data-if", "meta-if"],
        packets: ["transform-struct->data-if", "transform-ai->data-if", "transform-struct->meta-if"],
        dim: "rest",
      },
      everyday: {
        body: {
          vi: "Kho bày sẵn bốn kiểu: khay theo món, sổ định lượng chuẩn, tủ gia vị xếp mùi gần nhau, bảng món nào hợp món nào. Hộp nào cũng có nhãn.",
          en: "The store lays things out four ways: trays per dish, a standard measures book, a spice rack with similar smells side by side, a chart of what goes with what. Every box has a label.",
        },
      },
      data: {
        op: { vi: "Metric return_count theo reason_group", en: "Metric return_count by reason_group" },
        at: "data-if",
        output: {
          columns: ["reason_group", "return_count"],
          rows: [
            { id: "physical_damage", cells: ["physical_damage", 3], from: ["RT-01", "RT-06", "RT-08"] },
            { id: "defect", cells: ["defect", 4], from: ["RT-02", "RT-03", "RT-09", "RT-10"] },
            { id: "wrong_item", cells: ["wrong_item", 1], from: ["RT-04"] },
            { id: "change_of_mind", cells: ["change_of_mind", 1], from: ["RT-05"] },
          ],
          note: { vi: "Tổng 9, khớp với số dòng sau dedup.", en: "Total 9, matching the rows after deduplication." },
        },
      },
      claim: "illustration",
      sources: doc("bước 4"),
    },
    {
      kind: "result",
      label: { vi: "Agent trả lời RT-10 nhờ ghép bốn hình dạng và metadata", en: "The agent answers RT-10 by combining four shapes and metadata" },
      body: {
        vi: "Nhân viên hỏi: *\"RT-10 xử lý thế nào?\"* Agent lấy đơn hàng (quan hệ), điều khoản lỗi nhà sản xuất (vector), số lần đổi trả (ngữ nghĩa), rủi ro chung địa chỉ (feature), và **metadata**: lý do \"pin chai\" do AI sinh, confidence 0.58.\n\nTrả lời: *còn trong hạn đổi nếu đúng lỗi pin, nhưng lý do chưa chắc và khách rủi ro cao, nên kiểm tra máy trước.*",
        en: "Staff ask: *\"How do we handle RT-10?\"* The agent pulls the order (relational), the factory-fault clause (vector), the return count (semantic), the shared-address risk (feature), and the **metadata**: the \"worn battery\" reason was AI-generated with confidence 0.58.\n\nAnswer: *still within the return window if it is the battery, but the reason is uncertain and the customer is high risk, so inspect the device first.*",
      },
      state: {
        lit: ["agent", "data-if", "meta-if"],
        packets: ["data-if->agent", "meta-if->agent"],
        dim: "rest",
        found: ["agent"],
        say: [{ target: "agent", text: { vi: "Kiểm tra máy trước khi duyệt", en: "Inspect before approving" } }],
      },
      facts: [
        { label: { vi: "Hình dạng dùng", en: "Shapes used" }, value: "4" },
        { label: "confidence RT-10", value: "0.58" },
      ],
      everyday: {
        body: {
          vi: "Người phục vụ tư vấn lấy món từ các kiểu bày sẵn và **đọc nhãn**. Thấy chữ \"không chắc lắm\", họ dặn khách: để bếp kiểm tra lại trước đã.",
          en: "The advising waiter takes from each layout and **reads the labels**. Seeing \"not quite sure\", they tell the guest: let the kitchen check first.",
        },
      },
      claim: "illustration",
      sources: doc("bước 5"),
    },
    {
      kind: "optimize",
      label: { vi: "AI for DP và feedback khép vòng", en: "AI for DP and feedback close the loop" },
      body: {
        vi: "**AI for DP** đọc metadata: 2/9 dòng dưới ngưỡng, cả hai từ `llm-v3`. Nó đề xuất một quy tắc DQ và mô tả cột. DE duyệt rồi đưa vào Transform.\n\n**Feedback**: nhân viên kiểm tra RT-10, máy bị vào nước, không phải lỗi pin. Kết quả được ingest lại như một nguồn mới, thành nhãn đúng để đánh giá `llm-v3`.",
        en: "**AI for DP** reads the metadata: 2/9 rows are below the threshold, both from `llm-v3`. It suggests a DQ rule and a column description. A DE approves them into Transform.\n\n**Feedback**: staff inspect RT-10 and find water damage, not a battery fault. The outcome is ingested back as a new source and becomes the true label for evaluating `llm-v3`.",
      },
      state: {
        lit: ["ai-for-dp", "meta-if", "transform-ai"],
        packets: ["meta-if->ai-for-dp", "ai-for-dp->transform-ai"],
        dim: "rest",
      },
      everyday: {
        body: {
          vi: "Bếp trưởng đọc sổ lô, thấy thợ mới hay ghi \"không chắc\", liền thêm bước kiểm tra vào khâu sơ chế. Phản hồi của khách được ghi lại để lần sau mua hàng và dạy thợ.",
          en: "The head chef reads the batch log, sees the new cook often writes \"not sure\", and adds a check to prep. Guest feedback is written down to guide the next purchase and to train the cook.",
        },
      },
      claim: "illustration",
      sources: doc("bước 5, 6"),
    },
    {
      kind: "recap",
      label: { vi: "Một đường đi, nhiều contract", en: "One path, many contracts" },
      body: {
        vi: "10 yêu cầu → raw zone → 9 dòng có master ID → lý do kèm độ tin cậy → bốn hình dạng + metadata → BI, ML, agent, AI for DP dùng chung.\n\nKhông contract nào đọc thẳng nguồn. Vì vậy mọi nơi cùng nói một con số, và truy được mỗi con số tới tận file gốc.",
        en: "10 requests → raw zone → 9 rows with master IDs → reasons with confidence → four shapes + metadata → BI, ML, agent and AI for DP all share them.\n\nNo contract reads the source directly. So every place reports the same number, and each number traces back to the original file.",
      },
      state: {
        packets: [
          "source->ingest",
          "ingest->transform-struct",
          "ingest->transform-ai",
          "transform-struct->data-if",
          "transform-ai->data-if",
          "transform-ai->meta-if",
          "data-if->bi",
          "data-if->ml",
          "data-if->agent",
          "meta-if->agent",
        ],
      },
      everyday: {
        body: {
          vi: "Không đầu bếp nào tự ra chợ. Mọi món nấu từ cùng một kho, cùng một bộ nhãn. Có sự cố thì truy được tới tận thùng hàng.",
          en: "No cook goes to the market alone. Every dish comes from the same store and the same labels. When something goes wrong, it traces back to the crate.",
        },
      },
    },
  ],
})
