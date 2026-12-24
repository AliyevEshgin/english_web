"""Draw the three practice pictures from one photo of the village.

  pip install pillow numpy scipy
  python tools/make_village_art.py path/to/photo.png

The photo itself stays out of the repository. Change a color below and run
again. The pictures are saved without the photo's location or camera data.
"""
from io import BytesIO
from pathlib import Path
import sys
import numpy as np
from PIL import Image, ImageCms, ImageDraw, ImageOps
from scipy.ndimage import gaussian_filter, median_filter

# crop: left, right and bottom edge as fractions of the photo.
# sun: center x, center y and radius as fractions of the picture's width.
scenes = {
    'easy': dict(crop=(0, 1, .682), sun=(.37, .150, .034), birds=(.46, .130),
        sky='#fdf8e8', haze='#f3efcf', sunColor='#ee7a35',
        ink='#173f2f', shade='#3f7a45', plants='#86ae52', earth='#d9c67c', light='#f4ebb4'),
    'medium': dict(crop=(0, .47, .640), sun=(.62, .165, .046), birds=(.17, .12),
        sky='#fff3dc', haze='#fbd3a0', sunColor='#e4572a',
        ink='#5a2a1c', shade='#b4552b', plants='#d98a3f', earth='#f0ae62', light='#ffe0a6'),
    'hard': dict(crop=(.46, 1, .612), sun=(.845, .125, .026), birds=(.07, .135),
        sky='#f1ecf6', haze='#d9cbe8', sunColor='#fffdf4',
        ink='#2b2350', shade='#5a4a8c', plants='#8674b4', earth='#bda3cc', light='#ecd9e6'),
}
width, height, scale = 1200, 480, 2

def rgb(color):
    return np.array([int(color[i:i+2], 16) for i in (1, 3, 5)], np.float32)

def mix(a, b, amount):
    return a+(b-a)*amount[..., None]

def step(low, high, value):
    t = np.clip((value-low)/(high-low), 0, 1)
    return t*t*(3-2*t)

def open_photo(path):
    photo = ImageOps.exif_transpose(Image.open(path))
    profile = photo.info.get('icc_profile')
    photo = photo.convert('RGB')
    if profile:
        photo = ImageCms.profileToProfile(photo, ImageCms.ImageCmsProfile(BytesIO(profile)), ImageCms.createProfile('sRGB'))
    return photo

def draw(photo, s):
    W, H = width*scale, height*scale
    left, right, bottom = s['crop'][0]*photo.width, s['crop'][1]*photo.width, s['crop'][2]*photo.height
    top = bottom-(right-left)*H/W
    p = np.asarray(photo.resize((W, H), Image.LANCZOS, box=(left, top, right, bottom)), np.float32)
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)

    # The sky ends at the first row in each column that is dark or not blue.
    blue = gaussian_filter(p[..., 2]-p[..., 1], 1.5)
    bright = gaussian_filter(p[..., 1], 1.5)
    ridge = median_filter(np.argmax((blue < 8) | (bright < 125), axis=0), 9)
    ground = step(-1, 1, y-ridge)

    # Even out the light, then turn darkness into engraved lines.
    tone = p@np.array([.3, .59, .11], np.float32)/255
    broad = gaussian_filter(tone, 60)
    tone = np.clip(.5+(tone-broad)*1.5+(broad-broad[ground > .5].mean())*1.1, 0, 1)
    soft = gaussian_filter(tone, 2.2)
    form = gaussian_filter(tone, 14)
    line = np.abs((y+form*70+x*.12)/11 % 1-.5)*2
    hatch = step(-.12, .12, (1-soft)*1.3-.42-line)
    edge = step(.012, .05, gaussian_filter(tone, 5)-gaussian_filter(tone, 1.6))
    outline = np.exp(-((y-ridge-2)/2.6)**2)
    ink = np.maximum(np.maximum(hatch*.55, edge*.7), outline*.9)

    green = step(2, 26, gaussian_filter(p[..., 1]-p[..., 0], 3))
    color = mix(rgb(s['earth']), rgb(s['plants']), green)
    color = mix(color, rgb(s['shade']), step(.5, .2, soft)*.8)
    color = mix(color, rgb(s['light']), step(.55, .85, soft)*.75)
    color = mix(color, rgb(s['ink']), ink)

    # A plain sky with a few broken lines, a sun or moon, and birds.
    sky = mix(rgb(s['sky']), rgb(s['haze']), step(.1, .55, y/H))
    dash = np.sin(x/90+np.floor(y/12)*2.4)+np.sin(x/37+np.floor(y/12)*5.1)
    rows = np.abs(y % 12-6) < 1.1
    sky = mix(sky, rgb(s['ink']), rows*step(1.2, 1.4, dash)*step(.3, .5, y/H)*.2)
    cx, cy, r = (v*W for v in s['sun'])
    disc = step(1, -1, np.hypot(x-cx, y-cy)-r)
    etched = (y % 8 < 1.6)*(y > cy-r*.4)
    sky = mix(sky, mix(np.broadcast_to(rgb(s['sunColor']), sky.shape), rgb(s['haze']), etched*.55), disc)
    image = Image.fromarray(mix(sky, color, ground).clip(0, 255).astype(np.uint8))
    pen = ImageDraw.Draw(image)
    bx, by = (v*W for v in s['birds'])
    for dx, dy, size in ((0, 0, 17), (62, -26, 15), (118, -34, 13), (170, -62, 12)):
        a, b = bx+dx, by+dy
        pen.line([(a-size, b-size*.45), (a-size*.4, b-size*.5), (a, b), (a+size*.5, b-size*.6), (a+size, b-size*.5)], fill=s['ink'], width=4, joint='curve')
    return image.resize((width, height), Image.LANCZOS)

if __name__ == '__main__':
    photo = open_photo(sys.argv[1])
    folder = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(__file__).resolve().parent.parent/'assets'
    for name, scene in scenes.items():
        target = folder/f'village-{name}.webp'
        draw(photo, scene).save(target, quality=80, method=6)
        print(target, target.stat().st_size//1024, 'KB')
