-- Tầng staging: mỗi view sửa đúng một bảng raw. Raw giữ nguyên như nguồn gửi.
SET @@location = 'us-central1';  -- chạy đúng region dù dataset chưa có
CREATE SCHEMA IF NOT EXISTS shop_stg OPTIONS (location = 'us-central1');

-- Đơn hàng: hai định dạng ngày, dòng trùng, và cùng đơn gửi lại ở ngày sau với trạng thái mới.
CREATE OR REPLACE VIEW shop_stg.stg_orders AS
SELECT
  order_id,
  customer_id,
  COALESCE(
    SAFE.PARSE_DATETIME('%Y-%m-%d %H:%M:%S', order_ts),  -- app, web
    SAFE.PARSE_DATETIME('%d/%m/%Y %H:%M', order_ts)      -- cửa hàng, xuất từ Excel
  ) AS order_ts,
  channel,
  status,
  discount_amount,
  shipping_fee,
  payment_method
FROM shop_raw.orders
QUALIFY ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY dt DESC) = 1;

-- Dòng hàng: sản phẩm không có trong danh mục gom về UNKNOWN để không mất doanh thu.
CREATE OR REPLACE VIEW shop_stg.stg_order_items AS
SELECT
  i.order_id,
  i.line_no,
  COALESCE(p.product_id, 'UNKNOWN') AS product_id,
  i.size,
  i.quantity,
  i.unit_price
FROM shop_raw.order_items AS i
LEFT JOIN (SELECT DISTINCT product_id FROM shop_raw.products) AS p ON p.product_id = i.product_id
QUALIFY ROW_NUMBER() OVER (PARTITION BY i.order_id, i.line_no ORDER BY i.dt DESC) = 1;

-- Khách: lấy bản mới nhất, gom các cách viết tên thành phố.
CREATE OR REPLACE VIEW shop_stg.stg_customers AS
SELECT
  customer_id,
  full_name,
  email,
  CASE
    WHEN city IN ('TP.HCM', 'HCM', 'Sài Gòn') THEN 'Hồ Chí Minh'
    WHEN city IN ('HN', 'Ha Noi') THEN 'Hà Nội'
    WHEN city = 'Da Nang' THEN 'Đà Nẵng'
    ELSE city
  END AS city,
  acquisition_source,
  registered_at
FROM shop_raw.customers
QUALIFY ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY updated_at DESC) = 1;

-- Sản phẩm: danh mục viết hoa lẫn lộn, mô tả có rác của nhà cung cấp.
CREATE OR REPLACE VIEW shop_stg.stg_products AS
SELECT
  product_id,
  product_name,
  CONCAT(UPPER(SUBSTR(category, 1, 1)), LOWER(SUBSTR(category, 2))) AS category,
  supplier_id,
  TRIM(REPLACE(REPLACE(description, 'HÀNG MỚI VỀ!!! ', ''), '<br>LH NCC để biết thêm', '')) AS description,
  list_price,
  cost_price,
  launched_at
FROM shop_raw.products;

CREATE OR REPLACE VIEW shop_stg.stg_events AS
SELECT
  event_id,
  event_ts,
  DATE(event_ts, 'Asia/Ho_Chi_Minh') AS event_date,  -- event_ts lưu UTC, ngày kinh doanh tính theo giờ Việt Nam
  session_id,
  customer_id,
  platform,
  event_type,
  product_id,
  search.query AS search_query,
  search.result_count AS search_result_count,
  order_id
FROM shop_raw.web_events;
