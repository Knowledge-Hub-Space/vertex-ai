"""Lab 9: hỏi data agent của Lab 8 qua Conversational Analytics API.
Mọi ứng dụng gọi theo cách này đều dùng chung semantic layer: cùng định nghĩa doanh thu, cùng câu truy vấn mẫu.

Dùng:  python ask_data_agent.py "Doanh thu tháng 11/2026 là bao nhiêu?"
Cần:   pip install google-cloud-geminidataanalytics
Biến:  GOOGLE_CLOUD_PROJECT, DATA_AGENT (tên hiển thị của agent, mặc định shop-analyst),
       DATA_AGENT_LOCATION (mặc định us: agent tạo trên BigQuery Studio ở Lab 8 nằm ở đây)."""
import os
import sys

from google.cloud import geminidataanalytics_v1beta as gda

PROJECT = os.environ["GOOGLE_CLOUD_PROJECT"]
LOCATION = os.getenv("DATA_AGENT_LOCATION", "us")
# Location khác global phải gọi endpoint của vùng đó, ví dụ geminidataanalytics.us.rep.googleapis.com.
ENDPOINT = None if LOCATION == "global" else {"api_endpoint": f"geminidataanalytics.{LOCATION}.rep.googleapis.com"}
AGENT = os.getenv("DATA_AGENT", "shop-analyst")
PARENT = f"projects/{PROJECT}/locations/{LOCATION}"


def find_agent() -> str:
    agents = list(gda.DataAgentServiceClient(client_options=ENDPOINT).list_data_agents(parent=PARENT))
    for a in agents:
        if AGENT in (a.display_name, a.name.split("/")[-1]):
            return a.name
    names = ", ".join(a.display_name or a.name for a in agents) or "không có agent nào"
    sys.exit(f"Không thấy agent '{AGENT}' ở {PARENT}. Đang có: {names}")


def ask(question: str) -> None:
    request = gda.ChatRequest(
        parent=PARENT,
        messages=[gda.Message(user_message=gda.UserMessage(text=question))],
        data_agent_context=gda.DataAgentContext(
            data_agent=find_agent(), context_version=gda.DataAgentContext.ContextVersion.PUBLISHED),
    )
    # Kết quả về dạng luồng: suy nghĩ, câu SQL, bảng số, biểu đồ, rồi câu trả lời cuối.
    for reply in gda.DataChatServiceClient(client_options=ENDPOINT).chat(request=request, timeout=300):
        m = reply.system_message
        if m.data.generated_sql:
            print("\n-- SQL agent đã chạy:\n" + m.data.generated_sql)
        if m.data.result.data:
            print(f"-- {len(m.data.result.data)} dòng kết quả")
        if m.text.text_type == gda.TextMessage.TextType.FINAL_RESPONSE:
            print("\nTrả lời: " + "".join(m.text.parts))
        if m.error.text:
            print("Lỗi: " + m.error.text)


if __name__ == "__main__":
    ask(" ".join(sys.argv[1:]) or "Doanh thu tháng 11/2026 là bao nhiêu?")
