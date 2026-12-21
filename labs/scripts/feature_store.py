"""Lab 8b: phần online của Feature Store.

Feature group `shop_customer` và online store `shop_online` tạo trên console (xem trang Lab 8b).
Script này tạo feature view, đồng bộ, đọc giá trị của một khách và dọn dẹp.

Dùng (từ thư mục labs, sau source env.sh):
  python scripts/feature_store.py view          tạo feature view từ feature group, đồng bộ ngay
  python scripts/feature_store.py sync          đồng bộ lại
  python scripts/feature_store.py status        trạng thái các lần đồng bộ
  python scripts/feature_store.py read C0093    đọc giá trị online của một khách
  python scripts/feature_store.py cleanup       xoá feature view, online store, feature group
"""
import json
import os
import sys
import time

import google.auth
from google.auth.transport.requests import AuthorizedSession

PROJECT = os.environ["PROJECT_ID"]
REGION = os.environ["REGION"]
GROUP = os.getenv("FEATURE_GROUP", "shop_customer")
STORE = os.getenv("ONLINE_STORE", "shop_online")
VIEW = os.getenv("FEATURE_VIEW", "customer_latest")

API = f"https://{REGION}-aiplatform.googleapis.com/v1/projects/{PROJECT}/locations/{REGION}"
credentials, _ = google.auth.default(scopes=["https://www.googleapis.com/auth/cloud-platform"])
http = AuthorizedSession(credentials)
http.headers["X-Goog-User-Project"] = PROJECT


def call(method, path, body=None, ok=(200,)):
    r = http.request(method, f"{API}/{path}", json=body)
    if r.status_code not in ok:
        sys.exit(f"{method} {path}: {r.status_code} {r.text[:500]}")
    return r.json() if r.text else {}


def wait(operation):
    """Chờ một long-running operation xong."""
    while not operation.get("done"):
        time.sleep(5)
        operation = http.get(f"https://{REGION}-aiplatform.googleapis.com/v1/{operation['name']}").json()
    if "error" in operation:
        sys.exit(f"Lỗi: {operation['error']}")
    return operation


def view():
    # Feature view lấy feature từ feature group, nên đọc danh sách feature đã đăng ký trong registry.
    features = [f["name"].split("/")[-1] for f in call("GET", f"featureGroups/{GROUP}/features").get("features", [])]
    if not features:
        sys.exit(f"Feature group {GROUP} chưa có feature nào. Xem bước 3 trên trang Lab 8b.")
    print("feature trong registry:", features)
    body = {
        "featureRegistrySource": {"featureGroups": [{"featureGroupId": GROUP, "featureIds": features}]},
        # Không đặt syncConfig: lab chỉ đồng bộ khi chạy lệnh sync.
        # Production đặt lịch, ví dụ {"cron": "0 2 * * *"}, sau giờ bảng feature được dựng lại.
    }
    op = call("POST", f"featureOnlineStores/{STORE}/featureViews?featureViewId={VIEW}&runSyncImmediately=true", body)
    wait(op)
    print(f"Đã tạo feature view {VIEW}, lần đồng bộ đầu đang chạy. Chạy status để xem.")


def sync():
    r = call("POST", f"featureOnlineStores/{STORE}/featureViews/{VIEW}:sync", {})
    print("đã bắt đầu đồng bộ:", r.get("featureViewSync", r))


def status():
    syncs = call("GET", f"featureOnlineStores/{STORE}/featureViews/{VIEW}/featureViewSyncs").get("featureViewSyncs", [])
    for s in syncs:
        state = "lỗi" if s.get("finalStatus", {}).get("code") else ("xong" if s.get("runTime", {}).get("endTime") else "đang chạy")
        print(s.get("createTime"), state)


def read(entity_id):
    r = call("POST", f"featureOnlineStores/{STORE}/featureViews/{VIEW}:fetchFeatureValues",
             {"dataKey": {"key": entity_id}, "dataFormat": "KEY_VALUE"})
    values = {}
    for f in r.get("keyValues", {}).get("features", []):
        v = f.get("value", {})
        values[f["name"]] = next(iter(v.values()), None) if v else None
    print(json.dumps(values, ensure_ascii=False, indent=1))


def cleanup():
    # Online store Bigtable tính tiền theo giờ mỗi node, kể cả khi không ai đọc.
    for path in [f"featureOnlineStores/{STORE}/featureViews/{VIEW}", f"featureOnlineStores/{STORE}?force=true",
                 f"featureGroups/{GROUP}?force=true"]:
        r = http.delete(f"{API}/{path}")
        if r.status_code == 404:
            print("không còn:", path)
            continue
        if r.status_code != 200:
            sys.exit(f"DELETE {path}: {r.status_code} {r.text[:300]}")
        wait(r.json())
        print("đã xoá:", path)


if __name__ == "__main__":
    cmd, *args = sys.argv[1:] or ["status"]
    {"view": view, "sync": sync, "status": status, "read": read, "cleanup": cleanup}[cmd](*args)
