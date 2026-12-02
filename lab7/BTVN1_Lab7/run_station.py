import time
import random
from datetime import datetime
import requests
import os

AUTH_TOKEN = os.environ.get("BLYNK_AUTH_TOKEN")
if not AUTH_TOKEN:
    raise SystemExit("Set BLYNK_AUTH_TOKEN before running")
ENDPOINT = "https://blynk.cloud/external/api/batch/update"

while True:
    now_str = datetime.now().strftime("%H:%M:%S")
    temp = round(random.uniform(26.0, 34.5), 1)
    humi = round(random.uniform(60.0, 82.0), 1)
    status = f"Online ({now_str})"

    try:
        res = requests.get(
            ENDPOINT,
            params={"token": AUTH_TOKEN, "V0": temp, "V1": humi, "V2": status},
            timeout=3,
        )
        print(f"[{now_str}] HTTP {res.status_code} -> T={temp}°C, H={humi}%, {status}")
    except requests.RequestException as err:
        print(f"[{now_str}] Loi gui du lieu: {err}")

    time.sleep(2)
