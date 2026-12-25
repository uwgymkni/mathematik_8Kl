from PIL import Image
import numpy as np
for a in ('hell','dunkel'):
    im=Image.open(f'/home/claude/portal/welt/ufer_{a}.png').convert('RGB'); w,h=im.size
    # Ränder oben und unten in die Seitenfarbe führen
    A=np.asarray(im).astype('float32'); y=np.linspace(0,1,h)[:,None,None]; bg=np.array([11,24,38],'float32')
    m=np.clip(y/.10,0,1)*np.clip((1-y)/.10,0,1); m=m*m*(3-2*m); A=A*m+bg*(1-m)
    Image.fromarray(A.clip(0,255).astype('uint8')).save(f'{a}.webp',quality=82,method=6)
