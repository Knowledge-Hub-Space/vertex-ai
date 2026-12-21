-- Lab 8b: bảng feature của khách theo ngày. Đây là offline store của Feature Store.
-- Mỗi dòng là một khách tại cuối một ngày, chỉ tính từ các đơn đặt tới hết ngày đó.
-- Tên cột entity_id và feature_timestamp là tên Feature Store và hàm ML.*_FEATURES_AT_TIME mặc định tìm.
SET @@location = 'us-central1';
CREATE SCHEMA IF NOT EXISTS shop_feature OPTIONS (location = 'us-central1');

CREATE OR REPLACE TABLE shop_feature.customer_features
OPTIONS (description = 'Feature của khách theo ngày. Offline store của Feature Store, Lab 8b.') AS
WITH days AS (
  SELECT snapshot_date
  FROM UNNEST(GENERATE_DATE_ARRAY('2026-07-01', (SELECT MAX(order_date) FROM shop_mart.fct_order_item))) AS snapshot_date
),
orders AS (  -- một dòng mỗi đơn, bỏ đơn huỷ
  SELECT order_id, customer_id, order_date, SUM(net_revenue) AS net_revenue
  FROM shop_mart.fct_order_item
  WHERE status != 'cancelled'
  GROUP BY order_id, customer_id, order_date
)
SELECT
  o.customer_id AS entity_id,
  -- giá trị chốt lúc hết ngày D, tức 0 giờ ngày D+1 giờ Việt Nam
  TIMESTAMP(DATE_ADD(d.snapshot_date, INTERVAL 1 DAY), 'Asia/Ho_Chi_Minh') AS feature_timestamp,
  COUNTIF(o.order_date > DATE_SUB(d.snapshot_date, INTERVAL 30 DAY)) AS so_don_30_ngay,
  CAST(COALESCE(SUM(IF(o.order_date > DATE_SUB(d.snapshot_date, INTERVAL 30 DAY), o.net_revenue, 0)), 0) AS INT64) AS chi_tieu_30_ngay,
  DATE_DIFF(d.snapshot_date, MAX(o.order_date), DAY) AS so_ngay_tu_lan_mua_cuoi,
  COUNT(*) AS tong_so_don
FROM days AS d
JOIN orders AS o ON o.order_date <= d.snapshot_date
GROUP BY o.customer_id, d.snapshot_date;

-- Kiểm tra: số dòng, số khách, khoảng thời gian, không có cặp khách và thời điểm trùng.
SELECT
  COUNT(*) AS so_dong,
  COUNT(DISTINCT entity_id) AS so_khach,
  MIN(feature_timestamp) AS dau,
  MAX(feature_timestamp) AS cuoi,
  COUNT(*) - COUNT(DISTINCT CONCAT(entity_id, CAST(feature_timestamp AS STRING))) AS so_dong_trung
FROM shop_feature.customer_features;
