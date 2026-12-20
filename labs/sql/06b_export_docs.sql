-- Lab 6, bước 2: xuất văn bản ra Cloud Storage, đúng định dạng JSONL mà Agent Retrieval nhập được.
-- Chạy trong BigQuery Studio thì thay __BUCKET__ bằng tên bucket.
-- Mỗi dòng: {"id": ..., "data": {...}}. Không có "vectors": Agent Retrieval tự tạo vector từ "data".
--   id   : mã sản phẩm. Nhập lại cùng id thì bản mới thay bản cũ.
--   data : văn bản để tạo vector, cùng các trường để lọc. Giá và tồn kho đổi thường xuyên nên không đưa vào.
EXPORT DATA OPTIONS (
  uri = 'gs://__BUCKET__/search_docs/products/part-*.jsonl',
  format = 'JSON',
  overwrite = true
) AS
SELECT
  product_id AS id,
  STRUCT(product_id, product_name, category, description, dip_dung, hoan_canh_mac) AS data
FROM shop_ai.product_search_doc
-- Lab nạp toàn bộ. Job hằng ngày trong production chỉ lấy dòng thay đổi của ngày T-1:
-- WHERE DATE(processing_time, 'Asia/Ho_Chi_Minh') = DATE_SUB(CURRENT_DATE('Asia/Ho_Chi_Minh'), INTERVAL 1 DAY)
;
