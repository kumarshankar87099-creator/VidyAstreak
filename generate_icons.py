#!/usr/bin/env python3
"""Generate crisp studio-grade VidyaStreak PNG icons (stdlib only)."""
import math
import os
import struct
import zlib

ROOT = os.path.dirname(os.path.abspath(__file__))


def write_png(path, w, h, rgba_bytes):
    def chunk(tag, data):
        return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', zlib.crc32(tag + data) & 0xFFFFFFFF)

    raw = bytearray()
    stride = w * 4
    for y in range(h):
        raw.append(0)
        raw.extend(rgba_bytes[y * stride:(y + 1) * stride])

    ihdr = struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0)
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', ihdr) + chunk(b'IDAT', zlib.compress(bytes(raw), 9)) + chunk(b'IEND', b'')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'wb') as f:
        f.write(png)


def clamp(v, lo=0.0, hi=1.0):
    return lo if v < lo else (hi if v > hi else v)


def lerp(a, b, t):
    return a + (b - a) * t


def blend(dst, sr, sg, sb, sa):
    da = dst[3]
    out_a = sa + da * (1.0 - sa)
    if out_a <= 1e-6:
        return [0.0, 0.0, 0.0, 0.0]
    return [
        (sr * sa + dst[0] * da * (1.0 - sa)) / out_a,
        (sg * sa + dst[1] * da * (1.0 - sa)) / out_a,
        (sb * sa + dst[2] * da * (1.0 - sa)) / out_a,
        out_a,
    ]


def rounded_rect_sdf(x, y, cx, cy, hw, hh, r):
    dx = abs(x - cx) - hw + r
    dy = abs(y - cy) - hh + r
    return math.hypot(max(dx, 0.0), max(dy, 0.0)) + min(max(dx, dy), 0.0) - r


def smooth_teardrop_sdf(u, v, cx, cy_bottom, height, width):
    """Exact smooth teardrop SDF: round bottom, pointed smooth tip, zero hard cuts."""
    # Map so t=0 is round bottom, t=1 is tip
    y = (cy_bottom - v) / height
    x = (u - cx) / width
    if y <= 0.0:
        # Lower hemisphere centered at (0, 0) with radius 0.5
        return (math.hypot(x, y) - 0.5) * width
    if y >= 1.0:
        return math.hypot(x, (y - 1.0) * (height / width)) * width
    # Smooth half-width profile: 0.5 at y=0, gently bulges near 0.18, tapers to 0 at y=1
    t = y
    profile = 0.5 * ((1.0 - t) ** 1.15) * (1.0 + 0.55 * math.sin(t * math.pi))
    # Distance to edge approx scaled
    return (abs(x) - profile) * width


def render_icon(size, rounded=True):
    buf = bytearray(size * size * 4)
    aa = 1.8 / size
    for py in range(size):
        v = (py + 0.5) / size
        for px in range(size):
            u = (px + 0.5) / size

            if rounded:
                d_bg = rounded_rect_sdf(u, v, 0.5, 0.5, 0.48, 0.48, 0.22)
                alpha_bg = clamp(0.5 - d_bg / aa)
            else:
                alpha_bg = 1.0

            if alpha_bg <= 0.002:
                continue

            # Rich Indigo -> Royal Violet gradient
            t = clamp(u * 0.45 + v * 0.55)
            br = lerp(0.28, 0.49, t)
            bg = lerp(0.25, 0.22, t)
            bb = lerp(0.88, 0.94, t)

            # Soft radial warm halo behind flame
            glow = math.exp(-(((u - 0.5) ** 2 + (v - 0.42) ** 2) / 0.068))
            br = clamp(br + glow * 0.20)
            bg = clamp(bg + glow * 0.08)
            bb = clamp(bb - glow * 0.08)

            # Subtle inner top sheen
            sheen = clamp((0.45 - v) * 0.5) * 0.10
            br = clamp(br + sheen)
            bg = clamp(bg + sheen)
            bb = clamp(bb + sheen * 0.6)

            col = [br, bg, bb, alpha_bg]

            # Outer flame teardrop
            d_f1 = smooth_teardrop_sdf(u, v, 0.5, 0.49, 0.34, 0.31)
            a_f1 = clamp(0.5 - d_f1 / aa)
            if a_f1 > 0.005:
                ft = clamp((0.63 - v) / 0.48)
                if ft < 0.5:
                    k = ft / 0.5
                    fr, fg, fb = lerp(0.93, 0.98, k), lerp(0.24, 0.48, k), lerp(0.24, 0.08, k)
                else:
                    k = (ft - 0.5) / 0.5
                    fr, fg, fb = lerp(0.98, 1.0, k), lerp(0.48, 0.89, k), lerp(0.08, 0.28, k)
                col = blend(col, fr, fg, fb, a_f1 * alpha_bg)

            # Inner bright core teardrop
            d_f2 = smooth_teardrop_sdf(u, v, 0.5, 0.51, 0.21, 0.155)
            a_f2 = clamp(0.5 - d_f2 / aa)
            if a_f2 > 0.005:
                col = blend(col, 1.0, 0.97, 0.76, a_f2 * 0.96 * alpha_bg)

            # Open book: two crisp gently curved rounded pages + clean center gap
            dx_mid = abs(u - 0.5)
            if 0.012 <= dx_mid <= 0.315:
                # Smooth parabolic arch along each page
                p = (dx_mid - 0.012) / 0.295
                arch = -0.022 * math.sin(clamp(p) * math.pi)
                # Shadow underneath book
                d_sh = rounded_rect_sdf(u, v, 0.5, 0.818 + arch * 0.6, 0.31, 0.018, 0.016)
                a_sh = clamp(0.5 - d_sh / (aa * 3.0)) * 0.25
                if a_sh > 0.005:
                    col = blend(col, 0.08, 0.06, 0.22, a_sh * alpha_bg)

                cy_page = 0.755 + arch
                cx_page = 0.5 + (0.160 if u >= 0.5 else -0.160)
                d_page = rounded_rect_sdf(u, v, cx_page, cy_page, 0.145, 0.056, 0.018)
                a_page = clamp(0.5 - d_page / aa)
                if a_page > 0.005:
                    shade = lerp(0.92, 1.0, clamp((v - 0.69) / 0.12))
                    col = blend(col, 0.99 * shade, 0.99 * shade, 1.0 * shade, a_page * alpha_bg)

            idx = (py * size + px) * 4
            buf[idx] = int(clamp(col[0]) * 255)
            buf[idx + 1] = int(clamp(col[1]) * 255)
            buf[idx + 2] = int(clamp(col[2]) * 255)
            buf[idx + 3] = int(clamp(col[3]) * 255)
    return bytes(buf)


def main():
    targets = [
        ('android/res/mipmap-mdpi/ic_launcher.png', 48, True),
        ('android/res/mipmap-hdpi/ic_launcher.png', 72, True),
        ('android/res/mipmap-xhdpi/ic_launcher.png', 96, True),
        ('android/res/mipmap-xxhdpi/ic_launcher.png', 144, True),
        ('android/res/mipmap-xxxhdpi/ic_launcher.png', 192, True),
        ('icon-192.png', 192, True),
        ('icon-512.png', 512, True),
        ('apple-touch-icon.png', 180, False),
    ]
    for rel, sz, rnd in targets:
        data = render_icon(sz, rounded=rnd)
        write_png(os.path.join(ROOT, rel), sz, sz, data)
        print(f'Generated {rel} ({sz}x{sz})')


if __name__ == '__main__':
    main()
