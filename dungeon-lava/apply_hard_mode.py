#!/usr/bin/env python3
"""Apply balanced hard-mode tuning to the existing Dungeon Lava game source."""
from pathlib import Path
p=Path(__file__).with_name("game39.html")
s=p.read_text(encoding="utf-8")
changes=[
 ("const foeMul=l=>Math.pow(1.16,l-1);","const foeMul=l=>Math.pow(1.185,l-1)*1.12;"),
 ("max:Math.round(F.hp*f),atk:F.atk*f,int:F.int","max:Math.round(F.hp*f*(p.boss?1.4:p.guard?1.2:1)),atk:F.atk*f*(p.boss?1.28:p.guard?1.14:1.08),int:F.int"),
 ("if(u.side==='h'&&u.shield>0)d*=.5;","if(u.side==='h'&&u.shield>0)d*=.5;if(u.side==='h'&&ATK&&ATK.side==='e'){d*=ATK.phase2?1.18:1;if(ATK.pack?.boss&&Math.random()<.12)d*=1.35;}"),
]
for old,new in changes:
 count=s.count(old)
 if count!=1: raise SystemExit(f"Expected one match, found {count}: {old[:70]}")
 s=s.replace(old,new,1)
p.write_text(s,encoding="utf-8")
print("Hard mode patch applied: enemy scaling, elite/boss health and damage.")
