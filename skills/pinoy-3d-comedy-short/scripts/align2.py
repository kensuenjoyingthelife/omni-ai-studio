import json,re,wave,os,sys,numpy as np
from pocketsphinx import Config, Decoder, get_model_path
mp=get_model_path()
eng={}
for l in open(os.path.join(mp,'en-us/cmudict-en-us.dict')):
    p=l.split(); eng.setdefault(p[0],' '.join(p[1:]))
USE_ENG=set('spaghetti fruit salad dining table new years countdown merry christmas hahaha'.split())
V={'a':'AA','e':'EH','i':'IY','o':'OW','u':'UW'}
C={'b':'B','k':'K','c':'K','d':'D','g':'G','h':'HH','l':'L','m':'M','n':'N','p':'P','r':'R','s':'S','t':'T','w':'W','y':'Y','j':'HH','f':'F','v':'V','z':'Z','q':'K','x':'K S'}
def g2p(w):
    out=[];i=0
    while i<len(w):
        if w[i:i+2]=='ng': out.append('NG');i+=2;continue
        ch=w[i]
        if ch in V: out.append(V[ch])
        elif ch in C: out.append(C[ch])
        i+=1
    return ' '.join(out)
norm=lambda w: re.sub(r"[^a-z0-9]","",w.lower())
syl=lambda w: max(1,len(re.findall(r'[aeiouy]+',norm(w))))
raw=wave.open('v16.wav').readframes(10**9); pcm=np.frombuffer(raw,np.int16)
out=[];nfail=0
for line in open('phrases.tsv'):
    s,e,text=line.rstrip('\n').split('\t'); s=float(s);e=float(e); toks=text.split(); keys=[norm(t) for t in toks]
    s0=max(0,s-0.05); seg=pcm[int(s0*16000):int((e+0.1)*16000)].tobytes()
    res=None
    try:
        d={k:(eng[k] if k in USE_ENG and k in eng else g2p(k)) for k in keys}
        open('c.dict','w').write('\n'.join(f'{k} {v}' for k,v in d.items())+'\n')
        cfg=Config(hmm=os.path.join(mp,'en-us/en-us'),dict='c.dict',loglevel='FATAL'); dec=Decoder(cfg); dec.set_align_text(' '.join(keys))
        dec.start_utt(); dec.process_raw(seg,False,True); dec.end_utt()
        sg=[(x.word,x.start_frame/100+s0,(x.end_frame+1)/100+s0) for x in (dec.seg() or [])]
        ws=[x for x in sg if x[0] not in('<s>','</s>','<sil>','[NOISE]') and not x[0].startswith('++')]
        if len(ws)==len(toks): res=ws
    except Exception as ex: pass
    if res is None:
        nfail+=1; wt=np.array([syl(t) for t in toks],float); b=s+(e-s)*np.concatenate([[0],np.cumsum(wt)])/wt.sum()
        res=[(k,b[i],b[i+1]) for i,k in enumerate(keys)]
    # contiguous within phrase: each word runs to next word start (max 0.25 s gap), last ends at its own end
    for i,t in enumerate(toks):
        a=res[i][1]; z=res[i][2]
        if i+1<len(toks): z=max(z,min(res[i+1][1],z+0.25))
        out.append({'w':t,'s':round(a,3),'e':round(z,3),'p':0.9})
json.dump(out,open('words.json','w'),ensure_ascii=False,indent=0)
print(len(out),'words, fallback phrases:',nfail)
for o in out[:14]+out[-8:]: print(o['w'],o['s'],o['e'])
