# Chép thành env.sh, điền PROJECT_ID. Mỗi lần mở terminal mới:  source env.sh
# File này tách hẳn môi trường lab khỏi cấu hình gcloud sẵn có trên máy (có thể đang trỏ vào project công ty).
export PROJECT_ID="YOUR_PROJECT_ID"
export REGION="us-central1"
export BUCKET="${PROJECT_ID}-shop"

export CLOUDSDK_CONFIG="$HOME/.config/gcloud-vertex-lab"   # đăng nhập, project, ADC của lab nằm riêng ở đây
export BIGQUERYRC="$CLOUDSDK_CONFIG/.bigqueryrc"
unset GOOGLE_APPLICATION_CREDENTIALS                        # không dùng nhầm key service account
mkdir -p "$CLOUDSDK_CONFIG"

# Cho ADK và Google Gen AI SDK: gọi Gemini qua Google Cloud (trừ vào credit), không qua API key
export GOOGLE_CLOUD_PROJECT="$PROJECT_ID"
export GOOGLE_CLOUD_LOCATION="global"
export GOOGLE_GENAI_USE_ENTERPRISE="True"

lab_check() {
  local account project
  account="$(gcloud config get-value account 2>/dev/null)"
  project="$(gcloud config get-value project 2>/dev/null)"
  echo "account: ${account:-chưa đăng nhập}"
  echo "project: ${project:-chưa đặt}"
  if [ "$project" != "$PROJECT_ID" ] || [ -z "$account" ] || [[ "$account" == *gserviceaccount.com ]]; then
    echo "DỪNG LẠI: chưa đúng môi trường lab."; return 1
  fi
  echo "OK, đúng môi trường lab."
}
