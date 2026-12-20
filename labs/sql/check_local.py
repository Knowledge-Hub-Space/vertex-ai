"""Chạy thử staging và mart trên DuckDB (dịch từ cú pháp BigQuery), để biết đáp số trước khi tốn tiền trên cloud.
Cần: pip install duckdb sqlglot.   Dùng: python check_local.py [--day2]"""
import sys
from pathlib import Path
import duckdb, sqlglot
from sqlglot import exp
HERE = Path(__file__).parent; DATA = HERE.parent / "data"
con = duckdb.connect(); con.execute("SET TimeZone='UTC'; CREATE SCHEMA shop_raw; CREATE MACRO safe_parse(f, x) AS try_strptime(x, f)")
roots = [DATA / "raw"] + ([DATA / "day2"] if "--day2" in sys.argv else [])
for t in ["products", "customers", "orders", "order_items", "returns", "inventory", "reviews", "web_events"]:
    files = [str(f) for r in roots for f in r.glob(f"{t}/*/*")]
    opt = "types={'order_ts':'VARCHAR'}," if t == "orders" else ""
    src = f"read_json_auto({files}, hive_partitioning=true)" if files[0].endswith("jsonl") else f"read_csv({files}, {opt} hive_partitioning=true, header=true)"
    con.execute(f"CREATE TABLE shop_raw.{t} AS SELECT * FROM {src}")
def run(sql):
    out = None
    sql = sql.replace("SAFE.PARSE_DATETIME(", "safe_parse(")
    for st in sqlglot.parse(sql, read="bigquery"):
        if isinstance(st, exp.Set) or "@@location" in st.sql("bigquery"): continue
        if isinstance(st, exp.Create):
            if st.args.get("properties"): st.set("properties", None)
            st.set("expression", st.expression)
        out = con.execute(st.sql("duckdb"))
    return out
if __name__ == "__main__":
    for f in ("02a_staging.sql", "02b_marts.sql"): run((HERE / f).read_text())
    for t in ("stg_orders", "stg_order_items", "stg_customers", "stg_products", "stg_events"): print(t, con.execute(f"select count(*) from shop_stg.{t}").fetchone()[0])
    for t in ("dim_customer", "dim_product", "fct_order_item", "mart_daily_sales"): print(t, con.execute(f"select count(*) from shop_mart.{t}").fetchone()[0])
