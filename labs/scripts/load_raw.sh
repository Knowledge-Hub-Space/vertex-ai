#!/usr/bin/env bash
# Nạp mọi file trong gs://$BUCKET/raw vào dataset shop_raw. Chạy lại bao nhiêu lần cũng ra cùng kết quả (--replace).
set -euo pipefail
: "${PROJECT_ID:?chạy source env.sh trước}" "${BUCKET:?}" "${REGION:?}"

load() {  # load <bảng> <CSV|JSON> <schema>
  local table=$1 format=$2 schema=$3 opts=()
  [ "$format" = CSV ] && opts=(--source_format=CSV --skip_leading_rows=1) || opts=(--source_format=NEWLINE_DELIMITED_JSON)
  echo "== $table"
  bq --project_id="$PROJECT_ID" --location="$REGION" load --replace "${opts[@]}" \
    --hive_partitioning_mode=CUSTOM \
    --hive_partitioning_source_uri_prefix="gs://$BUCKET/raw/$table/{dt:DATE}" \
    "shop_raw.$table" "gs://$BUCKET/raw/$table/*" "$schema"
}

load products    CSV "product_id:STRING,product_name:STRING,category:STRING,supplier_id:STRING,description:STRING,list_price:INT64,cost_price:INT64,launched_at:DATE"
load customers   CSV "customer_id:STRING,full_name:STRING,email:STRING,city:STRING,acquisition_source:STRING,registered_at:DATE,updated_at:DATETIME"
# order_ts để STRING: nguồn trộn hai định dạng ngày, ép kiểu ở staging chứ không để job nạp lỗi
load orders      CSV "order_id:STRING,customer_id:STRING,order_ts:STRING,channel:STRING,status:STRING,discount_amount:INT64,shipping_fee:INT64,payment_method:STRING"
load order_items CSV "order_id:STRING,line_no:INT64,product_id:STRING,size:STRING,quantity:INT64,unit_price:INT64"
load returns     CSV "return_id:STRING,order_id:STRING,line_no:INT64,product_id:STRING,returned_at:DATETIME,reason_code:STRING,refund_amount:INT64"
load inventory   CSV "snapshot_date:DATE,product_id:STRING,size:STRING,on_hand:INT64"
load reviews     JSON "$(dirname "$0")/reviews.schema.json"
load web_events  JSON "$(dirname "$0")/web_events.schema.json"
