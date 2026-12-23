"""Build four-frame sheets and reduced-motion stills from the supplied master."""
from pathlib import Path
import sys

import cv2
import numpy as np

# Track the final glyph on the moving carton in the December 23 master.
# Keyframes describe its center in the 1280 x 720 reference space.
keys = np.array([(0,733,274),(10,734,287),(20,734,314),(30,732,324),
                 (35,732,319),(40,752,296),(45,781,279),(50,807,281),
                 (55,830,290),(60,853,293),(65,871,280),(70,889,245),
                 (75,906,190),(80,923,121),(83,932,75),(84,939,44),
                 (86,946,11),(87,949,-6)])

def singular(frame,index):
    if index>87:
        return
    scale = frame.shape[1]/1280
    x,y = [np.interp(index,keys[:,0],keys[:,k])*scale for k in (1,2)]
    r = round(32*scale)
    left,top = round(x)-r,max(0,round(y)-r)
    region = frame[top:round(y)+r,left:round(x)+r]
    _,labels,stats,centers = cv2.connectedComponentsWithStats(
        cv2.inRange(region,(160,155,155),(255,255,255)))
    distances = np.linalg.norm(centers[1:]-[x-left,y-top],axis=1)
    i = distances.argmin()+1
    assert distances[i-1] < 12*scale and stats[i,2] < 36*scale, (index,stats[i])
    mask = (labels==i).astype(np.uint8)
    nearby = ((labels!=0)&(labels!=i)).astype(np.uint8)
    mask = cv2.dilate(mask,None,iterations=round(3*scale))
    mask[cv2.dilate(nearby,None,iterations=round(.7*scale))!=0]=0
    region[:] = cv2.inpaint(region,mask,round(3*scale),cv2.INPAINT_NS)

output = Path(__file__).resolve().parents[1] / 'beneficios/media'
output.mkdir(exist_ok=True)
source = cv2.VideoCapture(sys.argv[1])
assert source.get(cv2.CAP_PROP_FRAME_COUNT) == 240 and source.get(cv2.CAP_PROP_FPS) == 24
for sheet in range(60):
    frames = []
    for slot in range(4):
        ok, frame = source.read()
        assert ok
        index = sheet * 4 + slot
        singular(frame,index)
        if index in (0,120,239):
            still = cv2.resize(frame,(1920,1080),interpolation=cv2.INTER_AREA)
            assert cv2.imwrite(str(output / f'still-{index}.webp'), still, [cv2.IMWRITE_WEBP_QUALITY,94])
        frames.append(cv2.resize(frame,(1280,720),interpolation=cv2.INTER_AREA))
    pixels = np.vstack((np.hstack(frames[:2]), np.hstack(frames[2:])))
    assert cv2.imwrite(str(output / f'{sheet}.webp'),pixels,[cv2.IMWRITE_WEBP_QUALITY,87])
source.release()
