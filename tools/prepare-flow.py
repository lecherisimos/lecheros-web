"""Motion fields for the 240 frames exported by prepare-benefits.py."""
from pathlib import Path
import numpy as np
import cv2 as cv

root = Path(__file__).resolve().parents[1] / 'beneficios/media'
flow = cv.DISOpticalFlow_create(cv.DISOPTICAL_FLOW_PRESET_MEDIUM)
atlas = np.full((15*72,32*128,3),128,np.uint8)
for n in range(240):
    if n%4 == 0:
        sheet = cv.imread(str(root / f'{n//4}.webp'), cv.IMREAD_GRAYSCALE)
    x,y = n%2*1280,n%4//2*720
    frame = cv.resize(sheet[y:y+720,x:x+1280], (384,216), interpolation=cv.INTER_AREA)
    if n:
        row, col = divmod(n-1,16)
        for i,(a,b) in enumerate(((prev,frame),(frame,prev))):
            f = cv.resize(flow.calc(a,b,None),(128,72),interpolation=cv.INTER_AREA)
            x,y = (2*col+i)*128,row*72
            atlas[y:y+72,x:x+128,2:0:-1] = np.clip(np.rint(f*4)+128,0,255)
    prev = frame
cv.imwrite(str(root/'motion.png'),atlas,[cv.IMWRITE_PNG_COMPRESSION,9])
