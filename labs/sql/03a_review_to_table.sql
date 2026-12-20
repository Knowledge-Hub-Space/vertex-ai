SET @@location = 'us-central1';  -- chạy đúng region dù dataset chưa có
CREATE SCHEMA IF NOT EXISTS shop_ai OPTIONS (location = 'us-central1');

-- Mỗi bình luận thành một dòng có cấu trúc.
CREATE TABLE IF NOT EXISTS shop_ai.review_insight (
  review_id STRING OPTIONS (description = 'Mã bình luận'),
  product_id STRING OPTIONS (description = 'Mã sản phẩm, nối với shop_mart.dim_product'),
  rating INT64 OPTIONS (description = 'Số sao khách chấm, 1 tới 5'),
  review_text STRING OPTIONS (description = 'Bình luận gốc'),
  cam_xuc STRING OPTIONS (description = 'tich_cuc, tieu_cuc hoặc trung_tinh, do AI đọc từ bình luận'),
  ly_do STRING OPTIONS (description = 'Lý do chính: chat_size, ra_mau, giao_hang, chat_luong, hai_long. Do AI đọc'),
  tom_tat STRING OPTIONS (description = 'Tóm tắt tối đa 10 từ, do AI viết'),
  error STRING,
  processed_at TIMESTAMP
);

-- Bước 1: chốt danh sách review CHƯA xử lý ra bảng riêng, giới hạn 20 dòng để thử prompt.
-- Prompt ổn rồi thì bỏ LIMIT và chạy lại cả file: chỉ những review còn lại mới gọi model.
CREATE OR REPLACE TABLE shop_ai.review_todo AS
SELECT r.review_id, r.product_id, r.rating, r.review_text
FROM shop_raw.reviews AS r
LEFT JOIN shop_ai.review_insight AS d ON d.review_id = r.review_id AND d.error IS NULL
WHERE d.review_id IS NULL
LIMIT 20;

-- Bước 2: gọi Gemini trên đúng bảng đó. Không đưa số sao vào prompt, để so được sao với lời bình.
CREATE OR REPLACE TABLE shop_ai.review_result AS
SELECT
  *,
  AI.GENERATE(
    CONCAT(
      'Đọc bình luận của khách mua quần áo (có thể gõ không dấu). ',
      'cam_xuc: tich_cuc nếu khen, tieu_cuc nếu phàn nàn, trung_tinh nếu không rõ. ',
      'ly_do, chọn một: chat_size (chật, nhỏ, sai bảng size), ra_mau (phai hoặc lem màu), ',
      'giao_hang (giao chậm, giao nhầm, hộp hỏng), chat_luong (rách, bung chỉ, vải kém), ',
      'hai_long (không phàn nàn). Bình luận: ', review_text),
    endpoint => 'gemini-3.5-flash-lite',
    model_params => JSON '{"generation_config": {"temperature": 0, "thinking_config": {"thinking_level": "LOW"}}}',
    output_schema => """
      cam_xuc STRING OPTIONS(description = 'cảm xúc', `enum` = ['tich_cuc', 'tieu_cuc', 'trung_tinh']),
      ly_do STRING OPTIONS(description = 'lý do chính', `enum` = ['chat_size', 'ra_mau', 'giao_hang', 'chat_luong', 'hai_long']),
      tom_tat STRING OPTIONS(description = 'tóm tắt tối đa 10 từ, tiếng Việt có dấu')
    """
  ) AS ai
FROM shop_ai.review_todo;

-- Bước 3: ghi vào bảng kết quả. Dòng lỗi được giữ lại lý do, lần sau tự chạy lại.
MERGE shop_ai.review_insight AS t
USING (
  SELECT * EXCEPT (ai), ai.cam_xuc, ai.ly_do, ai.tom_tat, NULLIF(ai.status, '') AS error FROM shop_ai.review_result
) AS s
ON t.review_id = s.review_id
WHEN MATCHED THEN UPDATE SET cam_xuc = s.cam_xuc, ly_do = s.ly_do, tom_tat = s.tom_tat, error = s.error, processed_at = CURRENT_TIMESTAMP()
WHEN NOT MATCHED THEN INSERT (review_id, product_id, rating, review_text, cam_xuc, ly_do, tom_tat, error, processed_at)
  VALUES (s.review_id, s.product_id, s.rating, s.review_text, s.cam_xuc, s.ly_do, s.tom_tat, s.error, CURRENT_TIMESTAMP());
