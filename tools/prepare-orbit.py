"""Regenerate the scroll atlases from the original 24 fps MP4.
Run with uv run --with opencv-python-headless tools/prepare-orbit.py
"""
from pathlib import Path
import cv2 as cv
import numpy as np

media = Path(__file__).resolve().parents[1] / "artifacts/prompt-lab/novu/media"
source = cv.VideoCapture(str(media / "rochele-4k.mp4"))
assert source.isOpened() and source.get(cv.CAP_PROP_FRAME_COUNT) == 240
assert source.get(cv.CAP_PROP_FPS) == 24
folder = media / "scroll"
folder.mkdir(exist_ok=True)
# 16 frames per sheet. Crop just the unused studio walls.
sheet = np.empty((2160, 1920, 3), np.uint8)
# Store forward and backward displacement maps side by side in a lossless PNG.
vectors = np.full((15*108, 16*192, 3), 128, np.uint8)
flow = cv.DISOpticalFlow_create(cv.DISOPTICAL_FLOW_PRESET_MEDIUM)
flow.setFinestScale(0)
previous = None
for n in range(240):
    ok, image = source.read()
    assert ok
    crop = image[:, 960:2880]
    frame = cv.resize(crop, (480, 540), interpolation=cv.INTER_AREA)
    y, x = divmod(n % 16, 4)
    sheet[y*540:(y+1)*540, x*480:(x+1)*480] = frame
    if n % 16 == 15:
        assert cv.imwrite(str(folder / f"{n//16}.webp"), sheet, [cv.IMWRITE_WEBP_QUALITY, 91])
    gray = cv.cvtColor(cv.resize(frame, (288,324), interpolation=cv.INTER_AREA), cv.COLOR_BGR2GRAY)
    if previous is not None:
        y, x = divmod(n-1, 16)
        for offset, (a,b) in enumerate(((previous,gray), (gray,previous))):
            field = flow.calc(a,b,None)
            small = cv.resize(field, (96,108), interpolation=cv.INTER_AREA)
            start = x*192+offset*96
            vectors[y*108:(y+1)*108, start:start+96, 2:0:-1] = np.clip(np.rint(small*6)+128,0,255)
    previous = gray
source.release()
assert cv.imwrite(str(folder / 'motion.png'), vectors, [cv.IMWRITE_PNG_COMPRESSION,9])
