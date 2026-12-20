-- Lab 7: hỏi graph. Chạy từng câu trong BigQuery Studio.

-- Câu 1. Khách mua áo phao P097 còn mua gì? (2 bước: sản phẩm ← khách → sản phẩm khác)
GRAPH shop_graph.commerce
MATCH (p:Product {product_id: 'P097'})<-[:Bought]-(c:Customer)-[:Bought]->(other:Product)
WHERE other.product_id != p.product_id
RETURN other.product_id, other.product_name, other.category, COUNT(*) AS so_khach
GROUP BY other.product_id, other.product_name, other.category
ORDER BY so_khach DESC, other.product_id
LIMIT 5;

-- Câu 1, viết bằng SQL để so sánh: phải tự JOIN bảng cạnh với chính nó.
SELECT o.product_id, p.product_name, p.category, COUNT(*) AS so_khach
FROM shop_graph.bought AS x
JOIN shop_graph.bought AS o ON o.customer_id = x.customer_id AND o.product_id != x.product_id
JOIN shop_graph.product AS p ON p.product_id = o.product_id
WHERE x.product_id = 'P097'
GROUP BY 1, 2, 3
ORDER BY so_khach DESC, o.product_id
LIMIT 5;

-- Câu 2. Khách từng trả hàng của NCC04 đang mua của nhà cung cấp nào khác? (4 bước)
GRAPH shop_graph.commerce
MATCH (s:Supplier {supplier_id: 'NCC04'})-[:Supplies]->(:Product)<-[:Bought {da_tra: true}]-(c:Customer)
      -[:Bought]->(:Product)<-[:Supplies]-(s2:Supplier)
WHERE s2.supplier_id != s.supplier_id
RETURN s2.supplier_id, COUNT(DISTINCT c.customer_id) AS so_khach
GROUP BY s2.supplier_id
ORDER BY so_khach DESC, s2.supplier_id;

-- Câu 3. Vẽ đường đi của câu 1 cho 10 khách. Kết quả trả về dạng JSON để BigQuery Studio vẽ graph.
GRAPH shop_graph.commerce
MATCH path = (p:Product {product_id: 'P097'})<-[:Bought]-(:Customer)-[:Bought]->(:Product)
RETURN TO_JSON(path) AS path
LIMIT 10;
