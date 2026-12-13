# Colab 코드 셀에 전체를 넣고 실행하세요. 모의 주문 CSV 한 개만 선택합니다.
from google.colab import files
from io import BytesIO
import pandas as pd

uploaded = files.upload()
if len(uploaded) != 1:
    raise ValueError("주문 CSV 한 개만 선택해 주세요.")
data = next(iter(uploaded.values()))
orders = pd.read_csv(BytesIO(data), encoding="utf-8-sig")

# 1. 주문 한 건은 표에서 한 줄입니다. 단가 × 수량이 금액과 같은지 확인합니다.
columns = ["주문시각", "상품", "수량", "단가", "금액"]
if not set(columns).issubset(orders.columns):
    raise ValueError("주문 탭의 첫 행을 확인하세요. " + ", ".join(columns))
if orders.empty or orders[columns].isna().any().any():
    raise ValueError("주문이 없거나 값이 빠졌습니다. 주문 탭을 확인하세요.")
for col in ["수량", "단가", "금액"]:
    numbers = pd.to_numeric(orders[col], errors="coerce")
    if not ((numbers > 0) & (numbers % 1 == 0)).all():
        raise ValueError(f"{col} 열에는 쉼표나 단위 없이 양의 정수만 넣으세요.")
    orders[col] = numbers.astype(int)
if (orders["수량"] * orders["단가"] != orders["금액"]).any():
    raise ValueError("수량 × 단가와 다른 금액이 있습니다. 원본을 확인하세요.")

# 2. 주문 건수, 판매 수량, 매출은 서로 다른 값입니다.
print(f'주문 {len(orders)}건 · 판매 {orders["수량"].sum()}개 · 매출 {orders["금액"].sum():,}원')
report = orders.groupby("상품")[["수량", "금액"]].sum()
print(report.sort_values("수량", ascending=False))

# 3. 최대값과 같은 상품을 모두 찾아 공동 1위도 표시합니다.
for column, unit in [("수량", "개"), ("금액", "원")]:
    best = report[column].max()
    names = report.index[report[column] == best]
    print(f'{column} 1위  {", ".join(names)}  각 {best:,}{unit}')
