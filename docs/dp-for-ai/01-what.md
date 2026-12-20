# 1. Khung "Data Platform cho AI" là gì?

## Nhìn nhanh

| | |
|---|---|
| **Là gì** | Một cách nhìn thống nhất về đường đi của dữ liệu trong doanh nghiệp, từ nguồn tới các bài toán AI, và vị trí của AI trên đường đi đó. |
| **Giúp gì** | Biết dữ liệu mình dùng đến từ đâu, đã qua những gì, ai chịu trách nhiệm, và phải xin hay phải thoả thuận gì với DE. |
| **Nằm ở đâu** | Phủ lên toàn bộ hệ thống dữ liệu: từ hệ thống nguồn, qua Data Platform, tới mọi nơi dùng dữ liệu (BI, ML, LLM, agent). |
| **Không phải** | Không phải một sản phẩm hay một công cụ. Không chọn công nghệ thay bạn. Không mô tả cách train model. |

## Ba điểm chạm

Mọi dữ liệu trong doanh nghiệp đi qua ba điểm chạm, theo một chiều:

```mermaid
flowchart LR
  S["Điểm chạm 1<br/>Nguồn raw"] --> DP
  subgraph DP["Điểm chạm 2 · Data Platform"]
    I[Ingest] --> T[Transform]
    T --> SV[Serving]
  end
  DP --> U["Điểm chạm 3<br/>Sử dụng (contracts)"]
  U -. "feedback: log, prediction, trace" .-> S
```

| Điểm chạm | Gồm những gì | Câu hỏi chính |
|---|---|---|
| **1 · Nguồn** | Database nghiệp vụ, file, API, IoT, ảnh, audio, video, tài liệu | Dữ liệu gốc nằm ở đâu, ai sở hữu, được phép dùng không? |
| **2 · Data Platform** | Ingest → Transform → Serving | Dữ liệu được đưa về, làm sạch, tổ chức và mở ra cho người dùng thế nào? |
| **3 · Sử dụng** | BI, DS/mining, ML, LLM/agent, AI for DP | Mỗi bài toán cần dữ liệu ở hình dạng nào, tươi tới đâu, cam kết gì? |

Kết quả ở điểm chạm 3 (log dự đoán, trace của agent, phản hồi người dùng) quay lại thành **nguồn mới** ở điểm chạm 1. Đó là vòng feedback.

## Ba vai của AI

AI không chỉ đứng ở cuối đường. Nó xuất hiện ở ba vai, mỗi vai gắn với một điểm chạm:

| Vai | Đứng ở đâu | Làm gì | Ví dụ |
|---|---|---|---|
| **Processor** | Bên trong điểm chạm 2, ở Transform | Biến dữ liệu phi cấu trúc thành có cấu trúc | OCR hoá đơn, speech-to-text cuộc gọi, LLM trích lý do đổi trả từ email, phân loại ảnh, tạo embedding |
| **Consumer** | Điểm chạm 3 | Dùng dữ liệu đã serving để tạo ra kết quả | Train model, predict, RAG, agent trả lời khách |
| **AI for DP** | Điểm chạm 3, nhưng kết quả quay vào điểm chạm 2 | Dùng AI để vận hành chính DP | Sinh SQL, viết mô tả cột, đề xuất quy tắc data quality, tìm nguyên nhân pipeline lỗi |

AI engineer thường chỉ nghĩ tới vai consumer. Trong thực tế, vai processor là nơi AI engineer và DE **phải làm chung nhiều nhất** (xem [trang 7](07-collaboration.md)).

## Bên trong Data Platform

Điểm chạm 2 có ba thành phần. Serving chia làm hai lớp song song:

```mermaid
flowchart TB
  I["Ingest<br/>→ raw zone trên lake"] --> T
  subgraph T["Transform"]
    T1["Có cấu trúc<br/>SQL / dbt"]
    T2["Phi cấu trúc<br/>AI processor"]
  end
  T --> SV
  subgraph SV["Serving"]
    subgraph DI["Data interfaces · hình dạng dữ liệu"]
      R[Quan hệ] --- SE[Ngữ nghĩa] --- V[Vector] --- G[Đồ thị]
    end
    MI["Metadata interfaces<br/>catalog, định nghĩa, mô tả, lineage"]
  end
```

- **Data interfaces** trả lời: dữ liệu được nhìn dưới **hình dạng** nào?
- **Metadata interfaces** trả lời: mỗi hình dạng đó **có nghĩa là gì**, từ đâu ra, ai được xem?

Mỗi bài toán ở điểm chạm 3 là một **contract**: ghép một hoặc nhiều hình dạng với metadata để ra kết quả cuối cùng.

## Hai điều hay nhầm

> **"Có Vector DB là có nền tảng dữ liệu cho AI."** Không. Vector chỉ là một trong bốn hình dạng. Agent trả lời đúng còn cần bảng quan hệ, định nghĩa metric, và metadata để biết dữ liệu nào đáng tin.

> **"Data Platform chỉ phục vụ BI, AI thì tự lấy dữ liệu."** Không. BI chỉ là một contract. ML, LLM, agent cũng là contract trên cùng một DP, dùng chung data model và metadata.

Trang sau: [vì sao cần khung này](02-problem.md).
