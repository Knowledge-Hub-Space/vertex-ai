-- Lab 3: nạp đáp án lý do của từng bình luận, để chấm kết quả AI. Không đưa bảng này vào prompt.
-- Cần tải labs/data/truth/review_truth.csv vào thư mục truth/ của bucket trước. Thay __BUCKET__ bằng tên bucket.
SET @@location = 'us-central1';  -- chạy đúng region dù dataset chưa có
CREATE SCHEMA IF NOT EXISTS shop_ai OPTIONS (location = 'us-central1');

LOAD DATA OVERWRITE shop_ai.review_truth (review_id STRING, ly_do STRING)
FROM FILES (format = 'CSV', skip_leading_rows = 1, uris = ['gs://__BUCKET__/truth/review_truth.csv']);
