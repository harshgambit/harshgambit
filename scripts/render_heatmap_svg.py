import json, html
from pathlib import Path
p=json.loads(Path("data/contributions.json").read_text())
days=p.get("days", [])[-371:]
if not days: raise SystemExit("No contribution data. Run fetch_contributions.py first.")
# GitHub's HTML returns cells in calendar order; render 53 columns x 7 rows.
colors=["#161b22","#0e4429","#006d32","#26a641","#39d353"]
W,H=820,180; x0,y0=12,38; step=15; size=11
svg=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">', '<rect width="100%" height="100%" rx="12" fill="#080d14"/>', '<text x="12" y="23" fill="#cbd5e1" font-family="monospace" font-size="13">harshgambit / contributions · last 53 weeks</text>']
for i,item in enumerate(days):
    col=i//7; row=i%7; level=max(0,min(4,int(item.get('level',0))))
    delay=(col+row)*.025
    title=html.escape(f"{item.get('date','')}: {item.get('count',0)} contributions")
    svg.append(f'<rect x="{x0+col*step}" y="{y0+row*step}" width="{size}" height="{size}" rx="3" fill="{colors[level]}"><title>{title}</title><animate attributeName="opacity" from="0.15" to="1" begin="{delay:.3f}s" dur=".35s" fill="freeze"/></rect>')
svg += [f'<text x="12" y="164" fill="#94a3b8" font-family="monospace" font-size="11">{p.get("total",0):,} public contributions · updated {p.get("updated","pending")}</text>', '</svg>']
Path("contrib-heatmap.svg").write_text("".join(svg))
