# Vertex AI trong Data Platform

Repo tìm hiểu Vertex AI trong một bức tranh tổng thể **Data Platform + AI**: dữ liệu đi từ nguồn, qua Data Platform, tới các bài toán AI như thế nào, và Vertex AI đứng ở đâu trong bức tranh đó. Phần lý thuyết là hai cuốn sổ trên web, phần thực hành là bộ lab chạy trên Google Cloud.

Đọc trên web: <https://knowledge-hub-space.github.io/vertex-ai/>

| Muốn | Dùng | Cần cài |
|---|---|---|
| Hiểu DE và AI đứng ở đâu trong một hệ thống dữ liệu | [Chương 1 · Dữ liệu cho AI](https://knowledge-hub-space.github.io/vertex-ai/vi/notebook/dp-for-ai/) | Không cần gì |
| Hiểu Vertex AI gồm những gì, nối với Data Platform ra sao | [Chương 2 · Vertex AI trong Data Platform](https://knowledge-hub-space.github.io/vertex-ai/vi/notebook/vertex/) | Không cần gì |
| Làm lab trên Google Cloud | [Tổng quan bộ lab](https://knowledge-hub-space.github.io/vertex-ai/vi/labs/tong-quan/) | Project Google Cloud có credit, `gcloud` |
| Mở site trên máy, hoặc sửa nội dung | [`make web`](#1-bắt-đầu) | Node 22+ |

## 1. Bắt đầu

Chỉ đọc thì mở <https://knowledge-hub-space.github.io/vertex-ai/>. Làm lab hoặc sửa nội dung thì tải repo về:

```bash
git clone git@github.com:Knowledge-Hub-Space/vertex-ai.git
cd vertex-ai
make web
```

Mở <http://localhost:4310/>. Lần đầu, `make web` tự cài các gói cần thiết nên mất vài phút. Dừng bằng `Ctrl+C`.

Site dựng bằng [Docframes](https://github.com/luuduccanh34/docframes). Nếu chưa có, lệnh cài tải repo đó vào thư mục `docframes` nằm cạnh repo này. `make help` liệt kê mọi lệnh.

## 2. Đọc trên web

| Chương | Trả lời câu hỏi |
|---|---|
| [1 · Dữ liệu cho AI](https://knowledge-hub-space.github.io/vertex-ai/vi/notebook/dp-for-ai/) | Vì sao hệ thống dữ liệu cần AI, hệ thống đó gồm những gì từ nguồn tới vận hành, team DE và team AI làm gì trong đó |
| [2 · Vertex AI trong Data Platform](https://knowledge-hub-space.github.io/vertex-ai/vi/notebook/vertex/) | Vì sao cần Vertex AI, năm lớp của nó, và nó nối với Data Platform thế nào qua một shop thời trang online |

Mỗi thành phần của Vertex AI có một trang riêng, mở từ sơ đồ ở Chương 2.

## 3. Làm lab

Bộ lab dựng một Data Platform cho bán lẻ thời trang đa kênh trên Google Cloud, rồi đưa AI vào từng bài toán. Làm theo thứ tự từ Lab 0.

| Lab | Bài |
|---|---|
| [0](https://knowledge-hub-space.github.io/vertex-ai/vi/labs/lab-00/) | [Setup] Chuẩn bị môi trường lab |
| [1](https://knowledge-hub-space.github.io/vertex-ai/vi/labs/lab-01/) | [Ingestion] Nạp file nguồn vào Cloud Storage và BigQuery |
| [2](https://knowledge-hub-space.github.io/vertex-ai/vi/labs/lab-02/) | [Transform] Làm sạch dữ liệu và dựng mô hình sao |
| [Câu hỏi kinh doanh](https://knowledge-hub-space.github.io/vertex-ai/vi/labs/bai-toan/) | [Business] Câu hỏi kinh doanh và thiết kế giải pháp |
| [3](https://knowledge-hub-space.github.io/vertex-ai/vi/labs/lab-03/) | [AI Processor] Gắn nhãn bình luận bằng hàm AI trong SQL |
| [4](https://knowledge-hub-space.github.io/vertex-ai/vi/labs/lab-04/) | [AI Processor] Trích thuộc tính sản phẩm bằng notebook gọi Gemini |
| [5](https://knowledge-hub-space.github.io/vertex-ai/vi/labs/lab-05/) | [AI Processor] Đọc ảnh phiếu nhập kho thành bảng |
| [6](https://knowledge-hub-space.github.io/vertex-ai/vi/labs/lab-06/) | [Serving] Đưa văn bản sản phẩm từ warehouse vào vector database |
| [7](https://knowledge-hub-space.github.io/vertex-ai/vi/labs/lab-07/) | [Serving] Khai báo graph trên bảng warehouse |
| [8](https://knowledge-hub-space.github.io/vertex-ai/vi/labs/lab-08/) | [Serving] Dựng semantic layer cho data agent |
| [8b](https://knowledge-hub-space.github.io/vertex-ai/vi/labs/lab-08b/) | [Serving] Feature store cho model ML |
| [9](https://knowledge-hub-space.github.io/vertex-ai/vi/labs/lab-09/) | [AI Consumer] Hỏi số liệu qua data agent trên BigQuery Studio và API |
| [10](https://knowledge-hub-space.github.io/vertex-ai/vi/labs/lab-10/) | [AI Consumer] Trợ lý mua sắm dùng vector, graph và bảng |
| [11](https://knowledge-hub-space.github.io/vertex-ai/vi/labs/lab-11/) | [AI Operator] Vận hành Data Platform qua lớp metadata |
| [12](https://knowledge-hub-space.github.io/vertex-ai/vi/labs/lab-12/) | [Teardown] Dọn dẹp và nhìn lại |

Lệnh, SQL, notebook và code agent của các bài nằm trong `labs/`. Mọi lệnh chạy từ thư mục `labs`, sau khi chép `env.example.sh` thành `env.sh` và điền project ID, xem [Lab 0](https://knowledge-hub-space.github.io/vertex-ai/vi/labs/lab-00/). Chi phí trừ vào credit của project. Lab 12 xoá mọi tài nguyên đã tạo.

## 4. Cấu trúc repo

| Thư mục | Nội dung |
|---|---|
| `site/` | Site Docframes: hai cuốn sổ, trang thành phần Vertex AI, trang lab |
| `labs/` | Dữ liệu, SQL, notebook, agent và script của bộ lab |
| `docs/` | Ghi chú nguồn của Chương 1 |
| `notes/` | Ghi chú làm việc |

## 5. Deploy

Khi thay đổi trong `site/` vào nhánh `main`, GitHub Actions tự dựng lại và đưa lên <https://knowledge-hub-space.github.io/vertex-ai/> ([pages.yml](.github/workflows/pages.yml)). Xem trước bản tĩnh: tắt `make web`, chạy `make site-build SITE_BASE=/vertex-ai`, kết quả ở `site/out/`.

Trước khi đẩy, chạy `make site-check`. Workflow clone Docframes từ GitHub, nên mọi thay đổi Docframes mà site cần phải có trên GitHub trước.
