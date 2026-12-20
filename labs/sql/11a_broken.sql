-- Lab 11: file này CỐ Ý lỗi. Chạy để tạo một job thất bại cho agent tìm.
CREATE OR REPLACE TABLE shop_mart.mart_customer_month AS
SELECT customer_id, DATE_TRUNC(order_date, MONTH) AS month, SUM(revenue) AS net_revenue
FROM shop_mart.fct_order_item
GROUP BY customer_id, month;
