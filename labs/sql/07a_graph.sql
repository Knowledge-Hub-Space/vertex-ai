-- Lab 7: từ bảng warehouse ra graph. Graph chỉ là cách nhìn mới trên chính các bảng mart:
-- view chọn cột, CREATE PROPERTY GRAPH khai báo đâu là đỉnh, đâu là cạnh. Không chép dữ liệu sang database khác.
SET @@location = 'us-central1';
CREATE SCHEMA IF NOT EXISTS shop_graph OPTIONS (location = 'us-central1');

-- Đỉnh Customer: không đưa tên và email vào graph.
CREATE OR REPLACE VIEW shop_graph.customer AS
SELECT customer_id, city, acquisition_source FROM shop_mart.dim_customer;

-- Đỉnh Product: bỏ dòng UNKNOWN, vì đó không phải một sản phẩm thật.
CREATE OR REPLACE VIEW shop_graph.product AS
SELECT product_id, product_name, category, list_price FROM shop_mart.dim_product WHERE product_id != 'UNKNOWN';

-- Đỉnh Supplier.
CREATE OR REPLACE VIEW shop_graph.supplier AS
SELECT DISTINCT supplier_id FROM shop_mart.dim_product WHERE supplier_id IS NOT NULL;

-- Cạnh Bought: mỗi cặp khách và sản phẩm một cạnh, bỏ đơn huỷ.
CREATE OR REPLACE VIEW shop_graph.bought AS
SELECT customer_id, product_id,
       COUNT(DISTINCT order_id) AS so_don,
       SUM(quantity) AS so_luong,
       LOGICAL_OR(is_returned) AS da_tra,
       MAX(order_date) AS lan_mua_cuoi
FROM shop_mart.fct_order_item
WHERE status != 'cancelled' AND product_id != 'UNKNOWN'
GROUP BY customer_id, product_id;

-- Cạnh Supplies: nhà cung cấp nào giao sản phẩm nào.
CREATE OR REPLACE VIEW shop_graph.supplies AS
SELECT supplier_id, product_id FROM shop_mart.dim_product
WHERE product_id != 'UNKNOWN' AND supplier_id IS NOT NULL;

CREATE OR REPLACE PROPERTY GRAPH shop_graph.commerce
  NODE TABLES (
    shop_graph.customer KEY (customer_id) LABEL Customer,
    shop_graph.product  KEY (product_id)  LABEL Product,
    shop_graph.supplier KEY (supplier_id) LABEL Supplier
  )
  EDGE TABLES (
    shop_graph.bought KEY (customer_id, product_id)
      SOURCE KEY (customer_id) REFERENCES customer (customer_id)
      DESTINATION KEY (product_id) REFERENCES product (product_id)
      LABEL Bought,
    shop_graph.supplies KEY (supplier_id, product_id)
      SOURCE KEY (supplier_id) REFERENCES supplier (supplier_id)
      DESTINATION KEY (product_id) REFERENCES product (product_id)
      LABEL Supplies
  );

-- Kiểm tra: 600 khách, 120 sản phẩm, 8 nhà cung cấp, 3.135 cạnh Bought.
SELECT
  (SELECT COUNT(*) FROM shop_graph.customer) AS khach,
  (SELECT COUNT(*) FROM shop_graph.product) AS san_pham,
  (SELECT COUNT(*) FROM shop_graph.supplier) AS nha_cung_cap,
  (SELECT COUNT(*) FROM shop_graph.bought) AS canh_bought;
