#!/usr/bin/env python3
"""
Puts the current version of the app inside the Windows installer, so that a new computer starts on it.

    python3 tools/installer.py          (after "node tools/app.mjs pack"; takes a few minutes and about 2 GB of memory)

The installer (Archive-Setup.part0 + .part1) is an NSIS program followed by one LZMA stream: its instructions, then the
files. Only the app is replaced (resources/app.asar and the files beside it) and the version number written in its
screens; the installation itself, the engine and the uninstaller stay as they were made. Another Electron, another
src/boot.js or another list of unpacked files need an installer made anew: this stops.
"""
import gzip, hashlib, json, lzma, os, re, struct, sys, zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
at = lambda *p: os.path.join(ROOT, *p)
read = lambda p: open(p, 'rb').read()
sha = lambda b: hashlib.sha256(b).hexdigest()
u16 = lambda s: s.encode('utf-16le')
CUT = 65011712          # the size of the first part: GitHub takes no file over 100 MB


def stop(why):
    sys.exit('Stopped: ' + why)


def props(b):
    p, size = b[0], struct.unpack('<I', b[1:5])[0]
    return [{'id': lzma.FILTER_LZMA1, 'dict_size': size, 'lc': p % 9, 'lp': p // 9 % 5, 'pb': p // 45}]


def new_text(b, old, new, many=True):
    """one version number for another in fixed-size UTF-16 texts: what follows moves up, zeros fill the end of the text"""
    if len(new) > len(old):
        stop(f'{new} is longer than {old}: no room for it')
    out, i, n = bytearray(b), 0, 0
    o, w = u16(old), u16(new)
    while (i := out.find(o, i)) >= 0:
        e = i + len(o)
        while out[e:e + 2] != b'\0\0':
            e += 2
        out[i:e] = (w + out[i + len(o):e]).ljust(e - i, b'\0')
        i += len(w); n += 1
    if not n:
        stop(f'{old} was not found')
    return bytes(out)


def new_exe(b, old, new):
    """the version shown by Windows in the properties of a program"""
    a, z = ([int(x) for x in v.split('.')] + [0] for v in (old, new))
    fixed = lambda v: struct.pack('<4H', v[1], v[0], v[3], v[2])
    return new_text(b, old, new).replace(fixed(a) * 2, fixed(z) * 2)


def asar_read(b):
    size, n = struct.unpack('<4xI4xI', b[:16])
    files = {}
    def walk(d, rel=''):
        for k, v in d['files'].items():
            walk(v, rel + k + '/') if 'files' in v else files.__setitem__(rel + k, v)
    walk(json.loads(b[16:16 + n]))
    return files, lambda f: b[8 + size + int(f['offset']):][:f['size']]


def asar_make(files, unpacked):
    tree, body, off = {'files': {}}, [], 0
    for rel in sorted(files):
        b, d = files[rel], tree
        *dirs, name = rel.split('/')
        for k in dirs:
            d = d['files'].setdefault(k, {'files': {}})
        blocks = [sha(b[i:i + 4194304]) for i in range(0, max(len(b), 1), 4194304)]
        f = {'size': len(b), 'integrity': {'algorithm': 'SHA256', 'hash': sha(b), 'blockSize': 4194304, 'blocks': blocks}}
        if rel in unpacked:
            f['unpacked'] = True
        else:
            f['offset'] = str(off); off += len(b); body.append(b)
        d['files'][name] = f
    head = json.dumps(tree, ensure_ascii=False, separators=(',', ':')).encode()
    pad = head.ljust(-(-len(head) // 4) * 4, b'\0')
    return struct.pack('<4I', 4, len(pad) + 8, len(pad) + 4, len(head)) + pad + b''.join(body), sha(head)


def main():
    b = read(at('Archive-Setup.part0')) + read(at('Archive-Setup.part1'))
    if sha(b) != read(at('SHA256')).decode().strip():
        stop('the installer is not the one SHA256 names')
    m = json.loads(read(at('updates', 'manifest.json')))
    app = {}
    for rel, (h, _) in m['files'].items():
        app[rel] = gzip.decompress(read(at('updates', 'files', h + '.gz')))
        if sha(app[rel]) != h:
            stop(rel + ' is damaged')

    # what is inside: the instructions, then every file, each after its length
    fh = b.index(b'\xef\xbe\xad\xdeNullsoftInst') - 4
    first = list(struct.unpack('<7I', b[fh:fh + 28]))
    if fh + first[6] != len(b) or struct.unpack('<I', b[-4:])[0] != zlib.crc32(b[512:-4]):
        stop('the installer is damaged')
    lz = b[fh + 28:-4]
    data = lzma.LZMADecompressor(lzma.FORMAT_RAW, filters=props(lz)).decompress(lz[5:])
    n = struct.unpack('<I', data[:4])[0]
    head, base = bytearray(data[4:4 + n]), 4 + n
    block = [struct.unpack('<QI', head[4 + 12 * k:16 + 12 * k]) for k in range(8)]
    (ents, count), texts, texts_end = block[2], block[3][0], block[4][0]
    ent = lambda k: struct.unpack('<7i', head[ents + 28 * k:ents + 28 * k + 28])
    parts, q = [], base
    while q < len(data):
        z = struct.unpack('<I', data[q:q + 4])[0]
        if z >> 31:
            stop('a part is stored in a way this tool does not know')
        parts.append((q - base, data[q + 4:q + 4 + z])); q += 4 + z
    content = dict(parts)

    # which instruction writes which file; the folder is the one of the last "enter this folder"
    def text(o):
        e = i = texts + 2 * o
        while head[e:e + 2] != b'\0\0':
            e += 2
        return head[i:e].decode('utf-16le', 'surrogatepass')
    folder, where = '', {}
    for k in range(count):
        e = ent(k)
        if e[0] == 11 and e[2]:
            folder = text(e[1])
        if e[0] == 20:
            where[(folder[2:].replace('\\', '/').strip('/') + '/' + text(e[2])).strip('/')] = e[3]
    here = lambda name: next((o for p, o in where.items() if p == name or p.endswith('/' + name)), None) if name else None

    asar_at, exe_at = here('resources/app.asar'), here('Archive.exe')
    if asar_at is None or exe_at is None:
        stop('the app was not found in the installer')
    was, get = asar_read(content[asar_at])
    unpacked = {r for r, f in was.items() if f.get('unpacked')}
    old, new = json.loads(get(was['package.json']))['version'], m['version']
    if sha(get(was['src/boot.js'])) != m['boot'] or ('Electron/' + m['electron']).encode() not in content[exe_at] and m['electron'].encode() not in content[exe_at]:
        stop('another engine or another boot.js: this needs an installer made anew')
    if old == new:
        return print(f'the installer already holds {new}')
    if unpacked - set(app) or any(r.startswith('node_modules/tesseract') and r not in unpacked for r in app):
        stop('the files kept beside the app are not the same ones')
    content[asar_at], top = asar_make(app, unpacked)
    for r in unpacked:
        o = here('resources/app.asar.unpacked/' + r)
        if o is None:
            stop(r + ' was not found in the installer')
        content[o] = app[r]
    exe = new_exe(content[exe_at], old, new)
    exe, k = re.subn(rb'("alg":"SHA256","value":")[0-9a-f]{64}', lambda x: x[1] + top.encode(), exe)
    if k != 1 or len(exe) != len(content[exe_at]):
        stop('the seal of the app was not found in the program')
    content[exe_at] = exe

    # the texts of its screens; none may be read from a place that has moved
    zone = bytes(head[texts:texts_end])
    used = {x for k in range(count) for x in ent(k)[1:]}
    for x in re.finditer(re.escape(u16(old)), zone):
        e = x.end()
        while zone[e:e + 2] != b'\0\0':
            e += 2
        if any(x.start() // 2 < o <= e // 2 - 1 for o in used if o > 300):
            print('note: a number of the instructions falls inside a text after the version; look at the screens')
    head[texts:texts_end] = new_text(zone, old, new)

    # the uninstaller is this same program with its own icon and instructions, and a checksum over it all: made again.
    # Its icon is one part (length, place, bytes…), its instructions the part that follows
    stub, order = new_exe(b[:fh], old, new), [o for o, _ in parts]
    def iconed(program, x):
        p, i = bytearray(program), 0
        while (z := struct.unpack('<I', x[i:i + 4])[0]):
            o = struct.unpack('<I', x[i + 4:i + 8])[0]
            p[o:o + z] = x[i + 8:i + 8 + z]; i += 8 + z
        return bytes(p)
    for k in range(count):
        e = ent(k)
        if e[0] != 62:
            continue
        icon, o = content[e[2]], order[order.index(e[2]) + 1]
        x = content[o]
        if struct.unpack('<I', x[-4:])[0] != zlib.crc32(iconed(b[:fh], icon)[512:] + x[:-4]):
            stop('the uninstaller is not made as this tool knows it')
        content[o] = x[:-4] + struct.pack('<I', zlib.crc32(iconed(stub, icon)[512:] + x[:-4]))

    # everything put back, and each instruction told where its file is now
    moved, body, q = {}, [], 0
    for o, _ in parts:
        moved[o] = q; x = content[o]; body += [struct.pack('<I', len(x)), x]; q += 4 + len(x)
    for k in range(count):
        e = list(ent(k))
        if e[0] in (20, 62):
            i = 3 if e[0] == 20 else 2
            e[i] = moved[e[i]]; head[ents + 28 * k:ents + 28 * k + 28] = struct.pack('<7i', *e)
    print(f'{old} -> {new}: packing {q >> 20} MB…', flush=True)
    f = dict(props(lz)[0], mode=lzma.MODE_NORMAL, nice_len=64, mf=lzma.MF_BT4)
    out = lz[:5] + lzma.compress(data[:4] + bytes(head) + b''.join(body), lzma.FORMAT_RAW, filters=[f])
    first[6] = 28 + len(out) + 4
    b = stub + struct.pack('<7I', *first) + out
    b += struct.pack('<I', zlib.crc32(b[512:]))
    for name, x in (('Archive-Setup.part0', b[:CUT]), ('Archive-Setup.part1', b[CUT:]), ('SHA256', (sha(b) + '\n').encode())):
        open(at(name), 'wb').write(x)
    bat = read(at('Install.bat'))
    open(at('Install.bat'), 'wb').write(bat.replace(f'Archive-Setup-{old}.exe'.encode(), f'Archive-Setup-{new}.exe'.encode()))
    print(f'the installer now holds {new}: {len(b) >> 20} MB')


main()
