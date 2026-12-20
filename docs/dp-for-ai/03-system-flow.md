# 3. Các thành phần và mối liên hệ

Trang này trả lời: mỗi thành phần **nhận gì, làm gì, trả ra gì, và không làm gì**. Chưa đi vào công cụ.

## Toàn cảnh

```mermaid
flowchart TB
  SRC["Điểm chạm 1 · Nguồn raw<br/>có cấu trúc + phi cấu trúc"] --> ING

  subgraph DP["Điểm chạm 2 · Data Platform"]
    ING["Ingest → raw zone"] --> TR
    subgraph TR["Transform"]
      TS["Có cấu trúc · SQL / dbt"]
      TU["Phi cấu trúc · AI processor"]
    end
    TR --> SV
    subgraph SV["Serving"]
      subgraph DI["Data interfaces"]
        R[Quan hệ]
        SE[Ngữ nghĩa]
        V[Vector]
        G[Đồ thị]
      end
      MI["Metadata interfaces"]
    end
  end

  SV --> C
  subgraph C["Điểm chạm 3 · Contracts"]
    BI[BI]
    DS[DS / mining]
    ML[ML]
    AG[LLM / agent]
    OP[AI for DP]
  end
  OP -. "code, quy tắc DQ, mô tả" .-> TR
  C -. "feedback: log, prediction, trace" .-> SRC
```

## Thành phần, input, output

| Thành phần | Input | Làm gì | Output | Không làm gì |
|---|---|---|---|---|
| **Nguồn** | – | Hệ thống nghiệp vụ tạo ra dữ liệu | Raw có cấu trúc (bảng, CDC log) và phi cấu trúc (ảnh, audio, tài liệu) | Không được dùng làm chỗ đọc cho AI ở production |
| **Ingest** | Raw từ nguồn | Đưa về bằng batch, CDC hoặc stream | **Raw zone** trên lake (bất biến) + metadata lúc ingest (nguồn, thời điểm, schema) | Không sửa, không lọc nội dung dữ liệu |
| **Transform có cấu trúc** | Raw có cấu trúc | Làm sạch, chuẩn hoá, dedup, ghép bảng, gán master entity ID, che PII | Data model + metadata + lineage | Không định nghĩa metric nghiệp vụ riêng lẻ cho từng báo cáo |
| **Transform phi cấu trúc** (AI processor) | Raw phi cấu trúc | OCR, speech-to-text, LLM trích xuất trường, phân loại ảnh, chunk, embedding | Data model + metadata + lineage, **kèm AI lineage**: model nào, prompt nào, version nào, độ tin cậy | Không ra quyết định nghiệp vụ. Chỉ trích xuất và gắn nhãn |
| **Data interfaces** | Data model + metadata | Mở dữ liệu theo từng hình dạng | Quan hệ, ngữ nghĩa, vector, đồ thị | Không tạo dữ liệu mới. Chỉ là cách nhìn khác nhau của cùng data model |
| **Metadata interfaces** | Metadata + lineage | Mở catalog, định nghĩa, mô tả, lineage cho từng hình dạng | Catalog, schema dictionary, sơ đồ lineage, tag PII, chỉ số chất lượng | Không chứa dữ liệu nghiệp vụ |
| **Contracts** | Data interfaces + metadata interfaces | Ghép hình dạng + metadata theo một SLA | Dashboard, insight, model, prediction, câu trả lời, hành động | Không đọc thẳng nguồn, không tự transform lại dữ liệu đã có |

Ba ý chính rút ra từ bảng:

1. **Transform có hai nhánh nhưng ra chung ba đầu ra.** Dù xử lý bằng SQL hay bằng AI, kết quả đều đổ về cùng một data model, cùng metadata, cùng lineage. Dữ liệu phi cấu trúc không thành hệ thống riêng.
2. **Metadata và lineage ngang hàng với data model.** Chúng có lớp serving riêng, không phải sản phẩm phụ.
3. **Contract mỏng, platform dày.** Phần lớn công sức nằm ở Transform và Serving. Contract chủ yếu là ghép các thứ đã có.

## Bốn hình dạng dữ liệu

Cùng một data model có thể được nhìn dưới bốn hình dạng:

| Hình dạng | Nhìn dữ liệu như thế nào | Dạng hiện thực thường gặp | Câu hỏi phù hợp |
|---|---|---|---|
| **Quan hệ** | Bảng có quan hệ, có khoá, phản ánh nghiệp vụ | Bảng modeling theo một DW design pattern (dimensional fact/dim, Data Vault, wide table…) | "Đơn `ORD-110` mua ngày nào, giá bao nhiêu?" |
| **Ngữ nghĩa** | Dữ liệu được tổ chức theo **ý nghĩa nghiệp vụ** | Bảng thiết kế theo nghĩa, dataset mô tả ngữ nghĩa, file YAML định nghĩa model và metric (ví dụ MetricFlow của dbt) | "Tỷ lệ đổi trả tháng này là bao nhiêu?" |
| **Vector** | Dữ liệu thành điểm trong không gian, gần nhau nghĩa là giống nhau | Embedding trong vector database hoặc vector index | "Đoạn chính sách nào nói về đổi trả điện thoại lỗi pin?" |
| **Đồ thị** | Dữ liệu thành node và cạnh | Graph database | "Những khách nào dùng chung địa chỉ, chung số điện thoại?" |

### Các hình dạng sinh ra nhau, không độc lập

- **Quan hệ là hình dạng gốc.**
- **Ngữ nghĩa được định nghĩa trên quan hệ.** Metric trỏ vào bảng.
- **Vector và đồ thị được sinh từ quan hệ, cộng với kết quả AI trích xuất.**

Hệ quả: các hình dạng phải **dùng chung master entity ID**. Nếu không, contract không ghép được chúng. Ví dụ agent tìm được đoạn ghi âm nhưng không biết đó là khách nào. Khi bảng quan hệ đổi, vector và đồ thị phải được cập nhật theo lineage.

### Feature và dataset nằm ở đâu?

Không cần hình dạng thứ năm. Chúng là **thuộc tính** đặt lên hình dạng có sẵn, được khai báo trong metadata:

- **Feature** = hình dạng quan hệ + trục thời gian (point-in-time) + yêu cầu truy cập độ trễ thấp.
- **Dataset để train** = một snapshot có version của một hay nhiều hình dạng.

## Metadata riêng cho từng hình dạng

| Hình dạng | Metadata đặc thù |
|---|---|
| Quan hệ | Schema, khoá chính/khoá ngoại, grain, owner, độ tươi |
| Ngữ nghĩa | Định nghĩa metric, dimension, công thức, quy tắc nghiệp vụ |
| Vector | Model embedding và version, cách chunk, tài liệu gốc, quyền truy cập (ACL) |
| Đồ thị | Ontology (các loại node và cạnh), quy tắc entity resolution |
| **Chung cho tất cả** | Lineage, version/snapshot, phân loại PII, chỉ số chất lượng, trường nào do AI sinh và độ tin cậy |

## Contract ở điểm chạm 3

> **Contract = các hình dạng dùng + metadata dùng + SLA (độ tươi, độ trễ, quyền truy cập) → kết quả**

| Contract | Quan hệ | Ngữ nghĩa | Vector | Đồ thị | Metadata dùng nhiều nhất | Kết quả đi về |
|---|---|---|---|---|---|---|
| BI | ✓ | ✓ | | | Định nghĩa metric | Ra ngoài: dashboard |
| DS / mining | ✓ | ✓ | | ✓ | Schema, lineage | Ra ngoài: insight. Pattern tốt quay lại thành feature |
| ML (train, predict) | ✓ feature | | | | Version, snapshot, point-in-time | Ra ngoài: model, prediction |
| LLM / agent | ✓ | ✓ | ✓ | ✓ | Catalog, schema dictionary, ACL, độ tin cậy | Ra ngoài: câu trả lời, hành động |
| AI for DP | ✓ | | | | **Toàn bộ**: lineage, DQ, log pipeline | **Quay vào DP**: code, quy tắc DQ, mô tả |

Đọc theo cột: hình dạng nào phục vụ nhiều contract nhất thì nên xây trước. Đọc theo hàng: contract nào cần nhiều hình dạng thì đòi DP trưởng thành hơn. LLM/agent dùng nhiều hình dạng nhất. AI for DP dựa vào metadata nhiều nhất. Vì vậy **metadata interfaces quyết định chất lượng của cả hai contract AI**.

## Hai vòng lặp

1. **Vòng trong DP.** AI for DP đọc metadata và lineage, đề xuất code, quy tắc DQ, mô tả cột. Sau khi người duyệt, những thứ này đi vào Transform.
2. **Vòng ngoài.** Log prediction, trace của agent, phản hồi người dùng được ingest lại như **một nguồn mới**. Cột do model sinh ra phải được đánh dấu trong metadata để không vô tình thành feature cho chính model đó (leakage).

## Ba loại lineage

| Loại | Theo dõi ở đâu | Trả lời câu hỏi |
|---|---|---|
| Data lineage | Ingest → Transform → Serving | Bảng hoặc cột này từ đâu ra? |
| AI lineage | Transform phi cấu trúc, dataset → model | Model hoặc prompt nào sinh trường này? Model train trên dataset version nào? |
| Consumption lineage | Serving → Contract | Ai đang dùng? Nếu đổi thì ai bị ảnh hưởng? |

Trang sau theo 10 yêu cầu đổi trả đi qua từng thành phần: [dữ liệu đi qua từng bước](04-data-flow.md).
