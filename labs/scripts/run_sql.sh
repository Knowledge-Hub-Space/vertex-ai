#!/usr/bin/env bash
# Chạy một file SQL trên BigQuery của lab:  scripts/run_sql.sh sql/02a_staging.sql
set -euo pipefail
: "${PROJECT_ID:?chạy source env.sh trước}" "${BUCKET:?}" "${REGION:?}"
sed "s/__BUCKET__/$BUCKET/g" "$1" |
  bq --project_id="$PROJECT_ID" --location="$REGION" query --use_legacy_sql=false --max_rows=50
