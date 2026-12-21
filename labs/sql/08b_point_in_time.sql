-- Lab 8b: dùng offline store để train. Chạy từng câu trong BigQuery Studio.

-- Câu 1. Offline store giữ lịch sử: khách C0093 qua các ngày. Đơn cuối của khách là 29/11.
SELECT DATE(feature_timestamp, 'Asia/Ho_Chi_Minh') AS hieu_luc_tu, so_don_30_ngay, chi_tieu_30_ngay, so_ngay_tu_lan_mua_cuoi, tong_so_don
FROM shop_feature.customer_features
WHERE entity_id = 'C0093'
  AND DATE(feature_timestamp, 'Asia/Ho_Chi_Minh') IN ('2026-10-01', '2026-11-01', '2026-11-29', '2026-11-30', '2026-12-01', '2026-12-15')
ORDER BY feature_timestamp;

-- Câu 2a. Bảng nhãn: khách tại ba mốc, nhãn mua_lai = có đơn trong 30 ngày sau mốc.
-- Bảng nhãn là việc của team AI. Hai cột entity_id và time là tên hàm ML.ENTITY_FEATURES_AT_TIME cần.
CREATE OR REPLACE TABLE shop_feature.train_labels AS
WITH orders AS (
  SELECT DISTINCT customer_id, order_id, order_date
  FROM shop_mart.fct_order_item WHERE status != 'cancelled'
)
SELECT
  o.customer_id AS entity_id,
  TIMESTAMP(m, 'Asia/Ho_Chi_Minh') AS time,
  CAST(LOGICAL_OR(o.order_date >= m AND o.order_date < DATE_ADD(m, INTERVAL 30 DAY)) AS INT64) AS mua_lai
FROM UNNEST([DATE '2026-09-01', '2026-10-01', '2026-11-01']) AS m
JOIN orders AS o ON o.order_date < DATE_ADD(m, INTERVAL 30 DAY)
GROUP BY o.customer_id, m
HAVING LOGICAL_OR(o.order_date < m);   -- chỉ khách đã từng mua trước mốc

SELECT DATE(time, 'Asia/Ho_Chi_Minh') AS moc, COUNT(*) AS so_mau, SUM(mua_lai) AS so_mua_lai
FROM shop_feature.train_labels GROUP BY moc ORDER BY moc;

-- Câu 2b. Gắn feature đúng thời điểm: mỗi dòng nhãn nhận dòng feature mới nhất có feature_timestamp <= time.
-- Cột feature_timestamp ở kết quả mang giá trị time của dòng nhãn, nên nối lại với nhãn theo hai cột đó.
CREATE OR REPLACE TABLE shop_feature.train_set AS
SELECT l.entity_id, l.time, l.mua_lai, f.* EXCEPT (entity_id, feature_timestamp)
FROM shop_feature.train_labels AS l
JOIN ML.ENTITY_FEATURES_AT_TIME(
  TABLE shop_feature.customer_features,
  TABLE shop_feature.train_labels,
  num_rows => 1) AS f
ON f.entity_id = l.entity_id AND f.feature_timestamp = l.time;

SELECT COUNT(*) AS so_dong FROM shop_feature.train_set;

SELECT DATE(time, 'Asia/Ho_Chi_Minh') AS moc, mua_lai, so_don_30_ngay, chi_tieu_30_ngay, so_ngay_tu_lan_mua_cuoi, tong_so_don
FROM shop_feature.train_set WHERE entity_id = 'C0093' ORDER BY time;

-- Câu 3. Cách sai: gắn cho mọi mẫu giá trị mới nhất (ngày 14/12). Giá trị đó đã tính cả các đơn sau mốc.
WITH latest AS (
  SELECT * FROM shop_feature.customer_features
  WHERE feature_timestamp = (SELECT MAX(feature_timestamp) FROM shop_feature.customer_features)
)
SELECT
  COUNTIF(t.tong_so_don != l.tong_so_don) AS so_mau_khac,
  COUNT(*) AS tong_mau,
  ROUND(AVG(IF(t.mua_lai = 1, t.tong_so_don, NULL)), 2) AS mua_lai_dung,
  ROUND(AVG(IF(t.mua_lai = 1, l.tong_so_don, NULL)), 2) AS mua_lai_sai,
  ROUND(AVG(IF(t.mua_lai = 0, t.tong_so_don, NULL)), 2) AS khong_mua_dung,
  ROUND(AVG(IF(t.mua_lai = 0, l.tong_so_don, NULL)), 2) AS khong_mua_sai
FROM shop_feature.train_set AS t
JOIN latest AS l USING (entity_id);

-- Câu 4. Một mốc chung cho mọi khách: ML.FEATURES_AT_TIME, ví dụ để chấm điểm hàng loạt sáng 01/12.
SELECT COUNT(*) AS so_khach, SUM(so_don_30_ngay) AS tong_don_30_ngay
FROM ML.FEATURES_AT_TIME(
  TABLE shop_feature.customer_features,
  time => TIMESTAMP('2026-12-01 00:00:00', 'Asia/Ho_Chi_Minh'),
  num_rows => 1);
