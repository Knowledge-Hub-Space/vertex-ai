# vertex-ai

Repo này dùng để tìm hiểu Vertex AI trong một bức tranh tổng thể **Data Platform + AI**: dữ liệu đi từ nguồn, qua Data Platform, tới các bài toán AI như thế nào, và Vertex AI đứng ở đâu trong bức tranh đó.

Đọc trên web: <https://knowledge-hub-space.github.io/vertex-ai/>

## Bắt đầu từ đâu

Đọc bức tranh tổng quan trước khi làm lab:

- [docs/dp-for-ai](docs/dp-for-ai/README.md): khung **ba điểm chạm** (Nguồn → Data Platform → Sử dụng), **ba vai của AI** (processor, consumer, AI for DP), **bốn hình dạng dữ liệu** (quan hệ, ngữ nghĩa, vector, đồ thị) và cách DE phối hợp với AI engineer.

Tài liệu cũng là nội dung của khoá học "Data Engineering cho AI engineer". Tài liệu được tổ chức theo cấu trúc topic của [Docframes](https://github.com/luuduccanh34/docframes) để sau này dựng thành site học tương tác.

## Lộ trình

| Bước | Nội dung | Trạng thái |
|---|---|---|
| 1 | Bức tranh tổng quan DP cho AI | Đã có: `docs/dp-for-ai` |
| 2 | Lab theo từng bài toán của một shop thời trang online | Đã viết, chưa chạy trên GCP: `labs/` (dữ liệu, SQL, code agent) và mục "Lab thực hành" trên site |
| 3 | Dựng site Docframes từ tài liệu nguồn | Đã có: `site/` |

## Chạy site học

Site trong `site/` dựng bằng Docframes và đang link tới bản clone `../docframes`, nên chỉ chạy được trên máy có clone đó. Cần Node 22 trở lên và pnpm 10.

```bash
cd site && pnpm install && pnpm dev
```

Mở http://localhost:4310. Sau khi sửa nội dung, chạy `pnpm docframes check --strict` và `pnpm typecheck`.

## Chạy site trên máy

Cần Node 22 trở lên. Lần đầu chạy `make setup`, lệnh này tự clone [Docframes](https://github.com/luuduccanh34/docframes) vào thư mục cạnh repo.

```bash
make setup
make web
```

Site mở ở <http://localhost:4310/>. `make help` liệt kê các lệnh khác.

## Deploy

Khi thay đổi trong `site/` vào nhánh `main`, GitHub Actions tự dựng lại và đưa lên <https://knowledge-hub-space.github.io/vertex-ai/> ([pages.yml](.github/workflows/pages.yml)). Muốn xem trước bản tĩnh: tắt `make web`, chạy `make site-build SITE_BASE=/vertex-ai`, kết quả ở `site/out/`.

Lần đầu cần bật một lần trên GitHub: Settings, Pages, Source chọn GitHub Actions.
