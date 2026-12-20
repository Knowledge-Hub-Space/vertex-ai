# 5. Kể lại bằng chuyện đời thường

## Cùng hành trình, trong một nhà hàng

Thế giới đời thường của cả topic là **một nhà hàng** (xem bảng so sánh ở [trang 2](02-problem.md)). Hành trình của 10 yêu cầu đổi trả được kể lại như một ngày nhận hàng và nấu món.

| Bước | Chuyện trong nhà hàng | Thật ra là |
|---|---|---|
| 0 | 10 thùng hàng đến từ 4 nhà cung cấp. Mỗi nhà ghi tên người nhận một kiểu: email, số điện thoại, mã thẻ thành viên. | 10 yêu cầu đổi trả từ 4 kênh |
| 1 | Thủ kho nhận đủ 10 thùng, ghi phiếu nhập: ai giao, giờ nào. Không mở, không vứt gì. | Ingest vào raw zone |
| 2a | Người sơ chế đối chiếu sổ khách quen: "anh An email" và "anh An số điện thoại" là một người. Phát hiện hai thùng giống hệt nhau nên gộp lại. Còn 9. | Master entity ID, dedup |
| 2b | Thợ chuyên mở từng thùng, nếm, nhìn, nghe, rồi ghi lên nhãn: "vỡ do va đập", "lỗi máy". Có hai thùng thợ ghi thêm: "không chắc lắm". | AI processor trích lý do, kèm độ tin cậy |
| 3 | Nguyên liệu được xếp vào kho theo quy cách. Mỗi hộp có nhãn: tên, nguồn gốc, ai sơ chế, mức chắc chắn. Sổ lô ghi hộp nào từ thùng nào. | Data model, metadata, lineage |
| 4 | Bếp bày sẵn bốn kiểu: khay theo món, sổ định lượng chuẩn, tủ gia vị xếp mùi gần nhau, bảng món nào hợp món nào. | Bốn hình dạng: quan hệ, ngữ nghĩa, vector, đồ thị |
| 5 | Mỗi order lấy đúng thứ cần từ các kiểu bày đó, đọc nhãn rồi nấu. Món "tư vấn cho khách" phải đọc cả nhãn "không chắc lắm" để dặn khách kiểm tra lại. | Các contract; agent đọc metadata |
| 5' | Bếp trưởng đọc sổ, thấy thợ mới hay ghi "không chắc", liền đề xuất thêm bước kiểm tra. Đề xuất được duyệt thì áp dụng cho khâu sơ chế. | AI for DP |
| 6 | Khách phản hồi món ăn. Phản hồi được ghi vào sổ và dùng lần sau để mua hàng, dạy thợ. | Feedback về nguồn |

Nhìn lại cả hành trình: **không đầu bếp nào tự ra chợ**. Mọi món đều nấu từ cùng một kho, cùng một bộ nhãn. Vì vậy hai món nói cùng một con số, và khi có sự cố thì truy được tới tận thùng hàng.

## Cùng hành trình, ở quy mô thật

Ví dụ có 10 dòng để theo dõi bằng mắt. Ở quy mô thật, các bước vẫn giữ nguyên, nhưng chỗ vướng thay đổi. Phần dưới là chỗ vướng thường gặp, không phải số đo:

| Bước | Điều gì thay đổi khi lên quy mô thật | Chỗ hay vướng |
|---|---|---|
| Ingest | Hàng triệu file ảnh, hàng nghìn giờ ghi âm mỗi tháng | Chi phí lưu trữ, giữ raw bao lâu, có được phép giữ (consent) không |
| Transform có cấu trúc | Entity resolution trên hàng triệu khách | Ghép sai hai người thành một còn nguy hiểm hơn không ghép |
| Transform phi cấu trúc | Gọi model trên từng file | **Chi phí và thời gian gọi model**, retry khi lỗi, đổi version model thì phải xử lý lại toàn bộ (backfill) |
| Metadata, lineage | Hàng nghìn bảng, cột, chunk | Thu thập tự động hay để người tự ghi. Ghi tay thì sẽ thiếu |
| Vector | Hàng triệu chunk | Refresh khi tài liệu đổi, giữ ACL đúng cho từng chunk |
| Đồ thị | Hàng trăm triệu cạnh | Ontology đổi theo nghiệp vụ, entity resolution sai làm đồ thị sai |
| Contract agent | Hàng nghìn câu hỏi mỗi ngày | Độ trễ khi phải ghép 4 hình dạng, giải thích được câu trả lời |
| Feedback | Log của mọi lượt agent | Schema của log phải được thống nhất từ đầu, nếu không sẽ không ingest lại được |

Bước tốn kém và dễ vỡ nhất khi lên quy mô là **transform phi cấu trúc**. Đó cũng là chỗ AI engineer và DE phải làm chung nhiều nhất: xem [trang 7](07-collaboration.md).

Trang sau: [các bậc trưởng thành và công cụ](06-versions.md).
