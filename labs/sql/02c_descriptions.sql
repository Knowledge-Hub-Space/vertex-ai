-- Mô tả bảng và cột. Người mới đọc để hiểu, và data agent ở Lab 8 đọc để viết SQL đúng.
ALTER TABLE shop_mart.fct_order_item SET OPTIONS (description = 'Mỗi dòng là một sản phẩm trong một đơn hàng. Bảng chuẩn để tính doanh thu, sản lượng và tỷ lệ trả hàng.');
ALTER TABLE shop_mart.fct_order_item ALTER COLUMN net_revenue SET OPTIONS (description = 'Doanh thu thuần, đơn vị đồng: bỏ đơn huỷ, trừ giảm giá, trừ hoàn tiền. Khi ai đó hỏi doanh thu mà không nói rõ thì dùng cột này.');
ALTER TABLE shop_mart.fct_order_item ALTER COLUMN gross_amount SET OPTIONS (description = 'Giá trị hàng theo giá niêm yết, gồm cả đơn huỷ. Không phải doanh thu.');
ALTER TABLE shop_mart.fct_order_item ALTER COLUMN status SET OPTIONS (description = 'delivered: đã giao, shipping: đang giao, cancelled: đã huỷ.');
ALTER TABLE shop_mart.fct_order_item ALTER COLUMN is_returned SET OPTIONS (description = 'Dòng hàng đã bị trả. Tỷ lệ trả hàng = số dòng is_returned / số dòng có status = delivered.');
ALTER TABLE shop_mart.fct_order_item ALTER COLUMN channel SET OPTIONS (description = 'Kênh bán: app, web, store (cửa hàng).');
ALTER TABLE shop_mart.mart_daily_sales SET OPTIONS (description = 'Doanh số theo ngày và kênh, đủ mọi ngày. orders = 0 nghĩa là không có đơn nào được ghi nhận, cần kiểm tra pipeline.');
ALTER TABLE shop_mart.dim_product SET OPTIONS (description = 'Danh mục sản phẩm. product_id = UNKNOWN là hàng bán ra nhưng không có trong danh mục.');
ALTER TABLE shop_mart.dim_product ALTER COLUMN supplier_id SET OPTIONS (description = 'Mã nhà cung cấp, NCC01 đến NCC08.');
ALTER TABLE shop_mart.dim_customer SET OPTIONS (description = 'Mỗi khách một dòng, thông tin mới nhất. full_name và email là dữ liệu cá nhân, không đưa vào câu trả lời.');
