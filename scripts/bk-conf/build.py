# -*- coding: utf-8 -*-
"""BK 인정 학회 제출 일정: 엑셀 하나로 페이지 데이터와 A1 포스터 PDF 를 만든다.

  python scripts/bk-conf/build.py            # 최신 엑셀 -> schedule.json + A1 PDF
  python scripts/bk-conf/build.py --check    # 엑셀을 읽어 검사만 한다 (파일을 쓰지 않음)
  python scripts/bk-conf/build.py --xlsx 다른파일.xlsx --pdf 결과.pdf
                                             # 지정한 엑셀로 PDF 만 만든다 (페이지 데이터는 그대로)

최신 엑셀은 public/assets/bk-conf/ 바로 아래에서 파일 이름 끝의 날짜(_YYYYMMDD)가 가장 늦은 .xlsx 이다.
처음 받은 원본 파일은 public/assets/bk-conf/original/ 에 있고 이 스크립트는 건드리지 않는다.

필요한 것: Python 패키지 openpyxl, Chrome 또는 Edge. 글꼴(Pretendard)은 fonts/ 에 들어 있다.
"""
import argparse, datetime as dt, hashlib, html, json, os, re, shutil, subprocess, sys, tempfile
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
ASSETS = ROOT / 'public' / 'assets' / 'bk-conf'
DATA = ROOT / 'lib' / 'bk-conf' / 'schedule.json'

HEADERS = ['분야', '학회 · 회차', 'BK 인정 IF', 'CCF 등급', 'Abstract 제출일', 'Paper 제출일',
           '학회 기간', '장소', '학회 정식 명칭', '공식 출처 / 전회 일정']
COL = {h: i for i, h in enumerate(HEADERS, 1)}
CCF_EDITION = json.loads((HERE / 'targets.json').read_text(encoding='utf-8'))['ccfEdition']   # 중국컴퓨터학회(CCF) 추천 목록의 판
CCF_NONE = '-'                              # 엑셀에서 CCF 목록에 없다는 표시

# 포스터 오른쪽 위 범례의 6개 분야. words 는 엑셀 '분야' 칸을 '·' 로 나눈 낱말이다.
# 첫 낱말이 색을 정하고, 나머지 낱말은 페이지의 분야 필터에만 쓴다 (예: 그래픽스·XR).
FIELDS = [
    dict(id='vision', label='비전·의료영상', color='#0072b2', words=['비전', '의료영상']),
    dict(id='graphics', label='그래픽스', color='#00805d', words=['그래픽스']),
    dict(id='security', label='보안', color='#5a6472', words=['보안']),
    dict(id='genai', label='생성·AI', color='#a8467e', words=['생성']),
    dict(id='xr', label='XR·인터랙션', color='#a06a00', words=['XR']),
    dict(id='lidar', label='LiDAR·로보틱스', color='#c84f00', words=['LiDAR']),
]
WORD2FIELD = {w: f['id'] for f in FIELDS for w in f['words']}

# 엑셀 Abstract 칸의 문구 -> 표에 쓰는 짧은 표기
ABSTRACT_TEXT = {
    '별도 사전 마감 없음': '없음',
    '별도 없음(전회 기준)': '없음*',
    '별도 마감 공지 없음': '미공지',
    '별도 사전 마감 미발표': '미발표',
}
ROLLING = '상시 접수'                       # Paper 칸에 날짜 대신 쓸 수 있는 유일한 말
WEEK = '월화수목금토일'


# ------------------------------------------------------------------ 엑셀 읽기
class SheetError(Exception):
    pass


def latest_xlsx():
    found = []
    for p in ASSETS.glob('*.xlsx'):
        if p.name.startswith('~$'):          # 엑셀이 열려 있을 때 생기는 잠금 파일
            continue
        m = re.search(r'_(\d{8})', p.stem)
        if m:
            found.append((m[1], p))
    if not found:
        raise SheetError(f'{ASSETS} 에 이름이 _YYYYMMDD 로 끝나는 .xlsx 가 없습니다.')
    return max(found)[1]


def read_deadline(cell, where):
    """날짜 셀 -> (date, 예상 여부, 비고). 비고는 표시 형식에 들어 있는 (초청 후) 같은 말이다."""
    if not isinstance(cell.value, dt.datetime):
        raise SheetError(f'{where}: 날짜가 아닙니다 -> {cell.value!r}')
    m = re.search(r'\((.+?)\)', cell.number_format.replace('\\', ''))
    note = m[1] if m else None
    est = note == '예상일'
    return dict(date=cell.value.date().isoformat(), est=est, note=None if est else note)


def read_period(text, where):
    m = re.fullmatch(r'(\d{4})-(\d\d)-(\d\d) ~ (?:(\d{4})-)?(\d\d)-(\d\d)'
                     r'(?: 및 (\d\d)-(\d\d) ~ (\d\d)-(\d\d))?( \(예상일\))?', str(text or '').strip())
    if not m:
        raise SheetError(f'{where}: 학회 기간 형식이 다릅니다 -> {text!r}')
    y = int(m[1])
    start = dt.date(y, int(m[2]), int(m[3]))
    end = dt.date(int(m[4]) if m[4] else y, int(m[5]), int(m[6]))
    if end < start:                          # 12월에 시작해 1월에 끝나는 경우
        end = end.replace(year=y + 1)
    extra = [f'{int(m[7])}.{m[8]}', f'{int(m[9])}.{m[10]}'] if m[7] else None
    return dict(start=start.isoformat(), end=end.isoformat(), extra=extra, est=bool(m[11]))


def read_if(value, where):
    if isinstance(value, (int, float)):
        return [dict(v=int(value), kind=None)]
    parts = []
    for part in str(value).split('/'):
        m = re.fullmatch(r'\s*(oral|spotlight)\s+(\d+)\s*', part)
        if not m:
            raise SheetError(f'{where}: BK 인정 IF 형식이 다릅니다 -> {value!r}')
        parts.append(dict(v=int(m[2]), kind=m[1]))
    return parts


def read_ccf(value, where):
    v = str(value or '').strip()
    if v not in ('A', 'B', 'C', CCF_NONE):
        raise SheetError(f'{where}: CCF 등급은 A, B, C 또는 {CCF_NONE}(목록에 없음)입니다 -> {value!r}')
    return None if v == CCF_NONE else v


def read_sheet(path):
    ws = openpyxl.load_workbook(path).worksheets[0]
    head = [c.value for c in ws[3][:len(HEADERS)]]
    old = [h for h in HEADERS if h != 'CCF 등급']     # CCF 등급 열이 없던 처음 엑셀도 포스터로 만들 수 있게 한다
    if head == HEADERS:
        col = COL
    elif head[:len(old)] == old:
        col = {h: i for i, h in enumerate(old, 1)}
    else:
        raise SheetError(f'3행의 열 이름이 다릅니다 -> {head}')
    title = str(ws['A2'].value).strip()
    rows, seen = [], set()
    for r in range(4, ws.max_row + 1):
        at = lambda h: ws.cell(r, col[h])
        if at('학회 · 회차').value is None:
            continue
        w = f'{path.name} {r}행'
        field = str(at('분야').value).strip()
        words = field.split('·')
        if words[0] not in WORD2FIELD:
            raise SheetError(f'{w}: 6개 분야에 속하지 않습니다 -> {field!r}')
        cats = list(dict.fromkeys(WORD2FIELD[x] for x in words if x in WORD2FIELD))

        label = str(at('학회 · 회차').value).strip()
        name, _, rnd = label.partition(' · ')
        if label in seen:
            raise SheetError(f'{w}: 같은 학회·회차가 두 번 나옵니다 -> {label}')
        seen.add(label)

        a = at('Abstract 제출일')
        if isinstance(a.value, dt.datetime):
            abstract = dict(read_deadline(a, w + ' Abstract'), text=None)
        elif a.value in ABSTRACT_TEXT:
            abstract = dict(date=None, est=False, note=None, text=ABSTRACT_TEXT[a.value])
        else:
            raise SheetError(f'{w}: Abstract 문구를 모릅니다 -> {a.value!r}')
        p = at('Paper 제출일')
        if p.value == ROLLING:               # 마감 없이 늘 받는 학회 (저널 방식)
            paper = dict(date=None, est=False, note=None, text=ROLLING)
        else:
            paper = dict(read_deadline(p, w + ' Paper'), text=None)

        place = str(at('장소').value).strip()
        main, _, sub = place.partition(' · ')
        urls = [u.strip() for u in str(at('공식 출처 / 전회 일정').value or '').split('\n') if u.strip()]
        if not urls or not all(re.match(r'https?://', u) for u in urls):
            raise SheetError(f'{w}: 공식 출처 주소를 확인하세요 -> {urls}')
        period = read_period(at('학회 기간').value, w)
        if paper['date'] and paper['date'] > period['start']:
            raise SheetError(f'{w}: Paper 마감이 학회 시작보다 늦습니다.')
        if abstract['date'] and paper['date'] and abstract['date'] > paper['date']:
            raise SheetError(f'{w}: Abstract 마감이 Paper 마감보다 늦습니다.')
        rows.append(dict(
            name=name, round=rnd or None, fullName=str(at('학회 정식 명칭').value).strip(),
            field=field, cats=cats, bk=read_if(at('BK 인정 IF').value, w),
            ccf=read_ccf(at('CCF 등급').value, w) if 'CCF 등급' in col else None,
            abstract=abstract, paper=paper, period=period,
            place=dict(main=main, sub=sub or None,
                       tba=bool(re.search('미발표|미확정|확인 필요', place))),
            urls=urls))
    # Paper 마감순. 같은 날이면 Abstract 마감이 빠른 쪽, 그다음 엑셀 순서 (원본 포스터와 같은 규칙). 상시 접수는 맨 뒤
    rows.sort(key=lambda x: (x['paper']['date'] or '9999', x['abstract']['date'] or '9999'))
    return title, rows


# ------------------------------------------------------------------ A1 포스터
def esc(s):
    return html.escape(str(s))


def md(iso):
    d = dt.date.fromisoformat(iso)
    return f'{d.month}.{d.day:02d}'


def wd(iso):
    return WEEK[dt.date.fromisoformat(iso).weekday()]


def poster_row(x, first):
    color = next(f['color'] for f in FIELDS if f['id'] == x['cats'][0])
    a, p, per = x['abstract'], x['paper'], x['period']
    if a['date']:
        yr = a['date'][:4]
        pre = f'<span class="yr">{yr}.</span>' if p['date'] and yr != p['date'][:4] else ''
        abst = f'<span class="ab">{pre}{md(a["date"])}</span><span class="wd2"> {wd(a["date"])}</span>'
    else:
        abst = f'<span class="tx">{esc(a["text"])}</span>'
    ifs = []
    for i, b in enumerate(x['bk']):
        kind = f'<span class="kd"> {b["kind"]}</span>' if b['kind'] else ''
        ifs.append(f'<span class="{"if" if i == 0 else "if2"}">{b["v"]}</span>{kind}')
    ccf = f'<span class="cf"> ({x["ccf"]})</span>' if x['ccf'] else ''
    extra = f'<div class="sub">+ {per["extra"][0]}–{per["extra"][1]}</div>' if per['extra'] else ''
    est = '<span class="est">예상</span>' if per['est'] else ''
    sub = f'<div class="sub">{esc(x["place"]["sub"])}</div>' if x['place']['sub'] else ''
    rnd = f'<span class="rd"> {esc(x["round"])}</span>' if x['round'] else ''
    due = (f'<span class="pd">{md(p["date"])}</span><span class="wd"> {wd(p["date"])}</span>' if p['date']
           else f'<span class="tx">{esc(p["text"])}</span>')
    return (f'<td>{due}</td>'
            f'<td>{abst}</td><td><span class="nm">{esc(x["name"])}</span>{rnd}</td>'
            f'<td><i class="sq" style="background:{color}"></i><span class="fd">{esc(x["field"])}</span></td>'
            f'<td class="bk">{"".join(ifs)}{ccf}</td>'
            f'<td><span class="py">{per["start"][:4]}</span><span class="pr"> {md(per["start"])}–{md(per["end"])}</span>{est}{extra}</td>'
            f'<td class="{"tba" if x["place"]["tba"] else ""}"><div class="pl">{esc(x["place"]["main"])}</div>{sub}</td>')


def poster_html(title, rows, asof, stem):
    groups = []                              # [(연, [(월, [행])])]
    for x in rows:
        d = x['paper']['date']
        y, m = (f'{d[:4]}년', int(d[5:7])) if d else (ROLLING, None)
        if not groups or groups[-1][0] != y:
            groups.append((y, []))
        if not groups[-1][1] or groups[-1][1][-1][0] != m:
            groups[-1][1].append((m, []))
        groups[-1][1][-1][1].append(x)
    body = []
    for y, months in groups:
        body.append(f'<tr class="year"><td colspan="8">{y}</td></tr>')
        for m, xs in months:
            for i, x in enumerate(xs):
                month = f'<span class="mn">{m}</span><span class="ml">월</span>' if m else ''
                rail = f'<td class="mon" rowspan="{len(xs)}">{month}</td>' if i == 0 else ''
                cls = ' '.join(c for c in ('first' if i == 0 else '', 'alt' if i % 2 else '') if c)
                body.append(f'<tr class="{cls}">{rail}{poster_row(x, i == 0)}</tr>')
    dated = [x['paper']['date'] for x in rows if x['paper']['date']]
    a, b = dated[0], dated[-1]
    span = f'{a[:4]}년 {int(a[5:7])}월 – {b[:4]}년 {int(b[5:7])}월'
    legend = ''.join(f'<li><i class="sq" style="background:{f["color"]}"></i>{f["label"]}</li>' for f in FIELDS)
    faces = ''.join(
        f"@font-face{{font-family:Pretendard;font-weight:{w};src:url('{(HERE / 'fonts' / f'Pretendard-{n}.woff2').as_uri()}') format('woff2')}}"
        for n, w in (('Medium', 500), ('SemiBold', 600), ('Bold', 700), ('ExtraBold', 800)))
    css = (HERE / 'poster.css').read_text(encoding='utf-8')
    ccf_note = (f'<p>BK 인정 IF 옆 괄호는 중국컴퓨터학회(CCF) 추천 목록 {CCF_EDITION}의 등급입니다. 괄호가 없으면 목록에 없는 학회입니다.</p>'
                if any(x['ccf'] for x in rows) else '')
    return f'''<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>BK 학회 제출 일정 포스터</title>
<style>{faces}{css}</style></head><body><div class="page">
<header><div><h1>{esc(title)}</h1><p class="lead"><b>Paper 마감순</b> · {span} · {len(rows)}개 학회</p></div><ul class="legend">{legend}</ul></header>
<div class="fit"><table><colgroup>{''.join(f'<col style="width:{w}mm">' for w in (36, 58, 62, 127, 72, 52, 73, 66))}</colgroup>
<thead><tr><th></th><th class="on">Paper 마감</th><th>Abstract 마감</th><th>학회 · 회차</th><th>분야</th><th>BK 인정 IF{' (CCF)' if any(x['ccf'] for x in rows) else ''}</th><th>학회 기간</th><th>장소</th></tr></thead>
<tbody>{''.join(body)}</tbody></table></div>
<footer><div><p><b>없음</b> 별도 Abstract 마감 없음 &nbsp;·&nbsp; <b>없음*</b> 전회 기준으로 없음 &nbsp;·&nbsp; <b>미공지 / 미발표</b> 공식 발표 전 &nbsp;·&nbsp; <b>예상</b> 전회 일정으로 추정한 학회 기간</p>
<p>마감 시각과 시간대(AoE 등)는 각 학회 CFP에서 확인하세요. 연도가 붙은 Abstract 날짜는 Paper 마감과 해가 다릅니다.</p>{ccf_note}</div>
<div class="r"><p>자료 기준일 <b>{asof[:4]}. {asof[4:6]}. {asof[6:]}</b></p><p>{esc(stem)}</p></div></footer>
</div><script>
/* 행이 늘어나 한 장을 넘으면 표 안의 글자와 여백만 같은 비율로 줄이고, 남는 높이는 행에 고르게 나눈다. */
document.fonts.ready.then(() => {{
  const fit = document.querySelector('.fit'), t = fit.querySelector('table'), root = document.documentElement;
  let k = 1;
  while (t.offsetHeight > fit.clientHeight && k > 0.5) {{ k -= 0.005; root.style.setProperty('--k', k.toFixed(3)); }}
  if (t.offsetHeight * 1.12 >= fit.clientHeight) t.style.height = fit.clientHeight + 'px';
  root.dataset.k = k.toFixed(3);
}});
</script></body></html>'''


def find_browser():
    cands = [os.environ.get('CHROME')] + [
        os.path.join(os.environ.get(v, ''), p) for v in ('PROGRAMFILES', 'PROGRAMFILES(X86)', 'LOCALAPPDATA')
        for p in (r'Google\Chrome\Application\chrome.exe', r'Microsoft\Edge\Application\msedge.exe')
    ] + ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'] + [
        shutil.which(n) for n in ('google-chrome', 'chromium', 'chromium-browser')]
    for c in cands:
        if c and os.path.isfile(c):
            return c
    raise SheetError('Chrome 이나 Edge 를 찾지 못했습니다. 환경 변수 CHROME 에 실행 파일 경로를 넣어 주세요.')


def make_pdf(markup, out):
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
        page, pdf = Path(tmp) / 'poster.html', Path(tmp) / 'poster.pdf'
        page.write_text(markup, encoding='utf-8')
        subprocess.run([find_browser(), '--headless=new', '--disable-gpu', '--no-first-run',
                        f'--user-data-dir={tmp}/profile', '--no-pdf-header-footer',
                        '--allow-file-access-from-files', '--virtual-time-budget=8000',
                        f'--print-to-pdf={pdf}', page.as_uri()],
                       check=True, timeout=90, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        if not pdf.exists():
            raise SheetError('브라우저가 PDF 를 만들지 못했습니다.')
        out.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(pdf, out)


# ------------------------------------------------------------------ 실행
def main():
    ap = argparse.ArgumentParser(description='엑셀 -> 페이지 데이터 + A1 포스터 PDF')
    ap.add_argument('--xlsx', type=Path, help='이 엑셀로 PDF 만 만든다 (--pdf 와 함께)')
    ap.add_argument('--pdf', type=Path)
    ap.add_argument('--check', action='store_true', help='검사만 한다')
    args = ap.parse_args()
    if bool(args.xlsx) != bool(args.pdf) and not args.check:
        ap.error('--xlsx 와 --pdf 는 함께 써야 합니다.')

    xlsx = args.xlsx or latest_xlsx()
    m = re.search(r'^(.*_(\d{8}))', xlsx.stem)
    if not m:
        raise SheetError(f'파일 이름에 _YYYYMMDD 날짜가 없습니다 -> {xlsx.name}')
    stem, asof = m[1], m[2]
    title, rows = read_sheet(xlsx)
    print(f'{xlsx.name}: {len(rows)}행, 기준일 {asof}')
    if args.check:
        return
    markup = poster_html(title, rows, asof, stem)
    if args.xlsx:
        make_pdf(markup, args.pdf)
        print('PDF  ', args.pdf)
        return

    if not any(x['ccf'] for x in rows):
        raise SheetError('CCF 등급 열이 없습니다. refresh.py 로 만든 엑셀을 쓰거나 열을 넣어 주세요.')
    pdf = ASSETS / f'BK_학회_제출일정_포스터_A1_{asof}.pdf'
    make_pdf(markup, pdf)
    DATA.parent.mkdir(parents=True, exist_ok=True)
    DATA.write_text(json.dumps(dict(
        asOf=f'{asof[:4]}-{asof[4:6]}-{asof[6:]}', xlsx=xlsx.name, pdf=pdf.name,
        ccfEdition=CCF_EDITION,
        sha256=hashlib.sha256(xlsx.read_bytes()).hexdigest(),
        fields=[{k: f[k] for k in ('id', 'label')} for f in FIELDS], rows=rows),
        ensure_ascii=False, indent=1) + '\n', encoding='utf-8', newline='\n')
    print('PDF  ', pdf.relative_to(ROOT))
    print('데이터', DATA.relative_to(ROOT))


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    try:
        main()
    except SheetError as e:
        sys.exit(f'오류: {e}')
