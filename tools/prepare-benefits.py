"""Build four-frame sheets and reduced-motion stills from the supplied master."""
from pathlib import Path
import sys

import cv2
import numpy as np

output = Path(__file__).resolve().parents[1] / 'artifacts/prompt-lab/benefits-film/media'
output.mkdir(exist_ok=True)
source = cv2.VideoCapture(sys.argv[1])
assert source.get(cv2.CAP_PROP_FRAME_COUNT) == 240 and source.get(cv2.CAP_PROP_FPS) == 24
for sheet in range(60):
    frames = []
    for slot in range(4):
        ok, frame = source.read()
        assert ok
        index = sheet * 4 + slot
        if index in (0,120,239):
            still = cv2.resize(frame,(1920,1080),interpolation=cv2.INTER_AREA)
            assert cv2.imwrite(str(output / f'still-{index}.webp'), still, [cv2.IMWRITE_WEBP_QUALITY,94])
        frames.append(cv2.resize(frame,(1280,720),interpolation=cv2.INTER_AREA))
    pixels = np.vstack((np.hstack(frames[:2]), np.hstack(frames[2:])))
    assert cv2.imwrite(str(output / f'{sheet}.webp'),pixels,[cv2.IMWRITE_WEBP_QUALITY,87])
source.release()
