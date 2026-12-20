-- Lab 4: chấm thuộc tính AI đọc được với đáp án do người gán.
-- Cần chạy xong notebook 04_product_attributes, gồm cả mục 7 nạp product_truth.

-- 1. Tỷ lệ đúng của từng thuộc tính
SELECT
  COUNT(*) AS san_pham,
  COUNTIF(a.product_id IS NULL) AS thieu_ket_qua,
  ROUND(100 * COUNTIF(a.chat_lieu = t.chat_lieu) / COUNT(*), 1) AS chat_lieu_dung_pct,
  ROUND(100 * COUNTIF(a.dip_dung = t.dip_dung) / COUNT(*), 1) AS dip_dung_dung_pct
FROM shop_ai.product_truth AS t
LEFT JOIN shop_ai.product_attribute AS a ON a.product_id = t.product_id;

-- 2. Các dòng lệch. Chất liệu so khớp từng chữ, nên đọc lại trước khi kết luận AI sai
SELECT t.product_id, p.product_name, a.chat_lieu AS ai_chat_lieu, t.chat_lieu AS dap_an_chat_lieu,
       a.dip_dung AS ai_dip_dung, t.dip_dung AS dap_an_dip_dung
FROM shop_ai.product_truth AS t
JOIN shop_stg.stg_products AS p USING (product_id)
LEFT JOIN shop_ai.product_attribute AS a USING (product_id)
WHERE a.chat_lieu IS DISTINCT FROM t.chat_lieu OR a.dip_dung IS DISTINCT FROM t.dip_dung
ORDER BY t.product_id;

-- 3. Số sản phẩm theo hoàn cảnh mặc, AI so với đáp án
SELECT t.dip_dung, COUNT(*) AS dap_an, COUNTIF(a.dip_dung = t.dip_dung) AS ai_dung
FROM shop_ai.product_truth AS t
LEFT JOIN shop_ai.product_attribute AS a USING (product_id)
GROUP BY t.dip_dung
ORDER BY dap_an DESC;
