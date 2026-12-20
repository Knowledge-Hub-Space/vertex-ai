import { defineDiagram } from "@docframes/diagram/validate"

/** Các bảng nguồn của bộ lab và khoá nối giữa chúng. Nhãn trên cạnh là cột khoá. */
const n = (col: number, row: number) => ({ col, row })

export const shopData = defineDiagram({
  schemaVersion: 1,
  id: "shop-data",
  title: "Quan hệ giữa các bảng",
  description: "Đơn hàng nằm ở giữa: nối tới khách, tới từng sản phẩm trong đơn, rồi tới hàng trả, review và hành vi trên app, web.",
  layout: { mode: "grid" },
  groups: [
    { id: "sales", label: "Bán hàng" },
    { id: "catalog", label: "Danh mục và kho" },
    { id: "voice", label: "Hành vi và đánh giá" },
  ],
  nodes: [
    { id: "customers", kind: "storage", label: "customers", sublabel: "khách hàng", group: "sales", pos: n(0, 0),
      explanation: "Mỗi khách có mã, tên, email, thành phố và ngày đăng ký." },
    { id: "orders", kind: "storage", label: "orders", sublabel: "đơn hàng", group: "sales", pos: n(0, 1.3), emphasis: true,
      explanation: "Mỗi dòng là một đơn: ai mua, lúc nào, qua kênh nào, trạng thái gì, giảm bao nhiêu." },
    { id: "returns", kind: "storage", label: "returns", sublabel: "hàng trả", group: "sales", pos: n(1.5, 0),
      explanation: "Dòng hàng nào bị trả, hoàn bao nhiêu tiền, ghi lý do gì." },
    { id: "events", kind: "storage", label: "web_events", sublabel: "hành vi app, web", group: "voice", pos: n(0, 2.8),
      explanation: "Khách tìm gì, xem gì, thêm gì vào giỏ, mua gì. Chỉ có app và web, cửa hàng không có. Còn nối được với customers qua customer_id nếu khách đã đăng nhập, và với products qua product_id." },
    { id: "items", kind: "storage", label: "order_items", sublabel: "sản phẩm trong đơn", group: "sales", pos: n(1.5, 1.3), emphasis: true,
      explanation: "Mỗi dòng là một sản phẩm trong một đơn: size, số lượng, giá." },
    { id: "reviews", kind: "storage", label: "reviews", sublabel: "đánh giá", group: "voice", pos: n(1.5, 2.8),
      explanation: "Số sao và lời khách viết sau khi mua." },
    { id: "products", kind: "storage", label: "products", sublabel: "danh mục", group: "catalog", pos: n(3, 1.3),
      explanation: "Tên, nhóm hàng, nhà cung cấp, mô tả và giá." },
    { id: "inventory", kind: "storage", label: "inventory", sublabel: "tồn kho", group: "catalog", pos: n(3, 0),
      explanation: "Còn bao nhiêu cái cho mỗi sản phẩm và mỗi size." },
  ],
  edges: [
    { from: "customers", to: "orders", variant: "data", label: "customer_id" },
    { from: "orders", to: "items", variant: "data", label: "order_id" },
    { from: "items", to: "returns", variant: "data", label: "order_id, line_no" },
    { from: "products", to: "items", variant: "data", label: "product_id" },
    { from: "items", to: "reviews", variant: "data", label: "order_id, product_id" },
    { from: "products", to: "inventory", variant: "data", label: "product_id" },
    { from: "orders", to: "events", variant: "dashed", label: "order_id" },
  ],
})
