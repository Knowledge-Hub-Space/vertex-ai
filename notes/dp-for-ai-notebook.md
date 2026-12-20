# Phiếu khung số 2: Data Platform cho AI

> Điền theo SPEC khung số 2 (docframes `ai/frames/docs-2/SPEC.md`) mục 8. Nguồn duy nhất: `docs/dp-for-ai/*.md` của repo này. Mọi số trong ví dụ TechMart là minh hoạ. Số phút là ước lượng.

## Bìa và Giới thiệu (câu 1–5, 16)

| # | Trả lời |
|---|---|
| 1 | Dữ liệu đi qua đâu trước khi tới AI, và Data Engineer với AI engineer làm gì ở từng chỗ? |
| 2 | AI engineer, ML engineer, data scientist. Biết model, prompt, RAG; chưa cần biết Data Platform |
| 3 | Dữ liệu qua ba điểm chạm nào · AI đứng ở ba vai nào · DE và AI engineer làm gì, bàn giao gì · Vertex AI khớp vào khung ở đâu |
| 4 | TechMart, 10 yêu cầu đổi trả. Nhân vật chính: yêu cầu **RT-10** (điện thoại, lý do "pin chai" do AI trích với độ tin cậy 0.58) |
| 5 | Một nhà hàng: chợ, kho, bếp sơ chế, nhãn, bếp nóng. Trên bìa: một thùng hàng |
| 16 | Không dạy công cụ cụ thể, không dạy train model. Chi tiết nằm ở `docs/dp-for-ai` và các cuốn Vertex sau |

## Mục lục (câu 6, 7)

| Mục | Câu hỏi | Phút |
|---|---|---|
| Giới thiệu | Đọc cuốn sổ này thế nào? | 1 |
| Tổng quan | Data và AI gặp nhau ở đâu? | 5 |
| Kiến trúc | Data Platform cho AI gồm những gì? | 5 |
| DE và AI engineer | Ai làm gì, bàn giao gì? | 6 |
| Data flow | RT-10 đi qua những đâu? | 5 |
| Bậc trưởng thành | Đi từ đâu tới đâu? | 3 |
| Hướng tới Vertex AI | Vertex AI khớp vào khung ở đâu? | 4 |

Tóm tắt từng mục: xem `chapters[].summary` trong `site/src/visuals/dp-for-ai/dp-for-ai.notebook.ts`.

## Tổng quan dạng truyện (câu 8–10)

**Có**, vì nhà hàng kể được trọn hành trình và là ẩn dụ của cả bộ tài liệu (`docs/dp-for-ai/02-problem.md`). 10 trang: nhận hàng từ chợ → mỗi đầu bếp tự ra chợ → một món hai vị → không ai trả lời được câu hỏi dị ứng → mọi thùng qua kho → sơ chế theo quy trình, thợ tay nghề lo thứ khó → hộp nào cũng có nhãn → bày sẵn bốn kiểu → người phục vụ đọc nhãn, bếp trưởng đọc sổ → đổi tên.

Đổi tên: Chợ → Nguồn · Kho nhận hàng → Ingest, raw zone · Bếp sơ chế → Transform · Thợ tay nghề → AI processor · Nhãn, sổ lô → Metadata, lineage · Bốn kiểu bày → Data interfaces · Bếp trưởng → AI for DP.

**Ẩn dụ sai ở đâu:** nguyên liệu dùng xong là hết; dữ liệu thì một bản phục vụ nhiều contract cùng lúc.

## Kiến trúc tách lớp (câu 11, 12)

| Lớp, từ trên xuống | Khối | Ai làm chính |
|---|---|---|
| Contracts | BI, ML, LLM/agent, AI for DP | AI engineer (ML, agent), DE (AI for DP) |
| Serving | Data interfaces (xem bên trong: 4 hình dạng), Metadata interfaces | DE |
| Transform | Có cấu trúc, Phi cấu trúc (AI processor) | DE; nhánh AI làm chung |
| Ingest | Ingest → raw zone | DE |
| Nguồn | Hệ thống nguồn | Owner nghiệp vụ |

## Data flow (câu 13)

Không dùng khung 1 (hành trình 3D) ở bản này. Dùng hình `steps` theo RT-10 qua 7 bước: nguồn → ingest → transform có cấu trúc → transform AI → serving → agent → feedback.

## Trang đọc và hình (câu 14, 15)

| Mục | Hình | Câu hỏi của hình |
|---|---|---|
| Giới thiệu | toggle | Khác gì khi AI lấy dữ liệu qua Data Platform? |
| Tổng quan | steps | AI đứng ở những chỗ nào trên đường đi của dữ liệu? |
| Kiến trúc | bản vẽ + guess | LLM trích lý do đổi trả từ email thuộc thành phần nào? |
| DE và AI engineer | touch | Ở mỗi thành phần, DE và AI engineer làm gì? |
| Data flow | steps | RT-10 thay đổi thế nào ở mỗi bước, ai chịu trách nhiệm? |
| Bậc trưởng thành | versions | Mỗi bậc sửa lỗi gì, ở thành phần nào? |
| Hướng tới Vertex AI | guess | Vertex AI Vector Search thuộc chỗ nào trong khung? |

## Bản 2 (theo yêu cầu: một chương, why/what/how)

Cuốn sổ giờ là **Chương 1 · Dữ liệu cho AI**. Khung sổ bắt buộc có Giới thiệu, Tổng quan, Kiến trúc, nên chương được chia thành các mục 1.1–1.6:

| Mục | Phần khung | Hình |
|---|---|---|
| Giới thiệu | intro | guess: quyền đọc đơn do đâu quyết định |
| 1.1 Vì sao | overview | toggle: AI tự lấy và qua Data Platform |
| 1.2 Là gì | architecture | bản vẽ 5 lớp (Nguồn → Ingestion, Storage, Transform, Serving, AI consume) + guess |
| 1.3 Làm thế nào | deeper | touch: DE và AI engineer ở 8 lớp; bảng bàn giao |
| 1.4 Security & governance | deeper | toggle: quyền chung và identity-aware; bảng kỹ thuật |
| 1.5 Feature store | deeper | steps: bảng → offline → online → recommender; guess point-in-time |
| 1.6 Một ngày vận hành | example | steps: khách C-01 của TechMart qua mọi lớp |

Bỏ dạng truyện, data flow RT-10, bậc trưởng thành và trang Vertex mapping.

## Bản 3 (2026-12-13, theo phản hồi: chỉ lý thuyết, 3 phần why/what/how)

- Bỏ mọi ví dụ (TechMart, khách C-01), bỏ 1.4 Security & governance, 1.5 Feature store, 1.6 ví dụ vận hành.
- Khung mới: 3 khối. Khối 1 Nguồn dữ liệu, khối 2 Data Platform (ingestion, storage, transform, serving), khối 3 Vận hành (AI operator: quality, governance, security). AI consumer nằm ở Serving.
- 1.1: 3 tình huống ứng với AI processor, AI consumer, AI operator; bảng loại dữ liệu phi cấu trúc → kỹ thuật AI → thư viện.
- 1.2: hình steps cho flow E2E, bản vẽ 3 khối (Transform mở vào trong: 4 hình dạng + metadata + SQL/AI processor), bảng mapping 1.1 ↔ 1.2.
- 1.3: hình touch theo khối, danh sách việc của team DE và team AI, bảng hai team cùng làm.
