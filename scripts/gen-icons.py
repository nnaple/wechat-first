"""Generate 81x81 tabBar PNG icons with visible shapes."""

import struct
import zlib
import os

OUT = os.path.join(os.path.dirname(__file__), '..', 'miniprogram', 'assets', 'icons')
SIZE = 81

def create_png(pixels):
    """pixels: list of (r, g, b, a) rows, top to bottom, each row is list of tuples.
    Returns raw PNG bytes."""
    h = len(pixels)
    w = len(pixels[0])

    def make_ihdr():
        return struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0)

    def make_idat(raw):
        # raw: each row = filter byte (0) + w*4 bytes RGBA
        data = b''
        for row in raw:
            data += b'\x00' + row
        compressed = zlib.compress(data)
        return compressed

    def make_chunk(ctype, data):
        c = ctype + data
        return struct.pack('>I', len(data)) + c + struct.pack('>I', zlib.crc32(c) & 0xffffffff)

    # Build raw pixel rows
    raw_rows = []
    for row in pixels:
        raw_rows.append(b''.join(struct.pack('BBBB', r, g, b, a) for (r, g, b, a) in row))

    ihdr = make_ihdr()
    idat = make_idat(raw_rows)
    png = b'\x89PNG\r\n\x1a\n'
    png += make_chunk(b'IHDR', ihdr)
    png += make_chunk(b'IDAT', idat)
    png += make_chunk(b'IEND', b'')
    return png


def fill_pixels(color):
    """Create SIZE x SIZE pixels filled with a color (r,g,b,a)."""
    return [[color for _ in range(SIZE)] for _ in range(SIZE)]


def draw_circle(pixels, cx, cy, r, color):
    for y in range(max(0, cy-r), min(SIZE, cy+r+1)):
        for x in range(max(0, cx-r), min(SIZE, cx+r+1)):
            if (x-cx)**2 + (y-cy)**2 <= r**2:
                pixels[y][x] = color


def draw_rect(pixels, x1, y1, x2, y2, color):
    for y in range(max(0, y1), min(SIZE, y2+1)):
        for x in range(max(0, x1), min(SIZE, x2+1)):
            pixels[y][x] = color


def draw_triangle_up(pixels, cx, top_y, bottom_y, half_width, color):
    """Isosceles triangle pointing up."""
    for y in range(max(0, top_y), min(SIZE, bottom_y+1)):
        progress = (y - top_y) / max(1, bottom_y - top_y)
        hw = int(half_width * progress)
        for x in range(max(0, cx-hw), min(SIZE, cx+hw+1)):
            pixels[y][x] = color


def make_hall_icon(color):
    """Building/museum icon: building body + triangle roof."""
    pixels = fill_pixels((0, 0, 0, 0))
    cx = SIZE // 2
    # Roof: triangle
    draw_triangle_up(pixels, cx, 8, 32, 30, color)
    # Body: rectangle
    draw_rect(pixels, cx-22, 32, cx+22, 68, color)
    # Door
    draw_rect(pixels, cx-8, 42, cx+8, 68, (255, 255, 255, 255))
    # Columns (left and right of door)
    draw_rect(pixels, cx-22, 32, cx-13, 68, color)
    draw_rect(pixels, cx+13, 32, cx+22, 68, color)
    return pixels


def make_create_icon(color):
    """Plus sign inside circle."""
    pixels = fill_pixels((0, 0, 0, 0))
    cx, cy = SIZE // 2, SIZE // 2
    # Circle outline
    for y in range(SIZE):
        for x in range(SIZE):
            d2 = (x-cx)**2 + (y-cy)**2
            r_outer = 32
            r_inner = 26
            if r_inner**2 <= d2 <= r_outer**2:
                pixels[y][x] = color
    # Plus sign
    bar_w = 6
    draw_rect(pixels, cx-bar_w, cy-14, cx+bar_w, cy+14, color)
    draw_rect(pixels, cx-14, cy-bar_w, cx+14, cy+bar_w, color)
    return pixels


def make_mine_icon(color):
    """Person silhouette."""
    pixels = fill_pixels((0, 0, 0, 0))
    cx = SIZE // 2
    # Head circle
    draw_circle(pixels, cx, 22, 14, color)
    # Body: rounded rectangle
    draw_rect(pixels, cx-18, 40, cx+18, 72, color)
    # Shoulders (wider top)
    draw_circle(pixels, cx-18, 42, 10, color)
    draw_circle(pixels, cx+18, 42, 10, color)
    # Bottom corners
    draw_circle(pixels, cx-18, 68, 6, color)
    draw_circle(pixels, cx+18, 68, 6, color)
    return pixels


def save_icon(path, pixels):
    data = create_png(pixels)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'wb') as f:
        f.write(data)
    print(f"  {path} ({len(data)} bytes)")


INACTIVE = (0x94, 0xa3, 0xb8, 0xFF)   # #94a3b8 gray
ACTIVE   = (0x3b, 0x82, 0xf6, 0xFF)   # #3b82f6 blue

icons = [
    ('hall.png',        make_hall_icon(INACTIVE)),
    ('hall-active.png', make_hall_icon(ACTIVE)),
    ('create.png',        make_create_icon(INACTIVE)),
    ('create-active.png', make_create_icon(ACTIVE)),
    ('mine.png',          make_mine_icon(INACTIVE)),
    ('mine-active.png',   make_mine_icon(ACTIVE)),
]

print("Generating icons...")
for name, pixels in icons:
    save_icon(os.path.join(OUT, name), pixels)
print("Done!")
