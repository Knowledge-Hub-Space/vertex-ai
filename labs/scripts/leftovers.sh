#!/usr/bin/env bash
# Liệt kê tài nguyên lab còn tồn tại. Chỉ xem, không xoá. Chạy cuối mỗi buổi.
: "${PROJECT_ID:?chạy source env.sh trước}" "${REGION:?}"
get() { curl -sS -H "Authorization: Bearer $(gcloud auth print-access-token)" -H "X-Goog-User-Project: $PROJECT_ID" "$1"; echo; }
echo "== Collection Agent Retrieval (Lab 6)"; get "https://vectorsearch.googleapis.com/v1/projects/$PROJECT_ID/locations/$REGION/collections"
echo "== Data agent (Lab 8), location us"; get "https://geminidataanalytics.us.rep.googleapis.com/v1beta/projects/$PROJECT_ID/locations/us/dataAgents"
echo "== Feature Store (Lab 8b): online store tính tiền theo node-giờ"; get "https://$REGION-aiplatform.googleapis.com/v1/projects/$PROJECT_ID/locations/$REGION/featureOnlineStores"; get "https://$REGION-aiplatform.googleapis.com/v1/projects/$PROJECT_ID/locations/$REGION/featureGroups"
echo "== Runtime của notebook (tính theo giờ khi đang chạy)"; get "https://$REGION-aiplatform.googleapis.com/v1/projects/$PROJECT_ID/locations/$REGION/notebookRuntimes"
echo "== Notebook đã tải lên BigQuery Studio"; get "https://dataform.googleapis.com/v1/projects/$PROJECT_ID/locations/$REGION/repositories"
echo "== Dataset BigQuery"; bq ls --project_id "$PROJECT_ID"
echo "== Bucket"; gcloud storage buckets list --project "$PROJECT_ID" --format="value(name)"
