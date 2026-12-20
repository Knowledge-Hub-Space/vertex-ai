-- Ba con số doanh thu tháng 11, vì sao mỗi team một số
SELECT
  SUM(gross_amount) AS marketing_bao,
  SUM(IF(status != 'cancelled', gross_amount, 0)) AS van_hanh_bao,
  SUM(net_revenue) AS doanh_thu_thuan
FROM shop_mart.fct_order_item
WHERE order_date BETWEEN '2026-11-01' AND '2026-11-30';

-- Nhà cung cấp và danh mục nào bị trả hàng nhiều nhất
SELECT
  p.supplier_id,
  p.category,
  COUNTIF(f.status = 'delivered') AS da_giao,
  COUNTIF(f.is_returned) AS bi_tra,
  ROUND(100 * COUNTIF(f.is_returned) / COUNTIF(f.status = 'delivered'), 1) AS ty_le_tra_pct
FROM shop_mart.fct_order_item AS f
JOIN shop_mart.dim_product AS p ON p.product_id = f.product_id
GROUP BY p.supplier_id, p.category
HAVING COUNTIF(f.status = 'delivered') >= 30
ORDER BY ty_le_tra_pct DESC
LIMIT 5;

-- Lý do trả hàng mà hệ thống ghi được
SELECT reason_code, COUNT(*) AS so_lan FROM shop_raw.returns GROUP BY reason_code ORDER BY so_lan DESC;

-- Khách tìm gì mà không ra kết quả
SELECT search_query, COUNT(*) AS luot_tim
FROM shop_stg.stg_events
WHERE event_type = 'search' AND search_result_count = 0
GROUP BY search_query
ORDER BY luot_tim DESC;
