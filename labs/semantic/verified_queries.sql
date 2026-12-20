-- Lab 8: câu truy vấn mẫu cho data agent. Mỗi khối là một cặp câu hỏi và SQL.
-- Trong BigQuery Studio, dán câu hỏi vào ô Question, dán SQL vào ô SQL, chạy thử rồi bấm Add.
-- Khi câu hỏi của người dùng khớp một câu mẫu, agent chạy đúng câu SQL này thay vì tự viết.

-- Câu hỏi: Doanh thu tháng @thang là bao nhiêu?
-- Tham số (Manage query parameters > Add query parameter):
--   Name: thang   Type: STRING   Value: 2026-11   Description: Tháng cần tính, dạng YYYY-MM
SELECT SUM(net_revenue) AS doanh_thu
FROM shop_mart.fct_order_item
WHERE DATE_TRUNC(order_date, MONTH) = PARSE_DATE('%Y-%m', @thang);

-- Câu hỏi: Tỷ lệ trả hàng theo nhà cung cấp và danh mục
SELECT p.supplier_id, p.category,
       COUNTIF(f.status = 'delivered') AS da_giao,
       COUNTIF(f.is_returned) AS bi_tra,
       ROUND(100 * COUNTIF(f.is_returned) / COUNTIF(f.status = 'delivered'), 1) AS ty_le_tra_pct
FROM shop_mart.fct_order_item AS f
JOIN shop_mart.dim_product AS p ON p.product_id = f.product_id
GROUP BY p.supplier_id, p.category
HAVING COUNTIF(f.status = 'delivered') >= 30
ORDER BY ty_le_tra_pct DESC;

-- Câu hỏi: Lý do bình luận tiêu cực theo nhà cung cấp
SELECT p.supplier_id, r.ly_do, COUNT(*) AS so_binh_luan
FROM shop_ai.review_insight AS r
JOIN shop_mart.dim_product AS p ON p.product_id = r.product_id
WHERE r.cam_xuc = 'tieu_cuc'
GROUP BY p.supplier_id, r.ly_do
ORDER BY so_binh_luan DESC;
