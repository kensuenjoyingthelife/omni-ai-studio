import numpy as np, subprocess, wave
SR=44100; D=41.0; N=int(SR*D); out=np.zeros(N); rng=np.random.default_rng(7)
def put(t,x,g=1.0):
    i=int(t*SR); 
    if i<0 or i>=N: return
    x=x[:N-i]; out[i:i+len(x)]+=x*g
def env(n,a=0.003,d=0.1): 
    t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/d)
def tone(f,dur,a=0.003,d=0.1,harm=(1,)):
    n=int(dur*SR); t=np.arange(n)/SR; x=sum(np.sin(2*np.pi*f*h*t)/h for h in harm); return x*env(n,a,d)
def noise(dur,lp=None,hp=None):
    n=int(dur*SR); x=rng.standard_normal(n)
    X=np.fft.rfft(x); fr=np.fft.rfftfreq(n,1/SR)
    if lp: X[fr>lp]=0
    if hp: X[fr<hp]=0
    return np.fft.irfft(X,n)
def tick(t,g=1,f=1800):
    a=tone(f,0.05,0.0005,0.008,(1,2.7))*0.8; b=noise(0.05,4000,800)*env(int(.05*SR),.0005,.006)*0.5; put(t,a[:len(b)]+b[:len(a)],g)
def growl(t,dur,g):
    n=int(dur*SR); tt=np.arange(n)/SR; f=55+25*np.sin(2*np.pi*7*tt)+rng.standard_normal(n).cumsum()*0.0
    ph=2*np.pi*np.cumsum(f)/SR; x=np.sin(ph)+0.5*np.sin(2*ph)+0.3*noise(dur,300)
    x*=np.minimum(1,tt/0.1)*np.minimum(1,(dur-tt)/0.2)*(0.6+0.4*np.sin(2*np.pi*11*tt)); put(t,x,g)
def pop(t,g=1,f=500): 
    n=int(.12*SR); tt=np.arange(n)/SR; x=np.sin(2*np.pi*(f+900*np.exp(-tt*40))*tt)*np.exp(-tt/0.03); put(t,x,g)
def ding(t,f,g=1): put(t,tone(f,0.5,0.002,0.12,(1,2,3.01))*0.6,g)
def bell(t,g=1):
    n=int(3.2*SR); tt=np.arange(n)/SR; x=0
    for r,a,d in [(1,1,1.4),(2.0,.7,1.0),(2.76,.6,0.8),(5.4,.4,0.5),(8.9,.2,0.3),(0.5,.5,1.8)]:
        x=x+a*np.sin(2*np.pi*392*r*tt)*np.exp(-tt/d)
    x*=np.minimum(1,tt/0.002); put(t,x,g)
def sniff(t,g=1):
    n=int(.28*SR); tt=np.arange(n)/SR; x=noise(.28,5000,1200)*np.sin(np.pi*np.clip(tt/.28,0,1))**1.5*(1+0.6*np.sin(2*np.pi*30*tt)); put(t,x,g)
def step(t,g=1): n=int(.08*SR); tt=np.arange(n)/SR; put(t,np.sin(2*np.pi*(120)*tt)*np.exp(-tt/0.02)+noise(.08,900)*np.exp(-tt/0.02)*0.5,g)
def whoosh(t,dur,g): n=int(dur*SR); tt=np.arange(n)/SR; x=noise(dur,3000,300)*np.sin(np.pi*tt/dur)**2; put(t,x,g)
def crack(t,g=1): n=int(.4*SR); tt=np.arange(n)/SR; x=noise(.4,9000,500)*np.exp(-tt/0.05)*(rng.random(n)>0.7); put(t,x+noise(.02,3000)[:n].copy()*0 if False else x,g)
def firework(t,g=1): whoosh(t-0.35,0.35,0.15*g); pop(t,0.9*g,200); crack(t+0.03,0.6*g)
def chomp(t,g=1): n=int(.1*SR); tt=np.arange(n)/SR; put(t,noise(.1,2500,200)*np.exp(-tt/0.03)+np.sin(2*np.pi*150*tt)*np.exp(-tt/.03)*0.4,g)
def jingle(t,dur,g):
    for k in range(int(dur*14)):
        f=rng.choice([5200,6100,7000,7800]); put(t+k/14+rng.random()*0.02,tone(f,0.25,0.001,0.07,(1,1.5))*0.35,g)
def crowd(t,dur,g): n=int(dur*SR); tt=np.arange(n)/SR; x=noise(dur,2200,250)*(0.6+0.4*np.sin(2*np.pi*3.3*tt))*np.minimum(1,tt/0.2)*np.minimum(1,(dur-tt)/0.4); put(t,x,g)
def clatter(t,g=1):
    for k in range(5): put(t+k*0.045+rng.random()*0.02,tone(2400+rng.random()*1800,0.08,0.0005,0.02,(1,2.3)),g*0.5)
def boing(t,g=1): n=int(.4*SR); tt=np.arange(n)/SR; f=300+250*np.exp(-tt*9)*np.sin(2*np.pi*14*tt); put(t,np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt/0.12),g)
# hook growls
growl(0.2,0.9,0.9); growl(1.15,0.8,0.8); pop(2.1,0.5,300)
# clock ticks
for s,e in [(2.3,4.4)]: 
    for k,t in enumerate(np.arange(s,e,1.0)): tick(t,0.9,1800 if k%2==0 else 1500)
for k,t in enumerate(np.arange(17.0,27.2,0.17)): tick(t,0.5,1700+ (k%2)*300)  # fast forward
for k,t in enumerate(np.arange(27.4,34.1,1.0)): tick(t,1.0,1800 if k%2==0 else 1500)
for k,t in enumerate(np.arange(33.3,34.1,0.25)): tick(t,0.9)
# food pops
for t,f in [(8.25,700),(9.25,800),(10.1,900),(10.72,1000)]: pop(t,0.8,f); ding(t+0.04,f*2,0.3)
# bawal
boing(14.33,0.8); put(14.5,tone(180,0.3,0.003,0.1,(1,3,5))*0.5,0.6)
# reach grunts / tummy at 12.6
growl(13.0,0.5,0.6)
# footsteps for kid walking
for k,t in enumerate(np.arange(18.7,24.0,0.26)): step(t,0.5)
# sniffs
for t in [24.3,25.0,25.45,25.95,26.3]: sniff(t,0.9)
# countdown pings
for k in range(5): ding(31.5+0.36*k+0.0,880 if k<4 else 1320,0.7)
# gulp/nervous swallow at 29.6
pop(30.0,0.4,200)
# midnight
bell(34.22,1.0); bell(34.7,0.6)
for k,t in enumerate([34.4,34.75,35.1,35.5,36.1,36.8,37.6,38.5,39.1,39.8]): firework(t,0.8)
# chaos
crowd(34.45,1.5,0.5); crowd(35.4,3.2,0.9); whoosh(35.4,0.4,0.8); 
for t in [35.6,35.9,36.2,36.5,36.8,37.1,37.4]: clatter(t,0.8)
for t in [36.0,36.6,37.2]: whoosh(t,0.3,0.5)
for t in [37.65,37.8,37.95,38.1]: chomp(t,0.9)
# cheer
crowd(38.5,2.0,0.8); jingle(38.5,2.0,0.5); pop(38.5,0.9,400)
out=np.tanh(out*0.7)
mx=np.abs(out).max(); out=out/mx*0.9
pcm=(out*32767).astype(np.int16)
w=wave.open('/home/claude/nb/sfx/sfx.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
print("ok")
