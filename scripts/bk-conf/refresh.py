# -*- coding: utf-8 -*-
"""BK 인정 학회 일정 최신화 도구. 'BK 학회 최신화' 스킬이 순서대로 쓴다.

  python scripts/bk-conf/refresh.py compare A.json B.json --out merged.json
      두 조사 결과를 서로, 그리고 현재 엑셀과 대조한다. 두 결과가 같은 항목은 merged.json 에 그대로 넣고,
      다른 항목은 "conflict" 를 달아 넣는다. conflict 가 남아 있으면 write 가 거부한다.

  python scripts/bk-conf/refresh.py write merged.json --date YYYYMMDD
      현재 엑셀의 서식을 그대로 써서 public/assets/bk-conf/BK_IF_학회_제출일정_YYYYMMDD.xlsx 를 새로 만든다.
      현재 엑셀과 original/ 의 원본은 고치지 않는다.

대상 학회, 분야, 인정 IF, CCF 등급은 targets.json 에 있다. 조사 결과의 형식은 스킬의 조사 지침에 있다.
"""
import argparse, copy, datetime as dt, json, re, sys
from pathlib import Path

import openpyxl
from openpyxl.styles import PatternFill

import build

HERE = Path(__file__).resolve().parent
_conf = json.loads((HERE / 'targets.json').read_text(encoding='utf-8'))
TARGETS = {t['name']: t for t in _conf['targets']}
EXCLUDED = {t['name'] for t in _conf['excluded']}      # 조사는 하되 엑셀에는 넣지 않는 학회

ABSTRACT = {'none': '별도 사전 마감 없음', 'none_prev': '별도 없음(전회 기준)', 'not_announced': '별도 마감 공지 없음',
            'not_released': '별도 사전 마감 미발표'}
WHITE, STRIPE, EST_DEADLINE, EST_PERIOD = 'FFFFFFFF', 'FFF3F6FA', 'FFFFF0BF', 'FFFFF7DE'


def load(path):
    return json.loads(Path(path).read_text(encoding='utf-8'))


def key(e):
    return e['name'], e.get('round') or ''


def facts(e):
    """대조할 값만 뽑는다. 장소는 표기가 제각각이라 사람이 따로 본다."""
    a, p, per = e['abstract'], e['paper'], e['period']
    return {'회차': e['edition'],
            'Abstract': f"{a.get('date') or '-'} {a['status']}",
            'Paper': f"{p.get('date') or '-'} {p['status']}",
            '기간': f"{per['start']}~{per['end']} {per['status']}"}


def label(e):
    return f"{e['name']} {e['edition']}" + (f" · {e['round']}" if e.get('round') else '')


# ------------------------------------------------------------------ 대조
def compare(args):
    A, B = ({key(e): e for e in load(p) if e['name'] not in EXCLUDED} for p in (args.a, args.b))
    _, rows = build.read_sheet(build.latest_xlsx())
    now = {}
    for r in rows:
        name, year = r['name'].rsplit(' ', 1)
        now[(name, r['round'] or '')] = (year, r)

    merged, same, diff = [], 0, []
    for k in sorted(set(A) | set(B), key=lambda k: (list(TARGETS).index(k[0]) if k[0] in TARGETS else 999, k[1])):
        a, b = A.get(k), B.get(k)
        e = copy.deepcopy(a or b)
        if not a or not b:
            e['conflict'] = {'한쪽에만 있음': 'A' if a else 'B'}
        else:
            fa, fb = facts(a), facts(b)
            bad = {f: [fa[f], fb[f]] for f in fa if fa[f] != fb[f]}
            if bad:
                e['conflict'] = bad
            if a['place'].get('text') != b['place'].get('text'):
                e['place_b'] = b['place']
            e['sources'] = list(dict.fromkeys(a['sources'] + b['sources']))
        if 'conflict' in e:
            diff.append(e)
        else:
            same += 1
        merged.append(e)
    Path(args.out).write_text(json.dumps(merged, ensure_ascii=False, indent=1), encoding='utf-8')

    print(f'일치 {same}건, 불일치 {len(diff)}건 -> {args.out}')
    for e in diff:
        print(f"\n[불일치] {label(e)}")
        for f, v in e['conflict'].items():
            print(f'   {f}: ' + (f'A {v[0]}  |  B {v[1]}' if isinstance(v, list) else str(v)))
    print('\n[장소 표기가 다른 항목]')
    for e in merged:
        if 'place_b' in e:
            print(f"   {label(e)}: A {e['place']}  |  B {e['place_b']}")
    print('\n[현재 엑셀과 다른 항목]')
    for e in merged:
        cur = now.get(key(e))
        if not cur:
            print(f'   {label(e)}: 엑셀에 없음')
            continue
        year, r = cur
        new = (str(e['edition']), e['abstract'].get('date'), e['paper']['date'], e['period']['start'], e['period']['end'])
        old = (year, r['abstract']['date'], r['paper']['date'], r['period']['start'], r['period']['end'])
        if new != old:
            print(f'   {label(e)}: 엑셀 {old} -> 조사 {new}')
    miss = [t for t in TARGETS if t not in {k[0] for k in set(A) & set(B)}]
    if miss:
        print('\n[두 조사 결과에 모두 있지 않은 대상 학회]', ', '.join(miss))


# ------------------------------------------------------------------ 엑셀 쓰기
def date_format(d):
    tail = '예상일' if d['status'] == 'estimated' else (d.get('mark') or '')
    return r'yyyy\-mm\-dd' + (f'" ({tail})"' if tail else '')


def period_text(p):
    s, e = p['start'], p['end']
    text = f'{s} ~ ' + (e[5:] if e[:4] == s[:4] else e)
    if p.get('extra'):
        x, y = p['extra']
        text += f' 및 {x[5:]} ~ {y[5:]}'
    return text + (' (예상일)' if p['status'] == 'estimated' else '')


def place_text(p):
    if p['status'] == 'unknown' and not p.get('text'):
        return '미발표'
    text = p.get('text') or '미발표'
    if p.get('venue'):
        text += f" · {p['venue']}"
    return text + (' (잠정)' if p['status'] == 'tentative' and '잠정' not in text else '')


def write(args):
    entries = load(args.merged)
    left = [label(e) for e in entries if 'conflict' in e]
    if left:
        raise build.SheetError('아직 정리하지 않은 불일치가 있습니다: ' + ', '.join(left))
    unknown = {e['name'] for e in entries} - set(TARGETS)
    missing = set(TARGETS) - {e['name'] for e in entries}
    if unknown or missing:
        raise build.SheetError(f'targets.json 과 맞지 않습니다. 모르는 학회 {unknown}, 빠진 학회 {missing}')
    nodate = [label(e) for e in entries if not e['paper'].get('date') and e['paper']['status'] != 'rolling']
    if nodate:
        raise build.SheetError('Paper 마감이 비어 있습니다: ' + ', '.join(nodate))
    past = [label(e) for e in entries if (e['paper'].get('date') or '9999').replace('-', '') < args.date]
    if past:
        raise build.SheetError('기준일보다 이른 Paper 마감이 있습니다: ' + ', '.join(past))
    entries.sort(key=lambda e: (e['paper'].get('date') or '9999', e['abstract'].get('date') or '9999', e['name']))

    src = build.latest_xlsx()
    dst = build.ASSETS / f'BK_IF_학회_제출일정_{args.date}.xlsx'
    if dst.exists() and not args.force:
        raise build.SheetError(f'{dst.name} 이 이미 있습니다. 손으로 고친 내용이 없는지 확인한 뒤 --force 를 붙이세요.')
    wb = openpyxl.load_workbook(src)
    ws = wb.worksheets[0]
    if [c.value for c in ws[3][:len(build.HEADERS)]] != build.HEADERS:
        raise build.SheetError(f'{src.name}: 열 이름이 build.py 의 HEADERS 와 다릅니다.')
    ABS, DUE, PER = (build.COL[h] for h in ('Abstract 제출일', 'Paper 제출일', '학회 기간'))
    model = [copy.copy(ws.cell(4, c)._style) for c in range(1, len(build.HEADERS) + 1)]
    height = ws.row_dimensions[4].height
    last = 3 + len(entries)
    if ws.max_row > last:
        ws.delete_rows(last + 1, ws.max_row - last)
    for i, e in enumerate(entries):
        r, t = 4 + i, TARGETS[e['name']]
        a, p = e['abstract'], e['paper']
        day = lambda d: dt.datetime.fromisoformat(d['date'])
        values = [t['field'], label(e), t['if'], t['ccf'] or build.CCF_NONE,
                  day(a) if a.get('date') else ABSTRACT[a['status']],
                  day(p) if p.get('date') else build.ROLLING,
                  period_text(e['period']), place_text(e['place']), t['fullName'], '\n'.join(e['sources'][:3])]
        base = WHITE if i % 2 == 0 else STRIPE
        for c, v in enumerate(values, 1):
            cell = ws.cell(r, c)
            cell._style = copy.copy(model[c - 1])
            cell.value = v
            cell.number_format = 'General'
            fill = base
            if c == ABS and a.get('date'):
                cell.number_format = date_format(a)
                fill = EST_DEADLINE if a['status'] == 'estimated' else base
            if c == DUE and p.get('date'):
                cell.number_format = date_format(p)
                fill = EST_DEADLINE if p['status'] == 'estimated' else base
            if c == PER and e['period']['status'] == 'estimated':
                fill = EST_PERIOD
            cell.fill = PatternFill('solid', fgColor=fill)
        ws.row_dimensions[r].height = height
    for tb in ws.tables.values():            # 엑셀 표(필터 단추)의 범위도 행 수에 맞춘다
        tb.ref = re.sub(r'\d+$', str(last), tb.ref)
        if tb.autoFilter:
            tb.autoFilter.ref = tb.ref
    ws.sheet_view.pane.topLeftCell = 'A4'
    ws.sheet_view.selection[-1].activeCell = ws.sheet_view.selection[-1].sqref = 'A4'
    wb.save(dst)
    _, rows = build.read_sheet(dst)          # 방금 쓴 파일을 생성 스크립트와 같은 규칙으로 다시 검사
    print(f'{dst.name}: {len(rows)}행 (서식 원본: {src.name})')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='cmd', required=True)
    c = sub.add_parser('compare'); c.add_argument('a'); c.add_argument('b'); c.add_argument('--out', required=True); c.set_defaults(fn=compare)
    w = sub.add_parser('write'); w.add_argument('merged'); w.add_argument('--date', required=True); w.add_argument('--force', action='store_true'); w.set_defaults(fn=write)
    args = ap.parse_args()
    try:
        args.fn(args)
    except build.SheetError as err:
        sys.exit(f'오류: {err}')
