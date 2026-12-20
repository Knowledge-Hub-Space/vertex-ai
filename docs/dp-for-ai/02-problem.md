# 2. Vì sao cần khung này?

## Bài toán thật

TechMart muốn làm một **agent chăm sóc khách hàng** để xử lý yêu cầu đổi trả. Team AI làm nhanh theo cách quen thuộc: đọc thẳng database đơn hàng, tải file ghi âm và ảnh về, đưa tài liệu chính sách đổi trả vào một vector DB, rồi viết prompt.

Bản demo chạy tốt. Khi chạy thật với 10 yêu cầu đầu tiên (`RT-01` … `RT-10`), các lỗi sau lần lượt xuất hiện (minh hoạ):

| # | Chuyện xảy ra | Nguyên nhân gốc |
|---|---|---|
| 1 | Agent bảo khách `an@x.vn` là "khách mới, chưa đổi trả lần nào". Thật ra người này đã đổi trả 4 lần, 2 lần qua hotline bằng số điện thoại. | Không có **master entity ID**: một khách hàng mang hai mã ở hai hệ thống. |
| 2 | `RT-03` và `RT-07` là cùng một yêu cầu bị gửi hai lần. Agent xử lý cả hai. | Không có bước **dedup** trong transform. |
| 3 | Agent nói "tỷ lệ đổi trả tháng này là 9%", dashboard BI nói 7%. | Mỗi bên **tự định nghĩa metric**. Không có semantic layer chung. |
| 4 | Agent trích dẫn chính sách đổi trả 15 ngày. Chính sách đã đổi thành 30 ngày từ tuần trước. | Vector index **không được refresh** khi tài liệu nguồn đổi. |
| 5 | Transcript cuộc gọi có số điện thoại và địa chỉ. Nhân viên thực tập hỏi agent và đọc được hết. | Embedding làm **mất phân quyền (ACL)** và mất tag PII. |
| 6 | Lý do đổi trả của `RT-10` là "pin chai", do LLM trích ra với độ tin cậy thấp. Agent coi đó là sự thật và từ chối đổi. | Không có **metadata** cho biết trường này do AI sinh, độ tin cậy bao nhiêu. |
| 7 | Model dự đoán rủi ro lạm dụng đổi trả cho kết quả tốt khi test, tệ khi chạy thật. Không ai tái lập được lần train cũ. | Dataset **không có version**. Feature vô tình dùng cột do chính model cũ ghi vào (**leakage**). |

Không lỗi nào nằm ở model hay prompt. Tất cả nằm ở **đường đi của dữ liệu** trước khi tới model.

## Cùng bài toán ngoài đời: một nhà hàng

Hãy hình dung một nhà hàng mà **mỗi đầu bếp tự ra chợ mua nguyên liệu và nấu luôn**, không qua kho:

- Cùng món "bò lúc lắc" nhưng mỗi người mua một loại bò, nêm một kiểu. Khách gọi hai lần ăn hai vị khác nhau. *(lỗi 3: metric lệch)*
- Một khách bị dị ứng đậu phộng. Không hộp nào có nhãn, không ai biết món nào có đậu phộng. *(lỗi 5, 6: không có metadata)*
- Khách bị đau bụng. Không ai biết lô thịt nào, mua ở đâu, ngày nào. *(lỗi 7: không có lineage)*
- Thực đơn mới đổi giá, nhưng tờ thực đơn trên bàn vẫn là bản cũ. *(lỗi 4: không refresh)*

Nhà hàng chuyên nghiệp giải quyết bằng một **chuỗi bếp**:

| Ngoài đời | Trong khung |
|---|---|
| Chợ, nhà cung cấp | Điểm chạm 1 · Nguồn |
| Nhận hàng vào kho, ghi phiếu nhập | Ingest → raw zone |
| Sơ chế theo quy trình chuẩn: rửa, cắt, chia phần | Transform có cấu trúc |
| Thợ có tay nghề: lọc cá, phân loại nấm, nếm và chấm điểm nguyên liệu | Transform phi cấu trúc (AI processor) |
| Kho nguyên liệu đã sơ chế, xếp theo quy cách | Data model |
| Nhãn trên hộp: tên, ngày, nguồn gốc, chất gây dị ứng; sổ ghi lô nào từ đâu | Metadata, lineage |
| Cách bày sẵn cho bếp nóng: khay theo món, sổ định lượng chuẩn, tủ gia vị xếp mùi gần nhau, bảng món nào hợp món nào | Bốn hình dạng: quan hệ, ngữ nghĩa, vector, đồ thị |
| Mỗi món theo order, nấu từ nguyên liệu đã bày + công thức | Contract ở điểm chạm 3 |
| Bếp trưởng đọc phiếu nhập, nhãn, sổ lô để cải tiến quy trình sơ chế | AI for DP |
| Khách phản hồi món ăn, ghi lại để mua hàng và nấu tốt hơn | Feedback về nguồn |
| Đầu bếp tự ra chợ mua, nấu luôn | AI bypass Data Platform |

Chỗ so sánh không khớp: trong bếp, nguyên liệu dùng xong là hết. Dữ liệu thì không: một bản data model phục vụ cùng lúc nhiều contract mà không mất đi.

## Từ khó khăn tới thiết kế

| Khó khăn | Cách nhà hàng giải quyết | Quyết định thiết kế trong khung |
|---|---|---|
| Mỗi người tự lấy nguyên liệu, không kiểm soát được | Mọi nguyên liệu phải qua kho | Mọi dữ liệu đi qua điểm chạm 2. Bypass chỉ cho PoC, và vẫn phải đăng ký trong catalog |
| Một thứ mang nhiều tên | Kho dùng một mã chung cho mỗi nguyên liệu | **Master entity ID** trong data model |
| Mỗi người nêm một kiểu | Sổ định lượng chuẩn cho cả bếp | **Hình dạng ngữ nghĩa** (semantic layer): định nghĩa metric một lần |
| Nguyên liệu cần tay nghề để sơ chế | Thợ chuyên ngồi trong khâu sơ chế, không đứng ngoài | **AI processor** nằm trong Transform, có version, có kiểm tra chất lượng |
| Không biết nguồn gốc, dị ứng | Nhãn và sổ lô bắt buộc | **Metadata interfaces** song song với data interfaces |
| Thực đơn cũ còn trên bàn | Đổi công thức thì in lại thực đơn | Hình dạng vector, đồ thị **refresh theo lineage** khi dữ liệu gốc đổi |
| Không tái lập được món cũ | Ghi lại lô nguyên liệu của từng mẻ | Dataset có **snapshot, version** |

Đọc xong bảng này, bạn có thể đoán trước các thành phần ở trang sau: [các thành phần và mối liên hệ](03-system-flow.md).
