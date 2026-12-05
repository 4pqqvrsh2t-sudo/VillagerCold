"""Converts an Aseprite (.ase) file's first frame to a 16x16 RGBA pixel list (RGBA or indexed colour)."""
import struct, zlib, sys
def read_ase(path):
    d = open(path, 'rb').read()
    w, h, depth = struct.unpack_from('<HHH', d, 8)
    _, _, _, = None, None, None
    trans = d[28]
    pos = 128
    fsize, magic, oldn = struct.unpack_from('<IHH', d, pos)
    nchunks = struct.unpack_from('<I', d, pos + 12)[0] or oldn
    p = pos + 16
    pal = {}
    img = [(0, 0, 0, 0)] * (w * h)
    for _ in range(nchunks):
        size, ctype = struct.unpack_from('<IH', d, p)
        body = d[p + 6:p + size]
        if ctype == 0x2019:
            n, first, last = struct.unpack_from('<III', body, 0)
            q = 20
            for i in range(first, last + 1):
                flags, r, g, b, a = struct.unpack_from('<HBBBB', body, q); q += 6
                if flags & 1:
                    ln = struct.unpack_from('<H', body, q)[0]; q += 2 + ln
                pal[i] = (r, g, b, a)
        elif ctype == 0x2005:
            layer, x, y, op, ct = struct.unpack_from('<HhhBH', body, 0)
            if ct in (0, 2):
                cw, ch = struct.unpack_from('<HH', body, 16)
                raw = body[20:]
                if ct == 2: raw = zlib.decompress(raw)
                bpp = depth // 8
                for j in range(ch):
                    for i in range(cw):
                        o = (j * cw + i) * bpp
                        if depth == 32: c = tuple(raw[o:o + 4])
                        elif depth == 8:
                            k = raw[o]; c = (0, 0, 0, 0) if k == trans else pal.get(k, (0, 0, 0, 0))
                        else: c = (raw[o], raw[o], raw[o], raw[o + 1])
                        X, Y = x + i, y + j
                        if 0 <= X < w and 0 <= Y < h and c[3]: img[Y * w + X] = c
        p += size
    return w, h, img
if __name__ == '__main__':
    import gen_vaccine as gv
    w, h, px = read_ase(sys.argv[1]); gv.write_png(sys.argv[2], w, h, px); print(w, h)
