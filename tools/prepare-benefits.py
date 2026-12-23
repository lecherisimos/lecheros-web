"""Reframe the 24 fps master and bake intermediate frames into a web MP4."""
from pathlib import Path
import sys
import subprocess
import imageio_ffmpeg
import av
import json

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
# Keep the carton, splash and glass inside a single 6:5 frame.
width, height = 1200, 1000
def read(index):
    ok,frame=source.read()
    assert ok and frame.shape[:2]==(2160,3840)
    singular(frame,index)
    return cv2.resize(frame[:,768:3360],(width,height),interpolation=cv2.INTER_AREA)

flow = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
grid = np.indices((height,width),np.float32)[::-1].transpose(1,2,0)
def gray(image):
    return cv2.cvtColor(cv2.resize(image,(width//2,height//2),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY)

def halfway(image,a,b):
    # Flow is measured at half resolution, matching the half-frame displacement.
    delta=cv2.resize(flow.calc(a,b,None),(width,height))
    return cv2.remap(image,grid-delta,None,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)

command=[imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-y','-f','rawvideo',
         '-pix_fmt','bgr24','-s',f'{width}x{height}','-framerate','48','-i','-',
         '-an','-c:v','libx264','-preset','slow','-crf','23','-pix_fmt','yuv420p',
         '-vf','scale=960:800:flags=lanczos','-bf','0','-g','8','-sc_threshold','0',
         '-movflags','+faststart',str(output/'recorrido.mp4')]
with subprocess.Popen(command,stdin=subprocess.PIPE) as encoder:
    prev=read(0)
    assert cv2.imwrite(str(output/'portada.webp'),prev,[cv2.IMWRITE_WEBP_QUALITY,91])
    a=gray(prev)
    for index in range(1,240):
        frame=read(index)
        b=gray(frame)
        mid=cv2.addWeighted(halfway(prev,a,b),.5,halfway(frame,b,a),.5,0)
        encoder.stdin.write(prev.tobytes())
        encoder.stdin.write(mid.tobytes())
        prev,a=frame,b
    encoder.stdin.write(prev.tobytes()*2)
source.release()
if encoder.returncode:
    raise SystemExit(encoder.returncode)

# Index byte ranges in presentation order. With no B-frames each group
# can be decoded independently, from its first frame, even on reverse scroll.
with av.open(str(output/'recorrido.mp4')) as container:
    stream = container.streams.video[0]
    config = stream.codec_context.extradata
    packets = [p for p in container.demux(stream) if p.size]
    assert len(packets)==480 and all(p.is_keyframe==(i%8==0) for i,p in enumerate(packets))
    assert all(a.pos+a.size==b.pos for a,b in zip(packets,packets[1:]))
    info = dict(codec='avc1.'+config[1:4].hex(),description=list(config),group=8,
                offsets=[p.pos for p in packets]+[packets[-1].pos+packets[-1].size])
    (output/'recorrido.json').write_text(json.dumps(info,separators=(',', ':'))+'\n')
