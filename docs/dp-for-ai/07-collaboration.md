# 7. Phối hợp DE × AI engineer

Đây là trang chính của khoá học. Mỗi thành phần ở [trang 3](03-system-flow.md) đều có người làm chính, người góp ý, và **một thứ được bàn giao** giữa hai bên. Thứ bàn giao đó là một contract nhỏ: viết ra, có version, hai bên cùng ký.

## Ai làm gì ở từng thành phần

| Thành phần | DE làm | AI engineer làm | Thứ bàn giao |
|---|---|---|---|
| **Nguồn** | Đánh giá nguồn, xác định owner, xin quyền truy cập | Nêu cần dữ liệu gì, để làm gì. **Không** tự kết nối vào hệ thống production | **Data request**: dữ liệu, mục đích, độ tươi, có PII không |
| **Ingest** | Xây pipeline, quản lý raw zone, thời gian lưu giữ | Nói độ tươi cần thiết. Với phi cấu trúc: định dạng, dung lượng, tần suất | **SLA độ tươi** và chính sách lưu giữ |
| **Transform có cấu trúc** | Làm chính: làm sạch, dedup, master entity ID, che PII | Góp ý grain, logic feature, yêu cầu point-in-time | **Model spec**: grain, khoá, định nghĩa cột |
| **Transform phi cấu trúc** | Đóng gói thành pipeline: orchestration, chạy theo lô, retry, chi phí, backfill khi đổi version, ghi AI lineage | Chọn model và prompt, xây eval set, đo chất lượng trích xuất, đặt ngưỡng confidence | **Extraction contract** (xem bên dưới) |
| **Metadata, lineage** | Thu thập tự động, vận hành catalog | Viết mô tả cho trường do AI sinh, đánh dấu cột do model tạo | Mô tả cột và tag trong catalog |
| **Hình dạng quan hệ** | Làm chính | Dùng, báo lỗi dữ liệu | – |
| **Hình dạng ngữ nghĩa** | Cùng chủ nghiệp vụ định nghĩa metric | Dùng metric có sẵn. **Không** tự định nghĩa lại | Định nghĩa metric (ví dụ file YAML) |
| **Hình dạng vector** | Vận hành index, refresh theo lineage, giữ ACL và tag PII trên từng chunk | Chọn embedding model, cách chunk, đánh giá chất lượng tìm kiếm | **Index spec**: model embedding, cách chunk, metadata bắt buộc, chu kỳ refresh |
| **Hình dạng đồ thị** | Xây và vận hành | Cùng DS định nghĩa ontology | Ontology: loại node, loại cạnh |
| **Contract ML** | Feature pipeline, dataset snapshot có version | Làm chính: train, đánh giá, deploy | Dataset version + danh sách feature |
| **Contract LLM / agent** | Mở data interfaces và metadata interfaces cho agent, đảm bảo phân quyền | Làm chính: agent, prompt, tool, đánh giá | Danh sách interface agent được gọi, quyền của từng interface |
| **Contract AI for DP** | Làm chính, duyệt mọi đề xuất trước khi áp dụng | Hỗ trợ chọn model, prompt | – |
| **Feedback** | Ingest log như một nguồn mới, đánh dấu cột do model tạo | Định nghĩa **schema log và trace từ đầu** | Schema log |

Chỗ hai bên làm chung nhiều nhất là **transform phi cấu trúc**. AI engineer giỏi chọn model và đo chất lượng. DE giỏi làm cho nó chạy ổn định trên hàng triệu file, có lineage, chạy lại được.

## Extraction contract

Ví dụ trích lý do đổi trả ở [trang 4, bước 2b](04-data-flow.md):

```yaml
extraction: return_reason
input:
  - raw/returns/*.jpg     # ảnh
  - raw/returns/*.wav     # ghi âm, qua speech-to-text trước
  - raw/returns/*.eml     # email
output:
  table: fact_return
  fields:
    reason_group:
      type: enum
      values: [physical_damage, defect, wrong_item, change_of_mind]
    confidence:
      type: float
      range: [0, 1]
extractor:
  models: [vision-v2, stt-v1, llm-v3]
  prompt: return-reason v3
quality:
  eval_set: eval/return_reason_v1      # do AI engineer xây
  min_confidence_for_automation: 0.7
on_version_change: backfill toàn bộ, ghi lại lineage
owner:
  model_and_prompt: AI engineer
  pipeline_and_lineage: DE
```

Khi chưa có contract này, các lỗi thường gặp là: đổi prompt mà không báo DE, enum mới xuất hiện làm vỡ dashboard, và không ai biết dòng nào được trích bằng version nào.

## Năm câu AI engineer nên hỏi trước khi dùng một bảng

1. **Grain là gì?** Mỗi dòng là một yêu cầu, một khách hàng, hay một ngày?
2. **Dữ liệu tươi tới đâu?** Cập nhật lúc nào, trễ bao lâu so với nguồn?
3. **Cột nào do model sinh ra, độ tin cậy bao nhiêu?** Có được dùng làm feature hay để tự động quyết định không?
4. **Có PII không, ai được xem?** Đưa vào embedding hay prompt có làm lộ không?
5. **Đang dùng version, snapshot nào?** Nếu bảng đổi, ai bị ảnh hưởng?

Nếu catalog trả lời được cả năm câu mà không cần hỏi người, metadata interfaces đã đủ tốt.

## Những việc AI engineer không nên tự làm

| Việc | Vì sao không | Lỗi ở [trang 2](02-problem.md) |
|---|---|---|
| Đọc thẳng database production | Không có master ID, không dedup, gây tải lên hệ thống nghiệp vụ | 1, 2 |
| Tự viết công thức metric trong prompt hoặc code | Lệch với BI và các agent khác | 3 |
| Tạo embedding một lần rồi để đó | Tài liệu đổi mà index không đổi | 4 |
| Đưa transcript hoặc tài liệu vào vector DB khi chưa che PII, chưa gắn ACL | Agent thành cửa sau để đọc dữ liệu bị hạn chế | 5 |
| Coi trường do AI trích là sự thật | Bỏ qua độ tin cậy | 6 |
| Train trên bảng không có version, dùng cột do model tạo làm feature | Không tái lập được, leakage | 7 |

## Checklist khi mở một contract AI mới

- [ ] Đã gửi data request, có owner dữ liệu.
- [ ] Biết contract dùng những hình dạng nào: quan hệ, ngữ nghĩa, vector, đồ thị.
- [ ] Mọi hình dạng dùng chung master entity ID.
- [ ] Có SLA: độ tươi, độ trễ, quyền truy cập.
- [ ] Mọi trường do AI sinh đều có extraction contract và nằm trong catalog.
- [ ] Đã thống nhất schema log và trace để feedback ingest lại được.
- [ ] Biết đổi gì ở upstream sẽ làm contract này vỡ (consumption lineage).

## Bài tập cho khoá học

Dùng ví dụ TechMart:

1. Thêm một kênh mới là **chat trên Zalo**, khách nhận diện bằng `zalo_id`. Những thành phần nào phải đổi? Ai làm? Thứ bàn giao nào phải cập nhật?
2. Team AI muốn đổi `llm-v3` sang `llm-v4`. Viết các bước từ eval tới backfill, và liệt kê contract nào ở điểm chạm 3 bị ảnh hưởng.
3. Agent CSKH cần thêm câu hỏi "khách này có đang khiếu nại ở kênh khác không?". Contract của agent cần thêm hình dạng nào, metadata nào?
