"""Build self-hosted WOFF2 subsets from the public notes and two LXGW WenKai GB TTFs."""

from collections import Counter
from hashlib import sha256
from pathlib import Path
import io
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

inputs, content, output = map(Path, sys.argv[1:])
build = output / 'quartz/static/fonts'
build.mkdir(parents=True, exist_ok=True)

counts = Counter()
for p in sorted(content.rglob('*.md')):
    counts.update(p.read_text(encoding='utf-8'))
# Keep the homepage and the site controls in the two commonly loaded subsets.
homepage = (content / 'index.md').read_text(encoding='utf-8')
for character in set(homepage):
    counts[character] += 100000
counts.update("Chai's Digital Garden dcbj.online © 开往友链接力分享本页 搜索 返回顶部 目录 今日方知 复制失败 备案 关于本站")
for code in range(32, 127):
    counts[chr(code)] += 1

def ranges(points):
    start = previous = None
    for cp in sorted(points):
        if previous is not None and cp != previous + 1:
            yield f'U+{start:X}' if previous == start else f'U+{start:X}-{previous:X}'
            start = cp
        if start is None:
            start = cp
        previous = cp
    if start is not None:
        yield f'U+{start:X}' if previous == start else f'U+{start:X}-{previous:X}'

regular = TTFont(inputs/'LXGWWenKaiGB-Regular.ttf', lazy=True)
medium = TTFont(inputs/'LXGWWenKaiGB-Medium.ttf', lazy=True)
mapped = {cp for cp in regular.getBestCmap() if cp in medium.getBestCmap()}
alphabet = {cp for cp in mapped if 32 <= cp <= 0x2AF}
alphabet |= {ord(x) for x in counts if ord(x) in mapped and 0x300 <= ord(x) <= 0x36F}
ordering = sorted(
    (ord(char) for char in counts if ord(char) in mapped and ord(char) not in alphabet),
    key=lambda code: (-counts[chr(code)], code),
)
shards = [('latin', alphabet), ('common', set(ordering[:550]))]
for start in range(550, len(ordering), 650):
    shards.append((f'notes-{(start-550)//650+1}', set(ordering[start:start+650])))

keep = set()
rules = ['// Subsets of LXGW WenKai GB covering the published notes. See the bundled OFL license.']
for form, weight in [('Regular', 400), ('Medium', 600)]:
    for name, points in shards:
        font = TTFont(inputs/f'LXGWWenKaiGB-{form}.ttf', recalcTimestamp=False)
        options = subset.Options()
        options.name_IDs = [0,1,2,3,4,5,6,13,14,16,17]
        options.flavor = 'woff2'
        worker = subset.Subsetter(options)
        worker.populate(unicodes=points)
        worker.subset(font)
        family = 'Dacnote WenKai'
        ps = 'DacnoteWenKai-'+form
        names = {1: family, 2: form, 3: ps, 4: family+' '+form, 6: ps, 16: family, 17: form}
        for rec in font['name'].names:
            if rec.nameID in names:
                rec.string = names[rec.nameID]
        out = io.BytesIO()
        font.flavor = 'woff2'
        font.save(out)
        data = out.getvalue()
        filename = f'wenkai-{weight}-{name}-{sha256(data).hexdigest()[:9]}.woff2'
        (build / filename).write_bytes(data)
        keep.add(filename)
        rules.extend(['@font-face {', '  font-family: "Dacnote WenKai";',
            f'  src: url("./static/fonts/{filename}") format("woff2");',
            f'  font-weight: {weight};', '  font-style: normal;', '  font-display: swap;',
            '  unicode-range: '+', '.join(ranges(font.getBestCmap()))+';', '}'])
        print(filename,len(data),len(points))
for previous in build.glob('wenkai-*.woff2'):
    if previous.name not in keep:
        previous.unlink()
(output/'quartz/styles/_dacnote-fonts.scss').write_text('\n'.join(rules)+'\n')
