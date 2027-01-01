"""점 그림(한 점 = 4×4 픽셀)을 원래 점 크기로 되돌린 뒤 Real-ESRGAN anime 모델로 4배 복원한다.
준비: pip install torch pillow numpy
      https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.2.4/RealESRGAN_x4plus_anime_6B.pth 를 이 폴더에 받는다.
실행: 저장소 맨 위에서  python3 tools/restore_images.py   →  out/*.png
"""
import torch,torch.nn as nn,torch.nn.functional as F,numpy as np,glob,os,sys,time
from PIL import Image
class RDB(nn.Module):
    def __init__(s,n=64,g=32):
        super().__init__()
        for i in range(5): setattr(s,f'conv{i+1}',nn.Conv2d(n+g*i,g if i<4 else n,3,1,1))
    def forward(s,x):
        f=[x]
        for i in range(4): f.append(F.leaky_relu(getattr(s,f'conv{i+1}')(torch.cat(f,1)),.2))
        return s.conv5(torch.cat(f,1))*.2+x
class RRDB(nn.Module):
    def __init__(s):
        super().__init__(); s.rdb1,s.rdb2,s.rdb3=RDB(),RDB(),RDB()
    def forward(s,x): return s.rdb3(s.rdb2(s.rdb1(x)))*.2+x
class Net(nn.Module):
    def __init__(s):
        super().__init__(); c=lambda a,b:nn.Conv2d(a,b,3,1,1)
        s.conv_first=c(3,64); s.body=nn.Sequential(*[RRDB() for _ in range(6)]); s.conv_body=c(64,64)
        s.conv_up1=c(64,64); s.conv_up2=c(64,64); s.conv_hr=c(64,64); s.conv_last=c(64,3)
    def forward(s,x):
        l=lambda t:F.leaky_relu(t,.2); f=s.conv_first(x); f=f+s.conv_body(s.body(f))
        f=l(s.conv_up1(F.interpolate(f,scale_factor=2))); f=l(s.conv_up2(F.interpolate(f,scale_factor=2)))
        return s.conv_last(l(s.conv_hr(f)))
n=Net(); n.load_state_dict(torch.load(os.path.join(os.path.dirname(os.path.abspath(__file__)),'RealESRGAN_x4plus_anime_6B.pth'),weights_only=True)['params_ema']); n.eval()
def up(im):
    x=torch.from_numpy(np.asarray(im.convert('RGB')).copy()).permute(2,0,1)[None].float()/255
    x=F.pad(x,(8,8,8,8),mode='reflect')
    with torch.no_grad(): y=n(x)[0].clamp(0,1)
    y=y[:,32:-32,32:-32]
    return Image.fromarray((y.permute(1,2,0).numpy()*255).round().astype('uint8'))
os.makedirs('out',exist_ok=True)
for f in sorted(glob.glob('assets/v2_src/*.png')):
    t=time.time(); im=Image.open(f).convert('RGB'); s=im.resize((im.width//4,im.height//4),Image.NEAREST)
    o=up(s); o.save('out/'+os.path.basename(f)); print(os.path.basename(f),o.size,round(time.time()-t,1),flush=True)
