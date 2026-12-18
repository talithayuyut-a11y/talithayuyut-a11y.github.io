#!/usr/bin/env python3
"""Idempotently integrate V30 renderer into the existing 5MB game without replacing it."""
from pathlib import Path
p=Path("dungeon-lava/index.html")
s=p.read_text(encoding="utf-8")
tag='<script src="visual-quality-v30.js"></script>\n'
anchor='<script>\n{\nconst $=s=>document.querySelector(s);'
if tag not in s:
    assert s.count(anchor)==1, "Main script anchor changed"
    s=s.replace(anchor,tag+anchor,1)
call='window.NomadVisualV30.attach(renderer,resize);'
anchor2='const ro=new ResizeObserver(resize);ro.observe(view);resize();'
if call not in s:
    assert s.count(anchor2)==1, "Renderer resize anchor changed"
    s=s.replace(anchor2,anchor2+'\n'+call,1)
assert s.count(tag)==1 and s.count(call)==1
p.write_text(s,encoding="utf-8")
print("V30 integration verified:",len(s),"characters")
