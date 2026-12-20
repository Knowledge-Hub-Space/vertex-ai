# 4. Dữ liệu đi qua từng bước

Trang này theo **10 yêu cầu đổi trả của TechMart** đi qua từng thành phần. Mọi con số đều là minh hoạ. Hãy để ý ở mỗi bước: dòng nào bị gộp, cột nào được thêm, ai tạo ra cột đó.

## Bước 0 · Điểm chạm 1: nguồn

Yêu cầu đổi trả đến từ 4 kênh, mỗi kênh nhận diện khách theo một kiểu:

| request_id | kênh | khách (theo nguồn) | order_id | sản phẩm | đính kèm |
|---|---|---|---|---|---|
| RT-01 | web | `an@x.vn` | ORD-101 | TV 55" | ảnh |
| RT-02 | hotline | `0901-xxx-111` | ORD-102 | Tủ lạnh | ghi âm |
| RT-03 | cửa hàng | `KH-889` | ORD-103 | Laptop | ảnh |
| RT-04 | web | `binh@x.vn` | ORD-104 | Máy giặt | email |
| RT-05 | hotline | `0901-xxx-111` | ORD-105 | TV 43" | ghi âm |
| RT-06 | web | `an@x.vn` | ORD-106 | Loa | ảnh |
| RT-07 | cửa hàng | `KH-889` | ORD-103 | Laptop | ảnh |
| RT-08 | app | `KH-120` | ORD-108 | Điện thoại | ảnh |
| RT-09 | hotline | `0902-xxx-222` | ORD-109 | Máy lạnh | ghi âm |
| RT-10 | app | `KH-120` | ORD-110 | Điện thoại | email |

Ngoài ra có: bảng đơn hàng (ngày mua, địa chỉ giao), file PDF **chính sách đổi trả**, và các file ảnh, ghi âm, email đính kèm.

## Bước 1 · Ingest → raw zone

10 dòng vào raw zone **nguyên vẹn**, chỉ thêm metadata lúc ingest. Ảnh, ghi âm, email, PDF được lưu dạng object, có đường dẫn trỏ từ bảng.

| request_id | … | source_system | ingested_at | attachment_uri |
|---|---|---|---|---|
| RT-01 | … | web_db | 2026-12-01 08:00 | `raw/returns/RT-01.jpg` |
| RT-02 | … | callcenter | 2026-12-01 08:00 | `raw/returns/RT-02.wav` |
| … | … | … | … | … |

Ingest **không** gộp `RT-03` với `RT-07`, **không** che số điện thoại. Raw zone phải giữ đúng như nguồn để có thể xử lý lại khi cần.

## Bước 2a · Transform có cấu trúc

Hai việc chính: **gán master entity ID** và **dedup**.

Bảng ánh xạ khách hàng (entity resolution):

| khách (theo nguồn) | customer_id |
|---|---|
| `an@x.vn` | C-01 |
| `0901-xxx-111` | C-01 |
| `KH-889` | C-02 |
| `binh@x.vn` | C-03 |
| `KH-120` | C-04 |
| `0902-xxx-222` | C-05 |

`an@x.vn` và `0901-xxx-111` là **cùng một người** (C-01). `RT-07` trùng `RT-03` (cùng khách, cùng đơn, cùng sản phẩm) nên bị gộp vào `RT-03`. Còn **9 dòng**.

Từ bảng đơn hàng, transform cũng phát hiện C-01 và C-04 có **cùng địa chỉ giao hàng** `ADDR-7`.

## Bước 2b · Transform phi cấu trúc (AI processor)

AI đọc ảnh, ghi âm, email và trích ra lý do đổi trả. Mỗi trường do AI sinh đều kèm **độ tin cậy** và **version của extractor**.

| request_id | nguồn đính kèm | AI trích ra | reason_group | confidence | extractor |
|---|---|---|---|---|---|
| RT-01 | ảnh | Vỡ màn hình do va đập | physical_damage | 0.91 | vision-v2 |
| RT-02 | ghi âm | Tủ không lạnh | defect | 0.88 | stt-v1 + llm-v3 |
| RT-03 | ảnh | Bàn phím liệt phím | defect | 0.74 | vision-v2 |
| RT-04 | email | Giao sai mẫu | wrong_item | 0.95 | llm-v3 |
| RT-05 | ghi âm | Khách đổi ý | change_of_mind | **0.62** | stt-v1 + llm-v3 |
| RT-06 | ảnh | Rách màng loa do va đập | physical_damage | 0.85 | vision-v2 |
| RT-08 | ảnh | Nứt kính do rơi | physical_damage | 0.90 | vision-v2 |
| RT-09 | ghi âm | Máy kêu to | defect | 0.81 | stt-v1 + llm-v3 |
| RT-10 | email | Pin chai | defect | **0.58** | llm-v3 |

Hai dòng `RT-05`, `RT-10` có độ tin cậy dưới ngưỡng 0.7 do team tự đặt. Chúng **không bị xoá**: chúng được giữ lại và đánh dấu trong metadata.

Cùng bước này, file PDF chính sách được **chia chunk** và **tạo embedding**. Transcript ghi âm được **che số điện thoại** trước khi tạo embedding.

## Bước 3 · Ba đầu ra của Transform

**Data model**: bảng `fact_return`, 9 dòng, ghép kết quả của 2a và 2b:

| request_id | customer_id | order_id | sản phẩm | reason_group | confidence |
|---|---|---|---|---|---|
| RT-01 | C-01 | ORD-101 | TV 55" | physical_damage | 0.91 |
| RT-02 | C-01 | ORD-102 | Tủ lạnh | defect | 0.88 |
| RT-03 | C-02 | ORD-103 | Laptop | defect | 0.74 |
| RT-04 | C-03 | ORD-104 | Máy giặt | wrong_item | 0.95 |
| RT-05 | C-01 | ORD-105 | TV 43" | change_of_mind | 0.62 |
| RT-06 | C-01 | ORD-106 | Loa | physical_damage | 0.85 |
| RT-08 | C-04 | ORD-108 | Điện thoại | physical_damage | 0.90 |
| RT-09 | C-05 | ORD-109 | Máy lạnh | defect | 0.81 |
| RT-10 | C-04 | ORD-110 | Điện thoại | defect | 0.58 |

**Metadata** (một phần):

| cột | mô tả | do ai sinh | ghi chú |
|---|---|---|---|
| `customer_id` | Master entity ID của khách | Transform có cấu trúc | Khoá chung cho mọi hình dạng |
| `reason_group` | Nhóm lý do đổi trả | **AI** (vision-v2, llm-v3) | Không dùng để quyết định tự động khi `confidence` < 0.7 |
| `confidence` | Độ tin cậy của extractor | **AI** | – |
| `phone` (trong raw) | Số điện thoại | Nguồn | **PII**, đã che trước khi tạo embedding |

**Lineage** (một phần): `fact_return.reason_group` ← `raw/returns/RT-02.wav` → `stt-v1` → `llm-v3 (prompt return-reason v3)`.

## Bước 4 · Serving: bốn hình dạng + metadata

**Quan hệ**: chính bảng `fact_return` ở trên, đọc được bằng SQL.

**Ngữ nghĩa**: metric định nghĩa một lần, ví dụ dạng YAML:

```yaml
metrics:
  - name: return_count
    description: Số yêu cầu đổi trả sau dedup
    type: simple
    type_params:
      measure: returns          # đếm request_id trong fact_return
```

Truy vấn `return_count` theo `reason_group` cho: physical_damage **3**, defect **4**, wrong_item **1**, change_of_mind **1**. Tổng **9**.

**Vector**: chunk tài liệu, kèm metadata để lọc và phân quyền:

| chunk_id | nội dung (rút gọn) | nguồn | customer_id | acl |
|---|---|---|---|---|
| P-1 | Lỗi do nhà sản xuất trong 30 ngày được đổi mới | policy_v5.pdf | – | mọi nhân viên |
| P-2 | Hư hỏng do va đập, rơi vỡ không áp dụng đổi miễn phí | policy_v5.pdf | – | mọi nhân viên |
| T-02 | Transcript RT-02, đã che số điện thoại | RT-02.wav | C-01 | CSKH |

**Đồ thị**: node khách hàng, địa chỉ, yêu cầu đổi trả.

```text
(C-01)-[:GIAO_TOI]->(ADDR-7)<-[:GIAO_TOI]-(C-04)
(C-01)-[:YEU_CAU]->(RT-01, RT-02, RT-05, RT-06)
(C-04)-[:YEU_CAU]->(RT-08, RT-10)
```

**Metadata interfaces**: catalog có mô tả của mọi bảng, metric, chunk và node ở trên, cùng tag PII, độ tin cậy và lineage.

## Bước 5 · Điểm chạm 3: các contract dùng chung một nền

**BI**, dùng hình dạng ngữ nghĩa: dashboard "đổi trả theo nhóm lý do" hiện 3 / 4 / 1 / 1. Agent hay ai khác hỏi cũng ra đúng con số này, vì cùng một định nghĩa metric.

**DS / mining**, dùng đồ thị: phát hiện C-01 và C-04 dùng chung `ADDR-7`, cộng lại **6** yêu cầu đổi trả, trong đó **3** là va đập. Đây là pattern nghi lạm dụng đổi trả.

**ML**, dùng hình dạng quan hệ có trục thời gian. Pattern từ mining trở thành feature:

| customer_id | return_count_90d | physical_damage_count | shared_address_flag |
|---|---|---|---|
| C-01 | 4 | 2 | 1 |
| C-02 | 1 | 0 | 0 |
| C-03 | 1 | 0 | 0 |
| C-04 | 2 | 1 | 1 |
| C-05 | 1 | 0 | 0 |

Tổng `return_count_90d` = 9, tổng `physical_damage_count` = 3: khớp với `fact_return`. Model dự đoán rủi ro lạm dụng cho C-01 và C-04 điểm cao.

**LLM / agent**, dùng cả bốn hình dạng + metadata. Nhân viên CSKH hỏi: *"RT-10 xử lý thế nào?"*

| Agent lấy gì | Từ hình dạng | Kết quả |
|---|---|---|
| Đơn ORD-110, mua 12 ngày trước | Quan hệ | Còn trong hạn 30 ngày |
| Điều khoản lỗi nhà sản xuất | Vector (chunk P-1) | Lỗi pin thuộc diện được đổi |
| Khách C-04 đã đổi trả bao nhiêu lần | Ngữ nghĩa | 2 lần |
| Rủi ro lạm dụng | Feature (quan hệ) | Cao, do chung địa chỉ với C-01 |
| `reason_group` của RT-10 đáng tin không | **Metadata** | Do AI sinh, confidence 0.58 < 0.7 |

Câu trả lời của agent: *"Nếu đúng là lỗi pin thì đơn còn trong hạn đổi. Tuy nhiên lý do 'pin chai' do AI trích từ email với độ tin cậy thấp, và khách thuộc nhóm rủi ro cao. Đề nghị kiểm tra máy tại cửa hàng trước khi duyệt."*

Nếu thiếu metadata, agent sẽ coi "pin chai" là sự thật và tự duyệt hoặc tự từ chối. Đây là lỗi số 6 ở [trang 2](02-problem.md).

**AI for DP**, dùng metadata: thấy 2/9 dòng có confidence dưới ngưỡng, cả hai đều từ `llm-v3`. Nó đề xuất:
- Một quy tắc DQ: cảnh báo khi tỷ lệ dòng dưới ngưỡng vượt 15%.
- Mô tả cho cột `reason_group`.

DE duyệt rồi đưa vào Transform. Kết quả **quay vào DP**, không ra ngoài.

## Bước 6 · Feedback về nguồn

Nhân viên kiểm tra máy của RT-10: pin không lỗi, máy bị vào nước. Quyết định cuối cùng và trace của agent được ghi lại:

| request_id | agent_suggestion | final_decision | reason_verified |
|---|---|---|---|
| RT-10 | cần kiểm tra | từ chối | water_damage |

Bảng này được ingest như **một nguồn mới**. Nó trở thành nhãn đúng để đánh giá `llm-v3` và để train lại model rủi ro. Cột `agent_suggestion` được đánh dấu là **do model sinh** trong metadata, để không bị dùng làm feature cho chính model đó.

Trang sau kể lại toàn bộ hành trình này không dùng thuật ngữ: [kể lại bằng chuyện đời thường](05-example.md).
