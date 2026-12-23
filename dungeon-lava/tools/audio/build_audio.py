#!/usr/bin/env python3
"""Render every sound in the game to dungeon-lava/audio/.   python3 build_audio.py
Needs numpy, scipy and ffmpeg. Output is deterministic; nothing is downloaded."""
import json,subprocess,sys,wave
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0,str(Path(__file__).parent))
from synth import *
import music,sfx
OUT=Path(__file__).resolve().parents[2]/'audio'
def encode(x,path,rate):
    x=np.atleast_2d(x);pcm=(np.clip(x.T,-1,1)*32767).astype('<i2').tobytes();ch=x.shape[0]
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac',str(ch),'-i','-','-c:a','libmp3lame','-b:a',rate,'-map_metadata','-1','-fflags','+bitexact',str(path)],input=pcm,check=True)
PRE=.25   # loops carry extra audio either side, so any decoder delay still lands on matching material
def loopfile(y):
    n=int(PRE*SR);return np.concatenate([y[:,-n:],y,y[:,:n]],1)
def do_music(k):
    y=music.TRACKS[k]();encode(loopfile(y),OUT/f'm_{k}.mp3','72k');return k,dict(start=PRE/2,len=y.shape[1]/SR)
def do_amb(k):
    y=sfx.ambience(k);encode(loopfile(y),OUT/f'a_{k}.mp3','56k');return k,dict(start=PRE/2,len=y.shape[1]/SR)
LOUD=dict(ui=.11,world=.13,weapon=.15,skill=.16,ult=.18,monster=.14,boss=.18)
def do_group(g):
    parts=[];pos=0.;m={}
    for k,f in sfx.GROUPS()[g].items():
        y=filt(np.concatenate([np.zeros(16),f()]),45)
        # level by the loudest 80 ms, so a click and a roar sit where the mixer expects them
        w=int(.08*SR);p=np.sqrt(np.convolve(y**2,np.ones(w)/w,'same').max());y=y*(LOUD[g]/p)*(.35 if k.startswith('step') or k in('tap','dialog','armor_light') else 1);y=np.tanh(y*1.1)/1.1
        over=np.nonzero(np.abs(y)>np.abs(y).max()*.004)[0];y=y[:over[-1]+1];r=min(len(y),int(.012*SR));y[-r:]*=np.linspace(1,0,r)
        d=len(y)/SR;m[k]=[round(pos,4),round(d,4)];gap=np.zeros(int(.09*SR));parts+=[y,gap];pos+=d+len(gap)/SR
    encode(np.concatenate(parts),OUT/f's_{g}.mp3','64k');return g,m
if __name__=='__main__':
    OUT.mkdir(exist_ok=True);[f.unlink() for f in OUT.glob('*.mp3')]
    with ProcessPoolExecutor(2) as e:
        man=dict(version=46,sampleRate=SR,music=dict(e.map(do_music,music.TRACKS)),ambience=dict(e.map(do_amb,sfx.AMB)),sfx=dict(e.map(do_group,sfx.GROUPS())))
    (OUT/'manifest.json').write_text(json.dumps(man,separators=(',',':')))
    print(sum(map(len,man['sfx'].values())),'effects,',len(man['music']),'music,',len(man['ambience']),'ambience,',round(sum(f.stat().st_size for f in OUT.iterdir())/1e6,2),'MB')
