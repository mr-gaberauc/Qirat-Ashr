"""Build data/groups.json: per surah, per Hafs ayah -> "1,2|3,4,5|..." groups of rawi numbers that read the ayah identically.
Same text in the same mushaf family = same reading. Families: KFGQPC texts (compared as normalized text) and
islamweb PDF texts (compared as words/colored words/word images decoded to glyph signatures). Anything identical
to Hafs (no flag in allr.json) joins the Hafs group. Different families only meet through the Hafs group."""
import json, re, html, collections, sys
sys.path.insert(0, '/home/claude/tools')
D = '/home/claude/app/src/data/'
H = json.load(open(D + 'hafs.json'))
ALLR = json.load(open(D + 'allr.json'))
NUM = re.compile(r'[\s ]*[٠-٩]+\s*$')

def norm_kfg(t):
    t = NUM.sub('', t).replace('ْ', 'ۡ')
    t = re.sub('ا[َُِ]?۬', 'ٱ', t)
    t = t.replace('ٱ', 'ا').replace('ے', 'ي').replace('ى', 'ي').replace('ی', 'ي')
    t = re.sub('[ۖ-ۜ۞۩ـ]', '', t)
    return re.sub(r'\s+', ' ', t).strip()

# rawi number -> text key (order = QIRAAT order)
RAWI = [(1, 'qaloon'), (2, 'warsh'), (3, 'bazzi'), (4, 'qumbul'), (5, 'doori'), (6, 'soosi'), (7, 'hisham'), (8, 'dhakwan'),
        (9, 'shouba'), (10, 'hafs'), (11, 'khalaf'), (12, 'khallad'), (13, 'harith'), (14, 'durik'), (15, 'wardan'), (16, 'jammaz'),
        (17, 'ruways'), (18, 'rawh'), (19, 'ishaq'), (20, 'ishaq')]
KFG = {'qaloon', 'warsh', 'bazzi', 'qumbul', 'doori', 'soosi', 'shouba'}
WORK = {'khalaf': 'pdf', 'khallad': 'pdf2', 'ishaq': 'pdf3', 'rawh': 'pdf5', 'ruways': 'pdf6', 'hisham': 'm/hisham',
        'dhakwan': 'm/dhakwan', 'durik': 'm/durik', 'harith': 'm/harith', 'jammaz': 'm/jammaz', 'wardan': 'm/wardan'}

# glyph unit -> unicode. Two encodings: Khalaf's PDF, and the shared one of all other PDFs.
import unicodedata
maps = {k: json.load(open('/home/claude/' + v + '/unitmap.json')) for k, v in WORK.items()}
def build(keys):
    vote = collections.defaultdict(collections.Counter)
    for k in keys:
        for u, t in maps[k].items(): vote[u][t] += 1
    full = {u: c.most_common(1)[0][0] for u, c in vote.items()}
    baseL = collections.defaultdict(collections.Counter); markM = collections.defaultdict(collections.Counter)
    for u, t in full.items():
        base, _, mk = u.partition('|')
        if t: baseL[base][t[0]] += 1
    baseL = {b: c.most_common(1)[0][0] for b, c in baseL.items()}
    for u, t in full.items():
        base, _, mk = u.partition('|')
        mks = [m for m in mk.split('.') if m]
        if len(mks) == 1 and t and baseL.get(base) == t[0]: markM[mks[0]][t[1:]] += 1
    markM = {m: c.most_common(1)[0][0] for m, c in markM.items()}
    return full, baseL, markM
TABLES = {'shared': build([k for k in WORK if k != 'khalaf']), 'khalaf': build(['khalaf'])}
KASHIDA = {'B8855', 'B8'}
def decode(code, fam):
    full, baseL, markM = TABLES[fam]
    base, _, mk = code.partition('|')
    mks = [m for m in mk.split('.') if m]
    if base in KASHIDA and not mks: return ''
    if code in full: return full[code]
    if base in baseL and all(m in markM for m in mks): return baseL[base] + ''.join(markM[m] for m in mks)
    if base in KASHIDA: return ''.join(markM.get(m, '#') for m in mks)
    return '#' + fam + code + '#'

snip = {}
undec = collections.Counter()
for k, v in WORK.items():
    B = json.load(open('/home/claude/' + v + '/khalaf-build2.json'))
    K = json.load(open('/home/claude/' + v + '/kwords.json'))
    box = {json.dumps(x['b']): x for w in K for x in w['w']}
    fam = 'khalaf' if k == 'khalaf' else 'shared'
    sig = []
    for i, b in enumerate(B['snippets']):
        x = box.get(json.dumps(b))
        if not x: sig.append('?%s%d' % (k, i)); continue
        t = unicodedata.normalize('NFC', ''.join(decode(u[0] + '|' + '.'.join(u[1]), fam) for u in x['u']))
        if '#' in t: undec[k] += 1
        sig.append(t)
    snip[k] = sig
print('undecodable snippets', dict(undec))

TOK = re.compile(r'<span class="kw-(\w+)">(.*?)</span>|<img class="kimg kw-(\w+)" src="mushafs/(\w+)/(\d+)\.png" alt="">|([^\s<]+)')
def pdf_sig(t):
    t = NUM.sub('', t)
    out = []
    for m in TOK.finditer(t):
        if m.group(1): out.append(m.group(1) + ':' + unicodedata.normalize('NFC', html.unescape(m.group(2))))
        elif m.group(3): out.append(m.group(3) + '@' + snip[m.group(4)][int(m.group(5))])
        else: out.append(unicodedata.normalize('NFC', html.unescape(m.group(6))))
    return ' '.join(out)

TX = {k: json.load(open(D + k + '.json')) for _, k in RAWI}
res = []
stats = collections.Counter()
for si in range(114):
    row = []
    for hi in range(len(H[si])):
        groups = collections.OrderedDict()
        for rawi, key in RAWI:
            if key == 'hafs': s = 'HAFS'
            else:
                x = ALLR[key][si][hi]
                nums, _, f = x.partition('|')
                ays = [int(n) for n in nums.split(',') if n]
                if not ays: s = 'HAFS'  # الآية غير معدودة عنده (كالبسملة): نفس النص
                elif f != '1': s = 'HAFS'
                else:
                    txt = ' '.join(TX[key][si][a - 1][1] for a in ays if 0 < a <= len(TX[key][si]))
                    s = ('K:' + norm_kfg(txt)) if key in KFG else ('P:' + pdf_sig(txt))
            groups.setdefault(s, []).append(rawi)
        row.append('|'.join(','.join(map(str, g)) for g in groups.values()))
        stats[len(groups)] += 1
    res.append(row)
json.dump(res, open(D + 'groups.json', 'w'), separators=(',', ':'))
print('groups per ayah histogram', sorted(stats.items()))
print('1:1', res[0][0]); print('1:4', res[0][3]); print('2:4', res[1][3]); print('2:10', res[1][9])
