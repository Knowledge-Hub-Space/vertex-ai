-- Nạp 8 bảng từ Cloud Storage vào shop_raw. Cùng kết quả với scripts/load_raw.sh, dành cho BigQuery Studio.
-- Chạy trong console: thay __BUCKET__ bằng tên bucket trước khi bấm Run.
-- LOAD DATA OVERWRITE ghi đè cả bảng, nên chạy lại bao nhiêu lần cũng ra cùng kết quả.
SET @@location = 'us-central1';  -- chạy đúng region dù dataset chưa có
CREATE SCHEMA IF NOT EXISTS shop_raw OPTIONS (location = 'us-central1');

LOAD DATA OVERWRITE shop_raw.products (
  product_id STRING, product_name STRING, category STRING, supplier_id STRING, description STRING, list_price INT64, cost_price INT64, launched_at DATE
)
FROM FILES (
  format = 'CSV', skip_leading_rows = 1,
  uris = ['gs://__BUCKET__/raw/products/*'],
  hive_partition_uri_prefix = 'gs://__BUCKET__/raw/products'
)
WITH PARTITION COLUMNS (dt DATE);

LOAD DATA OVERWRITE shop_raw.customers (
  customer_id STRING, full_name STRING, email STRING, city STRING, acquisition_source STRING, registered_at DATE, updated_at DATETIME
)
FROM FILES (
  format = 'CSV', skip_leading_rows = 1,
  uris = ['gs://__BUCKET__/raw/customers/*'],
  hive_partition_uri_prefix = 'gs://__BUCKET__/raw/customers'
)
WITH PARTITION COLUMNS (dt DATE);

LOAD DATA OVERWRITE shop_raw.orders (
  order_id STRING, customer_id STRING, order_ts STRING, channel STRING, status STRING, discount_amount INT64, shipping_fee INT64, payment_method STRING
)
FROM FILES (
  format = 'CSV', skip_leading_rows = 1,
  uris = ['gs://__BUCKET__/raw/orders/*'],
  hive_partition_uri_prefix = 'gs://__BUCKET__/raw/orders'
)
WITH PARTITION COLUMNS (dt DATE);

LOAD DATA OVERWRITE shop_raw.order_items (
  order_id STRING, line_no INT64, product_id STRING, size STRING, quantity INT64, unit_price INT64
)
FROM FILES (
  format = 'CSV', skip_leading_rows = 1,
  uris = ['gs://__BUCKET__/raw/order_items/*'],
  hive_partition_uri_prefix = 'gs://__BUCKET__/raw/order_items'
)
WITH PARTITION COLUMNS (dt DATE);

LOAD DATA OVERWRITE shop_raw.returns (
  return_id STRING, order_id STRING, line_no INT64, product_id STRING, returned_at DATETIME, reason_code STRING, refund_amount INT64
)
FROM FILES (
  format = 'CSV', skip_leading_rows = 1,
  uris = ['gs://__BUCKET__/raw/returns/*'],
  hive_partition_uri_prefix = 'gs://__BUCKET__/raw/returns'
)
WITH PARTITION COLUMNS (dt DATE);

LOAD DATA OVERWRITE shop_raw.inventory (
  snapshot_date DATE, product_id STRING, size STRING, on_hand INT64
)
FROM FILES (
  format = 'CSV', skip_leading_rows = 1,
  uris = ['gs://__BUCKET__/raw/inventory/*'],
  hive_partition_uri_prefix = 'gs://__BUCKET__/raw/inventory'
)
WITH PARTITION COLUMNS (dt DATE);

LOAD DATA OVERWRITE shop_raw.reviews (
  review_id STRING, product_id STRING, order_id STRING, customer_id STRING, rating INT64, review_text STRING, created_at DATETIME
)
FROM FILES (
  format = 'NEWLINE_DELIMITED_JSON',
  uris = ['gs://__BUCKET__/raw/reviews/*'],
  hive_partition_uri_prefix = 'gs://__BUCKET__/raw/reviews'
)
WITH PARTITION COLUMNS (dt DATE);

LOAD DATA OVERWRITE shop_raw.web_events (
  event_id STRING, event_ts TIMESTAMP, session_id STRING, customer_id STRING, platform STRING, event_type STRING, product_id STRING, search STRUCT<query STRING, result_count INT64>, order_id STRING
)
FROM FILES (
  format = 'NEWLINE_DELIMITED_JSON',
  uris = ['gs://__BUCKET__/raw/web_events/*'],
  hive_partition_uri_prefix = 'gs://__BUCKET__/raw/web_events'
)
WITH PARTITION COLUMNS (dt DATE);

-- Đếm dòng để so với bảng ở Lab 1
SELECT 'products' AS bang, COUNT(*) AS so_dong FROM shop_raw.products
UNION ALL
SELECT 'customers' AS bang, COUNT(*) AS so_dong FROM shop_raw.customers
UNION ALL
SELECT 'orders' AS bang, COUNT(*) AS so_dong FROM shop_raw.orders
UNION ALL
SELECT 'order_items' AS bang, COUNT(*) AS so_dong FROM shop_raw.order_items
UNION ALL
SELECT 'returns' AS bang, COUNT(*) AS so_dong FROM shop_raw.returns
UNION ALL
SELECT 'inventory' AS bang, COUNT(*) AS so_dong FROM shop_raw.inventory
UNION ALL
SELECT 'reviews' AS bang, COUNT(*) AS so_dong FROM shop_raw.reviews
UNION ALL
SELECT 'web_events' AS bang, COUNT(*) AS so_dong FROM shop_raw.web_events
ORDER BY bang;
