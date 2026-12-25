"""Generate DataFix brand assets into public/: og-image.png, icon-512/192.png,
apple-touch-icon.png, favicon.ico. Run: python scripts/generate-brand-assets.py"""
import os
from PIL import Image, ImageDraw, ImageFont

OUT = os.path.join(os.path.dirname(__file__), '..', 'public')
FONT_DIR = r'C:\Windows\Fonts'

def font(size, bold=True):
    name = 'arialbd.ttf' if bold else 'arial.ttf'
    path = os.path.join(FONT_DIR, name)
    if os.path.exists(path):
        return ImageFont.truetype(path, size)
    return ImageFont.load_default()

BLUE_TOP = (37, 99, 235)
BLUE_BOTTOM = (23, 37, 84)

def gradient(w, h):
    img = Image.new('RGB', (w, h), BLUE_TOP)
    px = img.load()
    for y in range(h):
        t = y / max(h - 1, 1)
        c = tuple(int(BLUE_TOP[i] + (BLUE_BOTTOM[i] - BLUE_TOP[i]) * t) for i in range(3))
        for x in range(w):
            px[x, y] = c
    return img

def draw_icon(size, full_bleed=False):
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if full_bleed:
        d.rectangle([0, 0, size, size], fill=(37, 99, 235, 255))
        d.rounded_rectangle([0, 0, size, size], radius=size // 4, fill=(37, 99, 235, 255))
    else:
        m = int(size * 0.06)
        d.rounded_rectangle([m, m, size - m, size - m], radius=int(size * 0.22), fill=(37, 99, 235, 255))
    f = font(int(size * 0.58), bold=True)
    text = 'D'
    bbox = d.textbbox((0, 0), text, font=f)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    d.text(((size - tw) / 2 - bbox[0], (size - th) / 2 - bbox[1]), text, font=f, fill=(255, 255, 255, 255))
    return img

def draw_og():
    w, h = 1200, 630
    img = gradient(w, h).convert('RGBA')
    overlay = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    od.ellipse([w - 420, -260, w + 220, 380], fill=(96, 165, 250, 70))
    od.ellipse([w - 180, 300, w + 420, 900], fill=(147, 197, 253, 50))
    od.ellipse([-220, h - 260, 260, h + 220], fill=(59, 130, 246, 60))
    img = Image.alpha_composite(img, overlay)
    d = ImageDraw.Draw(img)

    # logo tile + wordmark
    tile = draw_icon(112)
    img.alpha_composite(tile, (80, 72))
    d = ImageDraw.Draw(img)
    d.text((212, 88), 'DataFix', font=font(64, True), fill=(255, 255, 255, 255))

    d.text((80, 230), 'Clean. Convert. Validate. Import.', font=font(52, True), fill=(191, 219, 254, 255))
    d.text((80, 310), 'Free CSV & Excel tools in your browser', font=font(42, True), fill=(255, 255, 255, 255))
    d.text((80, 372), 'No upload - No sign-up - Your files stay on your device', font=font(30, False), fill=(219, 234, 254, 255))

    chips = ['CSV Cleaner', 'Remove Duplicates', 'CSV to Excel', 'Compare CSV Files']
    x = 80
    for label in chips:
        f = font(26, True)
        tw = d.textlength(label, font=f)
        pad = 22
        d.rounded_rectangle([x, 470, x + tw + pad * 2, 524], radius=27, outline=(255, 255, 255, 160), width=2)
        d.text((x + pad, 483), label, font=f, fill=(255, 255, 255, 255))
        x += tw + pad * 2 + 16

    d.text((80, 560), 'datafix.kannada.life', font=font(28, True), fill=(147, 197, 253, 255))
    return img.convert('RGB')

def main():
    os.makedirs(OUT, exist_ok=True)
    draw_og().save(os.path.join(OUT, 'og-image.png'), optimize=True)
    icon512 = draw_icon(512)
    icon512.save(os.path.join(OUT, 'icon-512.png'), optimize=True)
    icon512.resize((192, 192), Image.LANCZOS).save(os.path.join(OUT, 'icon-192.png'), optimize=True)
    draw_icon(180, full_bleed=True).save(os.path.join(OUT, 'apple-touch-icon.png'), optimize=True)
    icon512.save(os.path.join(OUT, 'favicon.ico'), format='ICO', sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
    print('brand assets written to public/')

if __name__ == '__main__':
    main()
