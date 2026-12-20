-- Tầng mart: mô hình sao. Một định nghĩa doanh thu duy nhất cho cả công ty.
SET @@location = 'us-central1';  -- chạy đúng region dù dataset chưa có
CREATE SCHEMA IF NOT EXISTS shop_mart OPTIONS (location = 'us-central1');

CREATE OR REPLACE TABLE shop_mart.dim_customer AS
SELECT * FROM shop_stg.stg_customers;

CREATE OR REPLACE TABLE shop_mart.dim_product AS
SELECT * FROM shop_stg.stg_products
UNION ALL
SELECT 'UNKNOWN', 'Không có trong danh mục', 'Không rõ', NULL, NULL, NULL, NULL, NULL;

-- Grain: một dòng hàng trong một đơn.
CREATE OR REPLACE TABLE shop_mart.fct_order_item
PARTITION BY DATE_TRUNC(order_date, MONTH)
CLUSTER BY product_id, channel AS
WITH lines AS (
  SELECT
    i.*,
    i.quantity * i.unit_price AS gross_amount,
    SUM(i.quantity * i.unit_price) OVER (PARTITION BY i.order_id) AS order_gross
  FROM shop_stg.stg_order_items AS i
)
SELECT
  l.order_id,
  l.line_no,
  DATE(o.order_ts) AS order_date,
  o.order_ts,
  o.customer_id,
  l.product_id,
  l.size,
  o.channel,
  o.status,
  l.quantity,
  l.gross_amount,
  -- giảm giá nằm ở cấp đơn, chia xuống dòng theo tỷ lệ giá trị
  ROUND(o.discount_amount * l.gross_amount / l.order_gross) AS discount_amount,
  COALESCE(r.refund_amount, 0) AS refund_amount,
  r.order_id IS NOT NULL AS is_returned,
  -- doanh thu thuần: bỏ đơn huỷ, trừ giảm giá, trừ hoàn tiền
  IF(o.status = 'cancelled', 0,
     l.gross_amount - ROUND(o.discount_amount * l.gross_amount / l.order_gross) - COALESCE(r.refund_amount, 0)) AS net_revenue
FROM lines AS l
JOIN shop_stg.stg_orders AS o ON o.order_id = l.order_id
LEFT JOIN shop_raw.returns AS r ON r.order_id = l.order_id AND r.line_no = l.line_no;

-- Grain: một ngày, một kênh. Có đủ mọi ngày, kể cả ngày không có đơn: ngày trống phải hiện ra là 0.
CREATE OR REPLACE TABLE shop_mart.mart_daily_sales AS
WITH spine AS (
  SELECT order_date, channel
  FROM UNNEST(GENERATE_DATE_ARRAY((SELECT MIN(order_date) FROM shop_mart.fct_order_item),
                                  (SELECT MAX(order_date) FROM shop_mart.fct_order_item))) AS order_date
  CROSS JOIN UNNEST(['app', 'web', 'store']) AS channel
)
SELECT
  s.order_date,
  s.channel,
  COUNT(DISTINCT f.order_id) AS orders,
  COALESCE(SUM(f.gross_amount), 0) AS gross_amount,
  COALESCE(SUM(f.net_revenue), 0) AS net_revenue
FROM spine AS s
LEFT JOIN shop_mart.fct_order_item AS f ON f.order_date = s.order_date AND f.channel = s.channel
GROUP BY s.order_date, s.channel;
