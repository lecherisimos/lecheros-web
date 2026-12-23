"""uv run --with av --with imageio-ffmpeg tools/prepare-light.py"""
import subprocess
from pathlib import Path
import imageio_ffmpeg
from media_index import write_index

root = Path(__file__).resolve().parents[1]
home = root / 'assets/inicio/media'
benefits = root / 'beneficios/media'

def encode(source, destination, *args):
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-loglevel', 'error', '-y',
                    '-i', str(source), *args, str(destination)], check=True)

video = ['-an', '-c:v', 'libx264', '-preset', 'slow', '-movflags', '+faststart']
crop = 'crop=1920:2160,scale=960:1080:flags=lanczos'
encode(home/'rochele-4k.mp4', home/'detalle.mp4', '-vf', crop, *video, '-crf', '22', '-g', '16')
encode(home/'rochele-4k.mp4', home/'entrada.webp', '-vf', crop, '-frames:v', '1', '-quality', '93')
encode(benefits/'recorrido.mp4', benefits/'movil.mp4', '-vf', 'scale=576:480:flags=lanczos',
       *video, '-crf', '23', '-bf', '0', '-g', '8', '-sc_threshold', '0')
write_index(benefits/'movil.mp4')
images = root/'artifacts/brand-kit/img'
for path in [images/'mascot-malote-3.jpg', *images.glob('avatar-*.jpg')]:
    encode(path, home/(path.stem+'.webp'), '-vf', 'scale=640:-2:flags=lanczos', '-quality', '86')
