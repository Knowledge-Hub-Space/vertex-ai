# Vertex AI: bóc tách thành phần, giới hạn, và cách nối với Data Platform

Ghi chú nghiên cứu ngày 2026-12-13. Nguồn là tài liệu gốc trên `cloud.google.com` / `docs.cloud.google.com`, cộng tài liệu ADK trên `google.github.io` (link ở từng mục và cuối file).

## 0. Điều cần biết trước: Vertex AI đã đổi tên

Google đã đổi **Vertex AI** thành **Gemini Enterprise Agent Platform**, gọi tắt **Agent Platform**. Tài liệu Vertex AI cũ không còn được cập nhật. Bảng đổi tên chính thức: [Name changes from previous versions](https://docs.cloud.google.com/gemini-enterprise-agent-platform/vertex-ai-name-changes). Trang này không ghi ngày đổi tên, và không nói gì về việc API hay SDK có đổi theo hay không.

Những tên đổi quan trọng (bên trái là tên cũ, bên phải là tên mới):

| Vertex AI (cũ) | Agent Platform (mới) |
|---|---|
| Vertex AI Studio | Agent Studio |
| Vertex AI Agent Engine | Agent Runtime |
| Vertex AI Search | Agent Search |
| Vertex AI Vector Search 2.0 | Agent Retrieval |
| Vertex AI Training | Managed Training |
| Vertex AI Online/Batch Inference, Endpoints | Online Inference, Batch Inference, Endpoints |
| Gen AI evaluation service | Evals |
| Model Garden, Pipelines, Feature Store, Model Registry, Model Monitoring, Experiments, Workbench, Colab Enterprise, AutoML, Data Labeling, RAG Engine | giữ tên, thêm hậu tố "on Gemini Enterprise Agent Platform" |

Tài liệu này dùng tên mới, kèm tên cũ khi cần. Trong lúc nói chuyện vẫn gọi chung là "Vertex".

## Bước 1. Thông tin thu thập được

Mỗi dòng là một sự kiện lấy từ tài liệu Google, kèm nguồn.

| # | Sự kiện | Nguồn |
|---|---|---|
| F1 | Agent Platform là nền tảng hợp nhất để build, deploy, govern, optimize agent và giải pháp dựa trên model. Truy cập hơn 200 foundation model. | [Platform overview](https://docs.cloud.google.com/gemini-enterprise-agent-platform/overview), [blog giới thiệu](https://cloud.google.com/blog/products/ai-machine-learning/introducing-gemini-enterprise-agent-platform) |
| F2 | Model Garden: tìm, thử, tuỳ chỉnh, deploy model của Google, đối tác và mã nguồn mở. | [Model Garden overview](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/model-garden/explore-models) |
| F3 | Model as a Service (MaaS): gọi Gemini, Claude, Llama, DeepSeek… qua API, không phải tự deploy. | [Name changes](https://docs.cloud.google.com/gemini-enterprise-agent-platform/vertex-ai-name-changes) |
| F4 | Agent Builder gồm Agent Garden (agent và tool mẫu), Agent Designer (low-code, preview), deploy lên Agent Engine; ADK là framework chính để viết agent. | [Agent Builder overview](https://cloud.google.com/vertex-ai/generative-ai/docs/agent-builder/overview) |
| F5 | Agent Runtime (tên cũ Agent Engine): runtime được quản lý, có Sessions, Memory Bank. Agent chạy liên tục được tới 7 ngày. | [Platform overview](https://docs.cloud.google.com/gemini-enterprise-agent-platform/overview) |
| F6 | Từ 28/01/2026, Sessions, Memory Bank, Code Execution bắt đầu tính phí. Từ 18/06/2026, OpenTelemetry tracing được bật mặc định cho agent ADK mới deploy. | [Release notes](https://docs.cloud.google.com/vertex-ai/docs/release-notes) |
| F7 | Phần quản trị agent: Agent Registry (danh mục agent, tool, MCP server), Agent Identity, Agent Gateway (áp policy khi agent gọi tool); Agent Observability (trace, dashboard); online evaluation monitor. | [Platform overview](https://docs.cloud.google.com/gemini-enterprise-agent-platform/overview) |
| F8 | Agent build trên nền tảng có thể đăng ký vào ứng dụng Gemini Enterprise để nhân viên dùng. Đăng ký agent ADK chạy trên Agent Engine GA ngày 20/04/2026. | [The new Gemini Enterprise](https://cloud.google.com/blog/products/ai-machine-learning/the-new-gemini-enterprise-one-platform-for-agent-development) |
| F9 | Feature Store (bản mới): dữ liệu feature nằm ở BigQuery, đóng vai offline store. Online store chứa các feature view, phục vụ giá trị mới nhất. Có monitoring bất thường của feature. | [About Feature Store](https://docs.cloud.google.com/vertex-ai/docs/featurestore/latest/overview) |
| F10 | Online serving "Optimized" bị deprecate: chỉ vá lỗi nghiêm trọng từ 17/05/2026, tắt hẳn ngày 17/02/2027. Google khuyên chuyển sang Bigtable online serving. Đồng bộ liên tục (gần realtime) từ BigQuery chỉ có với Bigtable. Bigtable online serving không quản lý embedding. | [Online serving types](https://docs.cloud.google.com/vertex-ai/docs/featurestore/latest/online-serving-types) |
| F11 | Với Bigtable, dòng bị xoá ở bảng BigQuery nguồn vẫn còn trong feature view sau khi sync; muốn xoá phải xoá cả feature view. Feature view trỏ thẳng vào bảng thì không có lịch sử, mỗi dòng phải có entity ID duy nhất. | [Online serving types](https://docs.cloud.google.com/vertex-ai/docs/featurestore/latest/online-serving-types), [Create feature view](https://cloud.google.com/vertex-ai/docs/featurestore/latest/create-featureview) |
| F12 | Vector Search: chọn kiểu cập nhật index lúc tạo (batch hoặc streaming). Batch cập nhật bằng file vector ở Cloud Storage (content delta URI). Streaming upsert truy vấn được sau vài giây. Index batch không chuyển được sang streaming. | [Manage indexes](https://docs.cloud.google.com/vertex-ai/docs/vector-search/create-manage-index), [Update and rebuild](https://docs.cloud.google.com/vertex-ai/docs/vector-search/update-rebuild-index) |
| F13 | RAG Engine: import file từ Cloud Storage (file lẻ hoặc cả thư mục), Google Drive, và các connector Slack, Jira, SharePoint. File không đổi thì không index lại. Vector DB mặc định là RagManagedDb; có thể dùng Vector Search hoặc Feature Store (BigQuery). Log kết quả import ghi ra Cloud Storage hoặc BigQuery. | [RAG data ingestion](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/rag-engine/use-data-ingestion), [Vector DB choices](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/rag-engine/vector-db-choices), [RAG + Feature Store](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/rag-engine/use-feature-store-with-rag) |
| F14 | Agent Search (tên cũ Vertex AI Search): data store lấy từ website (phải xác minh domain), BigQuery, Cloud Storage, Google Drive, API. Import từ BigQuery chạy một lần hoặc định kỳ 1, 3, 5 ngày. Tài liệu phi cấu trúc qua BigQuery thì bảng chỉ giữ metadata và URI trỏ sang Cloud Storage. | [Create data store](https://docs.cloud.google.com/generative-ai-app-builder/docs/create-data-store-es), [Prepare data](https://docs.cloud.google.com/generative-ai-app-builder/docs/prepare-data) |
| F15 | Batch inference: input từ BigQuery hoặc Cloud Storage; output ra bảng BigQuery hoặc file JSONL ở Cloud Storage. Với Gemini, dataset BigQuery output phải cùng region với job. Với model custom, input BigQuery thì output cũng phải là BigQuery, và không dùng được CMEK. | [Batch inference cho Gemini](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/model-reference/batch-prediction-api), [Batch inference cho model custom](https://docs.cloud.google.com/vertex-ai/docs/predictions/get-batch-predictions) |
| F16 | BigQuery gọi thẳng model trên nền tảng bằng SQL qua remote model: `AI.GENERATE_TEXT`, `AI.GENERATE_EMBEDDING` (hàm `ML.*` cũ vẫn chạy). Hỗ trợ Gemini, Claude, Llama, Mistral và các model mở. Model và bảng input phải cùng region. | [AI.GENERATE_TEXT](https://docs.cloud.google.com/bigquery/docs/generate-text), [AI.GENERATE_EMBEDDING](https://docs.cloud.google.com/bigquery/docs/generate-text-embedding), [CREATE MODEL remote](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/bigqueryml-syntax-create-remote-model) |
| F17 | Model BigQuery ML đăng ký được vào Model Registry (`MODEL_REGISTRY` trong `CREATE MODEL`, hoặc `ALTER MODEL`). Remote model thì không đăng ký được. | [Manage BQML models in Agent Platform](https://docs.cloud.google.com/bigquery/docs/managing-models-vertex) |
| F18 | Model Monitoring v2 chỉ dành cho model dạng bảng (tabular). Model phải có trong Model Registry; model chạy ngoài nền tảng thì đăng ký dạng reference model. Dữ liệu baseline lấy từ BigQuery hoặc Cloud Storage. Đo drift của feature input và của output. | [Model Monitoring overview](https://docs.cloud.google.com/vertex-ai/docs/model-monitoring/overview), [Set up monitoring](https://docs.cloud.google.com/vertex-ai/docs/model-monitoring/set-up-model-monitoring) |
| F19 | Pipelines: chạy serverless pipeline viết bằng Kubeflow Pipelines (khuyên dùng) hoặc TFX. Tự ghi metadata, lineage, metric vào ML Metadata. | [Pipelines introduction](https://docs.cloud.google.com/vertex-ai/docs/pipelines/introduction) |
| F20 | Evals (Gen AI evaluation): metric chấm bằng model (grounding, safety…), metric tính toán (BLEU, ROUGE), metric tự viết. Chấm được cả hành trình (trajectory) lẫn câu trả lời cuối của agent. | [Gen AI evaluation overview](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/models/evaluation-overview), [Evaluate agents](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/models/evaluation-agents) |
| F21 | ADK có BigQueryToolset: `execute_sql`, `forecast`, `detect_anomalies`, `ask_data_insights`… Chặn được thao tác ghi (write mode blocked). Plugin BigQuery Agent Analytics ghi sự kiện của agent vào BigQuery. | [ADK BigQuery tool](https://google.github.io/adk-docs/integrations/bigquery/), [Agent Analytics plugin](https://google.github.io/adk-docs/integrations/bigquery-agent-analytics/) |
| F22 | Ngoài ra nền tảng còn có: Managed Training, Serverless Training, Managed Training Clusters, Ray, AutoML, Forecasting, Reinforcement Learning, Data Labeling, Prompt management, Experiments, Workbench, Colab Enterprise, Pre-trained APIs, Vision, Live API. | [Name changes](https://docs.cloud.google.com/gemini-enterprise-agent-platform/vertex-ai-name-changes) |

Chưa kiểm chứng trong lượt này: hạn mức (quota), giá chi tiết, danh sách region. Chưa đưa vào tài liệu.

### Bổ sung ngày 2026-12-13 (để viết trang tra cứu)

| # | Sự kiện | Nguồn |
|---|---|---|
| F23 | Agent Studio: không gian chung để tìm model, tinh chỉnh system instruction và prompt; prompt workspace; lệnh `/prompt`, `/si`, `/evaluate`; cấu hình thinking level, structured output, grounding, function calling, safety filter; tính năng Compare so prompt, model, tham số. Trang Compare cũ không hỗ trợ prompt có media hay chat nhiều lượt. | [Agent Studio overview](https://docs.cloud.google.com/gemini-enterprise-agent-platform/agent-studio/overview), [Capabilities](https://docs.cloud.google.com/gemini-enterprise-agent-platform/agent-studio/agent-studio-capabilities), [Compare prompts](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/prompts/compare-prompts) |
| F24 | Colab Enterprise: notebook được quản lý, tự bật tắt runtime, mở được từ BigQuery editor, dùng BigQuery DataFrames không cần cài thêm. Workbench: Jupyter chạy trên VM, tuỳ biến được, duyệt và truy vấn bảng BigQuery trong JupyterLab. | [Choose a notebook solution](https://docs.cloud.google.com/gemini-enterprise-agent-platform/notebooks/workbench/notebook-solution), [Colab Enterprise](https://docs.cloud.google.com/colab/docs/introduction), [BigQuery notebooks](https://docs.cloud.google.com/bigquery/docs/programmatic-analysis) |
| F25 | Serverless training: chạy code train riêng không phải quản lý hạ tầng; job tạo một hoặc nhiều VM và xoá khi xong; container dựng sẵn hoặc tự build; persistent resource giảm thời gian khởi động; Training Clusters cho capacity đặt trước. | [Serverless training overview](https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/training/overview), [Choose a training method](https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/start/training-methods), [Custom containers](https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/training/containers-overview) |
| F26 | AutoML forecasting/tabular: dữ liệu train là CSV ở Cloud Storage hoặc bảng BigQuery, không bị copy vào; cột STRUCT/ARRAY không dùng được cho forecasting; tự thử nhiều bộ tham số rồi ensemble; mặc định chia 80/10/10. Batch inference AutoML: bảng BigQuery nguồn tối đa 100 GB. Dữ liệu đã ở BigQuery thì có thể train AutoML ngay trong BigQuery ML. | [Train a forecast model](https://docs.cloud.google.com/vertex-ai/docs/tabular-data/forecasting/train-model), [Data types](https://cloud.google.com/vertex-ai/docs/datasets/data-types-tabular), [Batch inference AutoML](https://docs.cloud.google.com/vertex-ai/docs/tabular-data/classification-regression/get-batch-predictions) |
| F27 | Supervised fine-tuning Gemini: dữ liệu JSONL, mỗi dòng một ví dụ, phải nằm ở Cloud Storage; Google khuyên ít nhất 100–500 ví dụ; dữ liệu và model đã tune nằm ở region của job. Có thêm reinforcement fine-tuning với định dạng JSONL riêng. | [Tune Gemini (SFT)](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/tuning/supervised-tuning/use), [Prepare data](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/tuning/supervised-tuning/prepare-data), [RL tuning dataset](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/tuning/reinforcement-tuning/reinforcement-tuning-job/tuning-dataset) |
| F28 | Online inference: deploy model lên Endpoint; với model custom hoặc AutoML tabular phải chọn machine type; có dedicated public endpoint (timeout và log request-response chỉ đặt lúc tạo), dedicated private endpoint qua Private Service Connect. | [Dedicated endpoints](https://docs.cloud.google.com/vertex-ai/docs/predictions/using-dedicated-endpoints), [Private Service Connect](https://docs.cloud.google.com/vertex-ai/docs/predictions/private-service-connect), [Configure compute](https://docs.cloud.google.com/vertex-ai/docs/predictions/configure-compute) |
| F29 | Data labeling: annotation set là bộ nhãn gắn lên dataset phi cấu trúc; gán nhãn trong console hoặc tạo DataLabelingJob để người gán; dataset được quản lý tự chia train/validation/test. | [Annotation set](https://docs.cloud.google.com/vertex-ai/docs/datasets/create-annotation-set), [Data labeling job](https://cloud.google.com/vertex-ai/docs/datasets/data-labeling-job), [Managed datasets](https://docs.cloud.google.com/vertex-ai/docs/training/using-managed-datasets) |
| F30 | Experiments ghi input (tham số, dataset) và output (model, metric) của từng lần chạy; pipeline run gắn được vào experiment. ML Metadata lưu lineage theo context, execution, artifact, event; chỉ trong một region, một project. Experiments không tính phí riêng. | [Experiments](https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/experiments/intro-vertex-ai-experiments), [Pipeline lineage](https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/pipelines/lineage), [ML Metadata](https://docs.cloud.google.com/vertex-ai/docs/ml-metadata/introduction) |
| F31 | Agent Registry: danh mục agent, tool, MCP server, agent deploy lên nền tảng tự đăng ký. Agent Identity: danh tính mã hoá theo chuẩn SPIFFE cho từng agent, chứng chỉ X.509 hiệu lực 24 giờ. Agent Gateway: chặn lời gọi tool hoặc agent khác để áp policy, hỗ trợ Model Armor; với Gemini Enterprise app chỉ hỗ trợ chiều ra (egress). | [Govern](https://docs.cloud.google.com/gemini-enterprise-agent-platform/govern), [Agent Identity](https://docs.cloud.google.com/gemini-enterprise-agent-platform/govern/agent-identity-overview), [Agent Gateway (GE)](https://docs.cloud.google.com/gemini-enterprise-agent-platform/govern/gateways/agent-gateway-ge-deploy) |
| F32 | Agent Garden: thư viện agent mẫu (ví dụ RAG) kèm mã nguồn GitHub, chọn mẫu rồi deploy lên Agent Runtime. Agent Designer theo tài liệu mới là công cụ no-code trong ứng dụng Gemini Enterprise cho người không lập trình (khác với F4). | [Agent Garden](https://docs.cloud.google.com/gemini-enterprise-agent-platform/build/agent-garden), [The new Gemini Enterprise](https://cloud.google.com/blog/products/ai-machine-learning/the-new-gemini-enterprise-one-platform-for-agent-development) |
| F33 | Gemini Enterprise app: nơi nhân viên tìm, tạo, chia sẻ, chạy agent; connector tới Workspace, Microsoft, Jira, Confluence, ServiceNow, cả BigQuery, Cloud SQL, Cloud Storage và MCP server tự viết; app phải nối ít nhất một data store. | [What is Gemini Enterprise](https://docs.cloud.google.com/gemini/enterprise/docs), [Apps and data stores](https://docs.cloud.google.com/gemini/enterprise/docs/apps-data-stores), [Connectors](https://cloud.google.com/gemini-enterprise/connectors) |
| F34 | Pre-trained APIs: Vision, Speech-to-Text, Text-to-Speech, Natural Language, Translation; Document AI có processor trích văn bản, phân loại, tách tài liệu. | [AI APIs](https://cloud.google.com/ai/apis), [Model Garden](https://cloud.google.com/model-garden) |
| F35 | BigQuery ML: model chạy trong BigQuery (linear regression, boosted tree, K-means, matrix factorization, time series…); remote model gọi Gemini, Claude, Mistral, hoặc model mở deploy tự động từ Model Garden/Hugging Face lên Endpoint; `endpoint_idle_ttl` tự gỡ Endpoint khi không dùng; remote model qua Endpoint chỉ hỗ trợ shared public endpoint. | [Remote model (MaaS)](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/bigqueryml-syntax-create-remote-model), [Remote model open](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/bigqueryml-syntax-create-remote-model-open), [Remote model custom](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/bigqueryml-syntax-create-remote-model-https) |


## Bước 2. Phân loại theo thành phần

| Thành phần (tên mới) | Tên cũ | Nó làm gì | Sự kiện |
|---|---|---|---|
| Agent Studio | Vertex AI Studio | Thử prompt, so sánh model, quản lý prompt | F22 |
| Model Garden | Model Garden | Danh mục model để tìm, thử, deploy | F2 |
| Model as a Service | MaaS | Gọi model qua API, không phải deploy | F3, F16 |
| Pre-trained APIs | Pre-trained APIs | Model dựng sẵn cho tác vụ cụ thể (vision…) | F22 |
| Workbench, Colab Enterprise | Workbench, Colab Enterprise | Notebook để khám phá dữ liệu, thử nghiệm | F22 |
| Data Labeling | Data Labeling | Gán nhãn dữ liệu train | F22 |
| Managed / Serverless Training, Training Clusters, Ray | Training | Chạy job train trên hạ tầng Google | F22 |
| AutoML, Forecasting | AutoML, Forecasting | Train model không cần viết code model | F22 |
| Tuning, Reinforcement Learning | RLHF / RL | Tinh chỉnh foundation model | F22 |
| Pipelines | Pipelines | Điều phối chuỗi bước ML, ghi lineage | F19 |
| Experiments, ML Metadata | Experiments | Theo dõi các lần chạy thử | F19, F22 |
| Feature Store | Feature Store | Feature: offline ở BigQuery, online qua Bigtable | F9–F11 |
| Vector Search | Vector Search | Index embedding, tìm theo nghĩa | F12 |
| RAG Engine | RAG Engine | Import tài liệu, cắt, embed, truy xuất cho LLM | F13 |
| Agent Search | Vertex AI Search | Search và recommendation có sẵn trên data store | F14 |
| Online Inference, Endpoints | Online Prediction, Endpoints | Gọi model realtime | F15, F22 |
| Batch Inference | Batch Prediction | Chạy model hàng loạt trên bảng hoặc file | F15 |
| ADK, Agent Garden, Agent Designer | Agent Builder | Viết agent: model, tool, luồng | F4, F21 |
| Agent Runtime (Sessions, Memory Bank, Code Execution) | Agent Engine | Chạy agent ở production | F5, F6 |
| Model Registry | Model Registry | Lưu và đánh phiên bản model | F17, F18 |
| Model Monitoring | Model Monitoring | Phát hiện drift của model tabular | F18 |
| Evals | Gen AI evaluation service | Chấm chất lượng LLM và agent | F20 |
| Agent Registry, Identity, Gateway, Observability | (mới) | Quản trị, phân quyền, trace agent | F7 |

## Bước 3. Gom nhóm theo luồng và mục đích

Data Platform có bốn lớp: ingestion, storage, transform, serving. Vertex chia được tương tự thành **bốn lớp theo luồng**, cộng **một lớp vận hành xuyên suốt**:

| Lớp | Câu hỏi nó trả lời | Thành phần | Input → Output |
|---|---|---|---|
| **V1 · Model** (nguồn trí tuệ) | Dùng model nào? | Model Garden, MaaS, Pre-trained APIs, Agent Studio | prompt, dữ liệu → câu trả lời, embedding |
| **V2 · Build & Train** (xây model riêng) | Cần model riêng thì làm sao? | Workbench, Colab Enterprise, Data Labeling, Training, AutoML, Forecasting, Tuning/RL, Pipelines | dataset → model đã train |
| **V3 · Knowledge** (dữ liệu dạng AI dùng được) | AI lấy kiến thức của doanh nghiệp từ đâu? | Feature Store, Vector Search, RAG Engine, Agent Search | bảng, file → feature, index, corpus |
| **V4 · Serve & Agent** (đưa AI ra dùng) | Ứng dụng và người dùng gọi AI thế nào? | Online Inference, Endpoints, Batch Inference, Agent Garden, Agent Designer, Agent Runtime | yêu cầu → dự đoán, câu trả lời, hành động |
| **V5 · Govern & Operate** (xuyên suốt) | AI có đúng, an toàn, đo được không? | Model Registry, Experiments, ML Metadata, Model Monitoring, Evals, Agent Registry, Identity, Gateway, Observability | log, trace, baseline → cảnh báo, điểm chất lượng |

Nằm ngoài Vertex nhưng hay đi cùng:
- **Dịch vụ Data Platform trên Google Cloud**: Cloud Storage, BigQuery (kể cả BigQuery AI functions, BigQuery ML), Bigtable.
- **Sản phẩm Google khác**: ADK (framework mã nguồn mở để viết agent, deploy lên Agent Runtime), ứng dụng Gemini Enterprise (nơi nhân viên dùng agent).

So với Data Platform:
- V1 giống **nguồn**: nơi trí tuệ sinh ra.
- V2 giống **transform**: biến dữ liệu thành model.
- V3 giống **storage, nhưng ở dạng cho AI**.
- V4 giống **serving**.
- V5 giống **khối vận hành**.

## Bước 4. Nối Vertex với Data Platform

| # | Từ (DP) | Tới (Vertex) | Chiều | Mục đích | Vai trò AI | Sự kiện |
|---|---|---|---|---|---|---|
| L1 | Transform · BigQuery (SQL) | MaaS (Gemini, embedding) | DP gọi Vertex, kết quả về bảng | Trích thuộc tính, phân loại, tạo embedding ngay trong SQL | AI processor | F16 |
| L2 | Storage · BigQuery, Cloud Storage | Batch Inference | hai chiều | Chạy model trên cả bảng, ghi kết quả về BigQuery hoặc JSONL | processor / consumer | F15 |
| L3 | Storage · Cloud Storage, BigQuery | Training, AutoML, Workbench | DP → Vertex | Dataset để train | consumer | F22 |
| L4 | Transform · BigQuery ML | Model Registry | DP → Vertex | Đánh phiên bản, deploy model BQML ra Endpoint | consumer | F17 |
| L5 | Serving · BigQuery (bảng feature) | Feature Store, online qua Bigtable | DP → Vertex | Phục vụ feature mới nhất cho model realtime | consumer | F9–F11 |
| L6 | Storage · Cloud Storage | Vector Search (batch) | DP → Vertex | Nạp embedding vào index | consumer | F12 |
| L7 | Storage · Cloud Storage, Drive | RAG Engine | DP → Vertex | Đưa tài liệu thành corpus cho LLM | consumer | F13 |
| L8 | Serving · BigQuery, Cloud Storage, website | Agent Search | DP → Vertex (sync 1/3/5 ngày) | Search, recommendation trên dữ liệu doanh nghiệp | consumer | F14 |
| L9 | Serving · BigQuery | Agent (ADK BigQueryToolset) | Vertex đọc DP | Agent truy vấn, phân tích, phát hiện bất thường | consumer / operator | F21 |
| L10 | Agent, Model | BigQuery (log, analytics) | Vertex → DP | Log sự kiện agent và dự đoán để phân tích, monitor | operator | F18, F21 |
| L11 | Storage · BigQuery, Cloud Storage | Model Monitoring | DP → Vertex | Baseline để đo drift | operator | F18 |

## Tiệm cận trên và tiệm cận dưới

**Tiệm cận trên (Vertex làm được):**
- Truy cập hơn 200 foundation model (Google, đối tác, mã nguồn mở), gọi qua API hoặc tự deploy (F1–F3).
- Toàn bộ vòng đời ML: notebook, gán nhãn, train, tuning, pipeline, registry, deploy, monitoring (F19, F22).
- Agent ở production: runtime được quản lý, session, memory, chạy tới 7 ngày, có identity, gateway và trace riêng cho agent (F5–F7).
- Gắn chặt với BigQuery: SQL gọi model, BQML vào registry, Feature Store dùng BigQuery làm offline store, agent truy vấn BigQuery (F9, F16, F17, F21).

**Tiệm cận dưới (Vertex không làm, hoặc làm có điều kiện):**
- **Không phải Data Platform.** Không thay ingestion, ETL hay data warehouse. Dữ liệu phải nằm sẵn ở Cloud Storage, BigQuery, Drive hoặc website thì các thành phần mới đọc được (F13–F15). Việc này vẫn là của DE.
- **Feature Store không đứng một mình:** cần BigQuery làm offline store. Online serving "Optimized" tắt hẳn ngày 17/02/2027. Bigtable không xoá theo dòng nguồn (F10, F11).
- **Đồng bộ có độ trễ:** Agent Search đồng bộ BigQuery định kỳ 1, 3 hoặc 5 ngày, không realtime (F14). Vector Search phải chọn batch hay streaming ngay lúc tạo index, sau này không đổi được (F12).
- **Ràng buộc region và mã hoá:** model và bảng phải cùng region (F15, F16). Batch inference cho model custom dùng BigQuery thì không có CMEK (F15).
- **Monitoring có phạm vi hẹp:** Model Monitoring v2 chỉ cho model tabular. LLM và agent đo bằng Evals và Observability (F18, F20).
- **Remote model BigQuery không vào Model Registry** (F17).
- **Tên và giá thay đổi nhanh:** đã đổi thương hiệu năm 2026, và các thành phần agent bắt đầu tính phí từ 01/2026 (F6). Viết tài liệu nên ghi theo ngày.
