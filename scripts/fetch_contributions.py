import json, re
from datetime import date
from pathlib import Path
import requests
from bs4 import BeautifulSoup
USER = "harshgambit"
URL = f"https://github.com/users/{USER}/contributions"
r = requests.get(URL, headers={"User-Agent":"Mozilla/5.0 harshgambit-profile-bot"}, timeout=30)
r.raise_for_status()
soup = BeautifulSoup(r.text, "html.parser")
days=[]
for cell in soup.select("td.ContributionCalendar-day"):
    d=cell.get("data-date")
    count=cell.get("data-level")
    label=cell.get("aria-label", "")
    if d:
        m=re.search(r"(\d+) contributions?", label)
        days.append({"date":d,"count":int(m.group(1)) if m else 0,"level":int(count or 0)})
if not days:
    raise SystemExit("No contribution cells found; GitHub may have changed its HTML.")
Path("data").mkdir(exist_ok=True)
Path("data/contributions.json").write_text(json.dumps({"username":USER,"updated":date.today().isoformat(),"days":days,"total":sum(x["count"] for x in days)},indent=2))
print(f"Saved {len(days)} days; total={sum(x['count'] for x in days)}")
