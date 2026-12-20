# Data Platform cho AI: bức tranh tổng quan

Tài liệu nguồn cho khoá học **"Data Engineering cho AI engineer"**. Mục tiêu: AI engineer biết dữ liệu đi qua những thành phần nào trước khi tới tay mình, ai chịu trách nhiệm ở đâu, và phải phối hợp với Data Engineer (DE) ở những điểm nào.

Bộ tài liệu được tổ chức theo cấu trúc một topic của [Docframes](https://github.com/luuduccanh34/docframes): sáu phần theo thứ tự cố định, cộng một trang phối hợp. Đây là **nguồn sự thật** (source of facts). Site Docframes sau này chỉ được lấy nội dung từ đây.

## Người đọc

- AI engineer, ML engineer, data scientist đã quen model, prompt, RAG, nhưng chưa làm Data Platform.
- Không cần biết trước SQL nâng cao hay công cụ cụ thể. Tên công cụ chỉ xuất hiện ở trang cuối.

## Thứ tự đọc

| # | Trang | Câu hỏi trang đó trả lời |
|---|---|---|
| 1 | [Khung là gì](01-what.md) | Bức tranh gồm những gì, AI đứng ở đâu? |
| 2 | [Vì sao cần khung](02-problem.md) | Chuyện gì xảy ra khi AI tự lấy dữ liệu? |
| 3 | [Các thành phần và mối liên hệ](03-system-flow.md) | Mỗi thành phần nhận gì, làm gì, trả ra gì? |
| 4 | [Dữ liệu đi qua từng bước](04-data-flow.md) | 10 yêu cầu đổi trả biến đổi thế nào qua từng thành phần? |
| 5 | [Kể lại bằng chuyện đời thường](05-example.md) | Có thể kể lại không cần thuật ngữ không? Ở quy mô thật thì vướng đâu? |
| 6 | [Các bậc trưởng thành và công cụ](06-versions.md) | Doanh nghiệp đi từ đâu tới đâu? Trên GCP dùng gì? |
| 7 | [Phối hợp DE × AI engineer](07-collaboration.md) | Ai làm gì, bàn giao gì, ở từng thành phần? |

Đọc nhanh: trang 1, trang 3 và trang 7.

## Ví dụ xuyên suốt

Chuỗi bán lẻ điện máy giả định **TechMart** nhận **10 yêu cầu đổi trả** (`RT-01` … `RT-10`) qua web, app, hotline và cửa hàng. Mỗi yêu cầu có phần có cấu trúc (đơn hàng, khách hàng) và phần phi cấu trúc (ảnh sản phẩm, ghi âm cuộc gọi, email). Cùng 10 yêu cầu này sẽ đi qua mọi trang: thành dòng trong bảng, thành vector, thành đồ thị, rồi thành dashboard, model, câu trả lời của agent.

## Quy ước

- Mọi con số trong ví dụ TechMart là **minh hoạ** (`illustration`): tự đặt ra để dễ theo dõi, không phải số đo thật.
- Tên công cụ và dịch vụ ở trang 6 là **kiến thức nền** (`background`), cần kiểm chứng lại khi làm lab trên Vertex AI.
- Thuật ngữ kỹ thuật giữ tiếng Anh. Câu ngắn, viết thẳng.

## Thuật ngữ

| Thuật ngữ | Nghĩa trong tài liệu này |
|---|---|
| Điểm chạm (touchpoint) | Ba nơi dữ liệu được chạm tới: Nguồn, Data Platform, Sử dụng |
| Data Platform (DP) | Toàn bộ phần ở giữa: Ingest, Transform, Serving |
| Raw zone | Vùng trên lake giữ dữ liệu nguồn nguyên bản, không sửa |
| Data model | Dữ liệu sau transform, tổ chức theo một DW design pattern |
| Hình dạng dữ liệu (data shape) | Cách dữ liệu được nhìn: quan hệ, ngữ nghĩa, vector, đồ thị |
| Data interfaces | Lớp serving mở các hình dạng dữ liệu cho bên dùng |
| Metadata interfaces | Lớp serving mở catalog, định nghĩa, mô tả, lineage cho từng hình dạng |
| Contract | Một bài toán ở điểm chạm 3: dùng hình dạng nào, metadata nào, SLA nào, ra kết quả gì |
| AI processor | AI làm việc bên trong Transform: biến phi cấu trúc thành có cấu trúc |
| AI consumer | AI dùng dữ liệu ở điểm chạm 3: train, predict, RAG, agent |
| AI for DP | Contract dùng AI để vận hành chính Data Platform |
| Lineage | Dữ liệu từ đâu ra, đi qua đâu, do code hoặc model nào tạo |
