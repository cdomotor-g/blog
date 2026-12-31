# Crops, scales and lines up the three pictures. Nothing in them is redrawn.
import sys,math,json,os
from PIL import Image
D=sys.argv[1]+'/avatar-';OUT=sys.argv[2]
EYES={'suit':((365.5,161.5),(424,161.5)),'workshop':((396,134),(457,135.5)),'grease':((443,150),(517,145.5))}
F={'grease':'grease-monkey'};N=256;K=2.35;DROP=.42
sp=Image.new('RGB',(N*3,N));meta={}
for i,(n,(a,b)) in enumerate(EYES.items()):
    im=Image.open(D+F.get(n,n)+'.png').convert('RGB');d=math.hypot(b[0]-a[0],b[1]-a[1]);t=math.atan2(b[1]-a[1],b[0]-a[0]);R=K*d
    ex,ey=(a[0]+b[0])/2,(a[1]+b[1])/2;cx=ex-math.sin(t)*DROP*d;cy=ey+math.cos(t)*DROP*d
    S=N*3;k=2*R/S;c,s=math.cos(t)*k,math.sin(t)*k   # out px -> source px, eyes level and always in the same place
    q=im.transform((S,S),Image.AFFINE,(c,-s,cx-(c-s)*S/2,s,c,cy-(s+c)*S/2),Image.BICUBIC).resize((N,N),Image.LANCZOS)
    sp.paste(q,(i*N,0));meta[n]=[round(v,4) for v in(cx/1402,cy/1402,R/1402,t)]
sp.save(OUT+'/faces.webp',quality=84,method=6);sp.save('faces.png')
for n,w in(('workshop',1080),('grease',1080)):
    im=Image.open(D+F.get(n,n)+'.png').convert('RGB');im.resize((w,round(w*1122/1402)),Image.LANCZOS).save(f'{OUT}/{n}.webp',quality=66,method=6)
Image.open(D+'suit.png').convert('RGB').crop((0,16,504,716)).save(OUT+'/suit.webp',quality=80,method=6)
print(json.dumps(meta));[print(f,os.path.getsize(OUT+'/'+f)//1024,'KB') for f in sorted(os.listdir(OUT))]
