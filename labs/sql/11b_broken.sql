-- Lab 11: file này CỐ Ý lỗi. Cú pháp đúng, hỏng khi gặp dữ liệu.
CREATE OR REPLACE TABLE shop_mart.mart_hourly_orders AS
SELECT EXTRACT(HOUR FROM PARSE_DATETIME('%Y-%m-%d %H:%M:%S', order_ts)) AS hour, COUNT(*) AS orders
FROM shop_raw.orders
GROUP BY hour;
