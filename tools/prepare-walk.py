"""Bake optical flow into small, independently decodable groups for the home page."""
from pathlib import Path
import subprocess
import imageio_ffmpeg
import cv2
import numpy as np
from media_index import write_index

media = Path(__file__).resolve().parents[1]/'assets/inicio/media'
source = cv2.VideoCapture(str(media/'rochele-4k.mp4'))
width, height = 480, 540
flow = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
grid = np.indices((height,width),np.float32)[::-1].transpose(1,2,0)
def gray(image):
    return cv2.cvtColor(cv2.resize(image,(width//2,height//2),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY)

def halfway(image,a,b):
    # Flow is measured at half resolution, matching the half-frame displacement.
    delta=cv2.resize(flow.calc(a,b,None),(width,height))
    return cv2.remap(image,grid-delta,None,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)

def read(index):
    ok, frame = source.read()
    assert ok
    return cv2.resize(frame[:,960:2880], (width,height), interpolation=cv2.INTER_AREA)

command=[imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-y','-f','rawvideo',
         '-pix_fmt','bgr24','-s',f'{width}x{height}','-framerate','48','-i','-',
         '-an','-c:v','libx264','-preset','slow','-crf','27.5','-pix_fmt','yuv420p',
         '-bf','0','-g','16','-sc_threshold','0','-movflags','+faststart',str(media/'giro.mp4')]
with subprocess.Popen(command,stdin=subprocess.PIPE) as encoder:
    prev=read(0)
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
write_index(media/'giro.mp4', group=16)
subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-y','-i',str(media/'giro.mp4'),
                '-frames:v','96','-c','copy','-movflags','+faststart',str(media/'pasos.mp4')],check=True)
write_index(media/'pasos.mp4',96,group=16)
