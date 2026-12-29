'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { facts, type Locale } from '@/lib/bk-conf/i18n';
import type { FieldId, Row } from '@/lib/bk-conf/schedule';
import s from './timeline.module.css';

/* 가로축이 시간인 타임라인. 지도처럼 휠이나 두 손가락으로 확대하고 끌어서 움직인다.
   - 보이는 기간은 1년(가장 넓게)에서 1주(가장 좁게)까지다.
   - 위쪽은 논문 마감, 아래쪽은 학회 기간이다. 분야 색은 표와 같다.
   - 이름표는 자리가 있는 만큼만 보인다. 자리가 모자라면 BK 인정 IF 가 높은 학회부터 붙이고, 확대하면 나머지도 나온다.
   표에 걸린 검색과 필터를 그대로 따르며, 표에 없는 정보는 여기에도 없다. */

const MIN_SPAN = 7;
const MAX_SPAN = 365;
const AXIS_H = 46;          // 위쪽 눈금 줄
const TITLE_H = 30;         // '논문 마감', '학회 기간' 줄
const DOT = 6;              // 마감 점의 반지름에 여백을 더한 값
const GAP = 10;             // 같은 줄에 놓인 두 항목 사이
const FAR = 45;             // Abstract 마감이 이보다 앞서면 선으로 잇지 않고 따로 놓는다 (2단계로 받는 학회)
const PACK_STEP = 1.3;      // 이 배율만큼 확대될 때마다 줄을 다시 배치한다

/* ---------- 날짜: 1970-01-01 부터 센 날 수로 다룬다 ---------- */
const toDay = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / 86400000;
const toIso = (day: number) => new Date(day * 86400000).toISOString().slice(0, 10);
const monthStart = (iso: string, add = 0) => Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1 + add, 1) / 86400000;
const localToday = () => {
  const d = new Date();
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
};

type View = { x0: number; span: number };     // 왼쪽 끝의 날, 보이는 날 수
type Item = {
  id: string;
  kind: 'due' | 'event';
  rows: Row[];                                // event 는 회차가 여럿일 수 있다
  a: number; b: number;                       // 막대의 양 끝. due 는 Abstract 마감 ~ Paper 마감
  hasAbs: boolean;                            // 선으로 이은 Abstract 마감이 있다
  absOnly?: boolean;                          // 따로 떨어진 Abstract 마감 하나
  est: boolean;
  label: string; sub: string;
  labelW: number;
};
type Placed = { row: number; label: boolean };

const rank = (r: Row) => r.bk[0].v * 10 + (r.ccf ? { A: 3, B: 2, C: 1 }[r.ccf] : 0);

/* ---------- 줄 배치: 겹치지 않는 줄을 찾아 넣고, 자리가 없으면 이름표를 뺀다 ---------- */
function pack(items: Item[], ppd: number, limit: number) {
  const lanes: [number, number][][] = [];
  const out = new Map<string, Placed>();
  const put = (l: number, r: number, max: number) => {
    for (let i = 0; i < max; i++) {
      const lane = (lanes[i] ??= []);
      if (lane.every(([a, b]) => r + GAP <= a || l >= b + GAP)) {
        lane.push([l, r]);
        return i;
      }
    }
    return -1;
  };
  const box = (it: Item, label: boolean): [number, number] => {
    const a = it.a * ppd, b = it.b * ppd;
    if (it.kind === 'due') return [a - DOT, b + DOT + (label ? 4 + it.labelW : 0)];
    const w = Math.max(b - a, 8);
    return [a, a + (!label || w >= it.labelW + 14 ? w : w + 5 + it.labelW)];
  };
  const rest: Item[] = [];
  for (const it of [...items].sort((p, q) => rank(q.rows[0]) - rank(p.rows[0]) || p.b - q.b)) {
    const row = put(...box(it, true), limit);
    if (row >= 0) out.set(it.id, { row, label: true });
    else rest.push(it);
  }
  /* 점이나 막대만 먼저 놓고, 그 줄의 오른쪽이 비어 있으면 이름표를 붙인다 */
  for (const it of rest) out.set(it.id, { row: put(...box(it, false), 200), label: false });
  for (const it of rest) {
    const p = out.get(it.id)!, [l] = box(it, false), [, r] = box(it, true);
    const own = lanes[p.row].find(([a]) => a === l)!;
    if (lanes[p.row].some((o) => o !== own && o[0] < r + GAP && o[1] + GAP > l)) continue;
    own[1] = r;
    p.label = true;
  }
  return { at: out, used: Math.max(1, lanes.length) };
}

/* ---------- 눈금 ---------- */
function ticks(v: View, ppd: number, L: Locale) {
  const end = v.x0 + v.span;
  const months: { day: number; next: number; label: string }[] = [];
  for (let d = monthStart(toIso(v.x0)); d < end; ) {
    const next = monthStart(toIso(d), 1);
    const m = L.month(Number(toIso(d).slice(5, 7)));
    months.push({ day: d, next, label: m.text + m.unit });
    d = next;
  }
  const step = ppd >= 34 ? 1 : ppd * 7 >= 44 ? 7 : 0;           // 0 이면 월 눈금만
  const minor: { day: number; label: string; off: boolean }[] = [];
  if (step) {
    let d = Math.floor(v.x0);
    if (step === 7) while (new Date(d * 86400000).getUTCDay() !== 1) d--;   // 주 눈금은 월요일
    for (; d < end; d += step) {
      const wd = new Date(d * 86400000).getUTCDay();
      minor.push({ day: d, label: step === 1 && ppd >= 62 ? `${L.md(toIso(d))} ${L.weekday(toIso(d))}` : L.md(toIso(d)), off: step === 1 && wd % 6 === 0 });
    }
  }
  /* 윗줄: 월 눈금만 있을 때는 연도, 주나 날 눈금이 있을 때는 연월 */
  const heads = step
    ? months.map((m) => ({ day: m.day, next: m.next, label: L.yearMonth(toIso(m.day)) }))
    : months.filter((m, i) => i === 0 || toIso(m.day).slice(5, 7) === '01').map((m) => {
        const y = toIso(m.day).slice(0, 4);
        return { day: m.day, next: toDay(`${Number(y) + 1}-01-01`), label: L.year(y) };
      });
  return { months, minor, heads };
}

type Props = {
  rows: Row[];
  allRows: Row[];
  fields: { id: FieldId; label: string }[];
  picked: FieldId[];
  onPick: (id: FieldId) => void;
  L: Locale;
  onClose: () => void;
};

export default function Timeline({ rows, allRows, fields, picked, onPick, L, onClose }: Props) {
  const t = L.ui.timeline;
  const plot = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [open, setOpen] = useState<{ id: string; pinned: boolean } | null>(null);

  /* 움직일 수 있는 전체 기간. 필터와 상관없이 모든 학회로 정해 두어야 필터를 바꿔도 위치가 그대로다 */
  const { today, lo, hi } = useMemo(() => {
    const now = localToday();
    const due = allRows.flatMap((r) => (r.paper.date ? [toDay(r.paper.date)] : []));
    const end = Math.max(...due, ...allRows.map((r) => toDay(r.period.end)));
    return { today: now, lo: monthStart(toIso(Math.min(now, ...due))), hi: Math.max(monthStart(toIso(end), 2), now + MAX_SPAN) };
  }, [allRows]);
  const clamp = useCallback((v: View): View => {
    const span = Math.min(MAX_SPAN, Math.max(MIN_SPAN, v.span));
    return { span, x0: Math.min(hi - span, Math.max(lo, v.x0)) };
  }, [lo, hi]);

  const [view, setView] = useState<View>(() => clamp({ x0: lo, span: MAX_SPAN }));
  const now = useRef(view);        // 화면에 보이는 값
  const goal = useRef(view);       // 가고 있는 값
  const frame = useRef(0);

  /* 휠과 키보드는 목표를 정하고 조금씩 다가간다. 왼쪽 끝과 폭을 같은 비율로 옮기면 커서 아래 날짜가 제자리에 남는다 */
  const go = useCallback((v: View, smooth: boolean) => {
    goal.current = clamp(v);
    const commit = (n: View) => { now.current = n; setView(n); };
    cancelAnimationFrame(frame.current);
    if (!smooth || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return commit(goal.current);
    const step = () => {
      const g = goal.current, n = now.current;
      if (Math.abs(g.span - n.span) < g.span * 0.002 && Math.abs(g.x0 - n.x0) < g.span * 0.002) return commit(g);
      commit({ x0: n.x0 + (g.x0 - n.x0) * 0.24, span: n.span + (g.span - n.span) * 0.24 });
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, [clamp]);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  /** at: 화면에서 제자리에 둘 위치 (0 왼쪽 끝 ~ 1 오른쪽 끝) */
  const zoom = useCallback((factor: number, at = 0.5, smooth = true) => {
    const g = smooth ? goal.current : now.current;
    const span = Math.min(MAX_SPAN, Math.max(MIN_SPAN, g.span * factor));
    go({ span, x0: g.x0 + at * (g.span - span) }, smooth);
  }, [go]);

  /* ---------- 크기 ---------- */
  useLayoutEffect(() => {
    const el = scroller.current!;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    closeBtn.current?.focus({ preventScroll: true });
    return () => ro.disconnect();
  }, []);

  /* ---------- 휠 ---------- */
  useEffect(() => {
    const el = scroller.current!;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      setOpen((o) => (o?.pinned ? o : null));
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientHeight : 1;
      const dx = (e.shiftKey ? e.deltaX || e.deltaY : e.deltaX) * unit;
      const dy = e.shiftKey ? 0 : e.deltaY * unit;
      if (Math.abs(dx) > Math.abs(dy)) {
        const g = goal.current;
        go({ span: g.span, x0: g.x0 + (dx / el.clientWidth) * g.span }, false);
      } else {
        const at = (e.clientX - el.getBoundingClientRect().left) / el.clientWidth;
        zoom(Math.exp(Math.max(-120, Math.min(120, dy)) * (e.ctrlKey ? 0.01 : 0.0024)), at);
      }
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, [go, zoom]);

  /* ---------- 끌기, 두 손가락 확대, 누르기 ---------- */
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef({ moved: false, x: 0, y: 0, target: null as string | null });
  useEffect(() => {
    const el = scroller.current!;
    const map = fingers.current;
    const down = (e: PointerEvent) => {
      if (e.button) return;
      map.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (map.size === 1) {
        const hit = (e.target as Element).closest<HTMLElement>('[data-item]');
        gesture.current = { moved: false, x: e.clientX, y: e.clientY, target: hit?.dataset.item ?? null };
      } else gesture.current.moved = true;
    };
    const move = (e: PointerEvent) => {
      const p = map.get(e.pointerId);
      if (!p) return;
      const g = gesture.current;
      if (!g.moved && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 5) return;
      g.moved = true;
      const n = now.current, w = el.clientWidth, left = el.getBoundingClientRect().left;
      const before = [...map.values()].slice(0, 2).map((q) => ({ ...q }));
      p.x = e.clientX; p.y = e.clientY;
      const after = [...map.values()].slice(0, 2);
      if (after.length === 1) {
        el.scrollTop -= after[0].y - before[0].y;
        go({ span: n.span, x0: n.x0 - ((after[0].x - before[0].x) / w) * n.span }, false);
        return;
      }
      const gapOf = (q: { x: number; y: number }[]) => Math.max(24, Math.hypot(q[0].x - q[1].x, q[0].y - q[1].y));
      const mid = (q: { x: number }[]) => ((q[0].x + q[1].x) / 2 - left) / w;
      const span = Math.min(MAX_SPAN, Math.max(MIN_SPAN, (n.span * gapOf(before)) / gapOf(after)));
      go({ span, x0: n.x0 + mid(before) * n.span - mid(after) * span }, false);
    };
    const up = (e: PointerEvent) => {
      if (!map.delete(e.pointerId) || map.size || gesture.current.moved || e.type === 'pointercancel') return;
      const id = gesture.current.target;
      setOpen((o) => (id && !(o?.pinned && o.id === id) ? { id, pinned: true } : null));
    };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [go]);

  /* ---------- 키보드 ---------- */
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (open?.pinned) setOpen(null);
      else onClose();
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [open, onClose]);
  const onPlotKey = (e: React.KeyboardEvent) => {
    const g = goal.current;
    if (e.key === 'ArrowLeft') go({ ...g, x0: g.x0 - g.span * 0.15 }, true);
    else if (e.key === 'ArrowRight') go({ ...g, x0: g.x0 + g.span * 0.15 }, true);
    else if (e.key === '+' || e.key === '=') zoom(0.7);
    else if (e.key === '-') zoom(1 / 0.7);
    else return;
    e.preventDefault();
  };

  /* ---------- 항목 ---------- */
  const ppd = size.w ? size.w / view.span : 1;
  const detail = ppd >= (size.w < 700 ? 9 : 26);   // 충분히 확대되면 이름 아래에 날짜와 장소를 함께 적는다

  const items = useMemo(() => {
    const ctx = document.createElement('canvas').getContext('2d')!;
    const family = plot.current ? getComputedStyle(plot.current).fontFamily : 'sans-serif';
    const width = (label: string, sub: string) => {
      ctx.font = `600 ${detail ? 13.5 : 12.5}px ${family}`;
      const a = ctx.measureText(label).width;
      if (!detail) return Math.ceil(a) + 2;
      ctx.font = `400 12px ${family}`;
      return Math.ceil(Math.max(a, ctx.measureText(sub).width)) + 3;
    };
    const due: Item[] = [];
    const event = new Map<string, Item>();
    for (const r of rows) {
      const label = r.round ? `${r.name} ${L.round(r.round)}` : r.name;
      if (r.paper.date) {
        const b = toDay(r.paper.date) + 0.5;
        let abs = r.abstract.date ? toDay(r.abstract.date) + 0.5 : null;
        const subOf = (iso: string) => `${L.md(iso)} ${L.weekday(iso)} ${L.ui.due}`;
        if (abs !== null && b - abs > FAR) {
          const name = `${label} ${L.ui.abstractLabel}`, sub = subOf(r.abstract.date!);
          due.push({ id: `abs:${label}`, kind: 'due', rows: [r], a: abs, b: abs, hasAbs: false, absOnly: true, est: r.abstract.est, label: name, sub, labelW: width(name, sub) });
          abs = null;
        }
        const sub = subOf(r.paper.date);
        due.push({ id: `due:${label}`, kind: 'due', rows: [r], a: abs ?? b, b, hasAbs: abs !== null, est: r.paper.est, label, sub, labelW: width(label, sub) });
      }
      const id = `event:${r.name}:${r.period.start}`;
      const same = event.get(id);
      if (same) same.rows.push(r);
      else {
        const sub = `${L.range(r.period.start, r.period.end)} · ${L.place(r.place.main)}`;
        event.set(id, { id, kind: 'event', rows: [r], a: toDay(r.period.start), b: toDay(r.period.end) + 1, hasAbs: false, est: r.period.est, label: r.name, sub, labelW: width(r.name, sub) });
      }
    }
    return { due, event: [...event.values()] };
  }, [rows, L, detail, size.w > 0]);

  /* 배율이 일정 폭 안에서 바뀔 때는 배치를 그대로 두어 줄이 흔들리지 않게 한다 */
  const bucket = Math.floor(Math.log(ppd) / Math.log(PACK_STEP) + 1e-9);
  const lanes = useMemo(() => {
    const room = size.h - AXIS_H - TITLE_H * 2 - 14;
    const total = Math.max(size.w < 700 ? 12 : 8, Math.floor(room / (detail ? 44 : 21.5)));
    const base = PACK_STEP ** bucket;
    const event = pack(items.event, base, Math.ceil(total * 0.4));
    const due = pack(items.due, base, Math.max(4, total - event.used));
    /* 쓰인 줄 수에 맞춰 줄 높이를 정한다. 그래도 모자라면 세로로 끌어서 본다 */
    const fit = room / (due.used + event.used);
    return { due, event, rowH: detail ? 44 : Math.max(20, Math.min(26, fit)) };
  }, [items, bucket, detail, size]);
  const { rowH } = lanes;

  const dueTop = AXIS_H + TITLE_H;
  const eventTop = dueTop + lanes.due.used * rowH + TITLE_H;
  const height = Math.max(size.h, eventTop + lanes.event.used * rowH + 14);

  const x = (day: number) => (day - view.x0) * ppd;
  const { months, minor, heads } = ticks(view, ppd, L);
  const all = [...items.due, ...items.event];
  const active = open && all.find((i) => i.id === open.id);
  const activeName = active?.rows[0].name;

  const draw = (it: Item) => {
    const p = lanes[it.kind].at.get(it.id);
    if (!p) return null;
    const a = x(it.a), b = x(it.b);
    const w = it.kind === 'event' ? Math.max(b - a, 8) : 0;
    const inside = it.kind === 'event' && w >= it.labelW + 14;
    const right = (it.kind === 'due' ? b + DOT + 4 : inside ? a : a + w + 5) + (p.label ? it.labelW : 0);
    if (Math.max(right, b) < -20 || a > size.w + 20) return null;
    const on = activeName === undefined ? undefined : it.rows[0].name === activeName;
    const top = (it.kind === 'due' ? dueTop : eventTop) + p.row * rowH;
    /* 막대 안의 글자는 막대의 왼쪽이 화면 밖으로 나가도 보이는 자리에 남는다 */
    /* Paper 마감이 화면 오른쪽 밖이면 이름을 선 위로 옮긴다. Abstract 마감이 보이면 그 날짜를, 아니면 Paper 날짜를 적는다 */
    const onLine = it.hasAbs && b > size.w - 4;
    const sub = onLine && a > -4 ? `${L.ui.abstractLabel} ${L.md(it.rows[0].abstract.date!)} ${L.weekday(it.rows[0].abstract.date!)} ${L.ui.due}` : it.sub;
    const text = onLine ? Math.max(DOT + 4, 8 - a) : inside ? Math.min(Math.max(8, 8 - a), w - it.labelW - 4) : it.kind === 'event' ? w + 5 : b - a + DOT + 4;
    return (
      <button
        key={it.id}
        type="button"
        className={it.kind === 'due' ? s.due : s.event}
        data-item={it.id}
        data-cat={it.rows[0].cats[0]}
        data-est={it.est || undefined}
        data-on={on}
        data-dim={on === false || undefined}
        style={{ transform: `translateX(${a.toFixed(1)}px)`, top, height: rowH, width: Math.max(right - a, w, 1) }}
        aria-label={`${it.label}, ${it.kind === 'due' ? t.due : t.event}, ${it.sub}`}
        /* 확대하면 항목이 멈춘 커서 밑으로 들어오기도 한다. 마우스가 실제로 움직였을 때만 카드를 연다 */
        onPointerMove={(e) => { if (e.pointerType === 'mouse' && !e.buttons && (e.movementX || e.movementY) && open?.id !== it.id) setOpen((o) => (o?.pinned ? o : { id: it.id, pinned: false })); }}
        onPointerLeave={(e) => { if (e.pointerType === 'mouse') setOpen((o) => (o?.pinned ? o : null)); }}
        onClick={(e) => { if (e.detail === 0) setOpen({ id: it.id, pinned: true }); }}
      >
        {it.kind === 'due' ? (
          <>
            {it.hasAbs && <i className={s.link} style={{ width: b - a }} />}
            {it.hasAbs && b - a > 9 && <i className={s.abs} data-est={it.rows[0].abstract.est || undefined} />}
            <i className={it.absOnly ? s.abs : s.dot} data-est={it.est || undefined} style={{ left: b - a }} />
          </>
        ) : <i className={s.bar} style={{ width: w }} />}
        {p.label && (
          <span className={s.label} data-on-line={onLine || undefined} style={{ left: text }}>
            {it.label}
            {detail && <small>{sub}</small>}
          </span>
        )}
      </button>
    );
  };

  return (
    <section className={s.panel} role="dialog" aria-label={t.title}>
      <header className={s.head}>
        <h2>{t.title}</h2>
        <div className={s.chips} role="group" aria-label={L.ui.fieldFilter}>
          {fields.map((f) => (
            <button key={f.id} type="button" aria-pressed={picked.includes(f.id)} onClick={() => onPick(f.id)}>
              <i data-cat={f.id} />{L.field(f.label)}
            </button>
          ))}
        </div>
        <button ref={closeBtn} type="button" className={s.close} onClick={onClose} aria-label={L.ui.close} title={L.ui.close}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
        </button>
      </header>

      <div className={s.scroller} ref={scroller} role="group" aria-label={t.title} tabIndex={0} onKeyDown={onPlotKey} onDoubleClick={(e) => zoom(0.5, (e.clientX - e.currentTarget.getBoundingClientRect().left) / size.w)}>
        <div className={s.plot} ref={plot} style={{ height }}>
          {minor.filter((m) => m.off).map((m) => <i key={m.day} className={s.off} style={{ transform: `translateX(${x(m.day)}px)`, width: ppd }} />)}
          {minor.map((m) => <i key={m.day} className={s.gridMinor} style={{ transform: `translateX(${x(m.day)}px)` }} />)}
          {months.map((m) => <i key={m.day} className={s.grid} style={{ transform: `translateX(${x(m.day)}px)` }} />)}

          <div className={s.axis}>
            {heads.map((h) => {
              const left = Math.max(0, x(h.day));
              const room = x(h.next) - left;
              return room > (minor.length ? 80 : 48) && left < size.w && <b key={h.day} style={{ transform: `translateX(${left}px)`, maxWidth: room }}>{h.label}</b>;
            })}
            {(minor.length ? minor : months.map((m) => ({ ...m, off: false }))).map((m) => x(m.day) > -90 && (
              <span key={m.day} data-off={m.off || undefined} style={{ transform: `translateX(${x(m.day)}px)` }}>{m.label}</span>
            ))}
          </div>

          <h3 className={s.track} style={{ top: AXIS_H }}>{t.due}<small>{items.due.filter((i) => !i.absOnly).length}</small></h3>
          <h3 className={s.track} style={{ top: eventTop - TITLE_H }}>{t.event}<small>{items.event.length}</small></h3>

          {x(today) >= -1 && x(today) <= size.w && (
            <div className={s.today} data-flip={x(today) > size.w - 60 || undefined} style={{ transform: `translateX(${x(today + 0.5)}px)` }}><span>{t.today}</span></div>
          )}
          {items.due.map(draw)}
          {items.event.map(draw)}
          {all.length === 0 && <p className={s.none}>{L.ui.empty}</p>}
        </div>
      </div>

      {active && <Card key={active.id} item={active} pinned={!!open?.pinned} L={L} onClose={() => setOpen(null)}
        x={x(active.kind === 'due' ? active.b : Math.max(active.a, view.x0))}
        y={(active.kind === 'due' ? dueTop : eventTop) + (lanes[active.kind].at.get(active.id)?.row ?? 0) * rowH}
        rowH={rowH} scroller={scroller} />}

      <Overview view={view} lo={lo} hi={hi} days={items.due.filter((i) => !i.absOnly).map((i) => i.b)} L={L} label={t.overview} onMove={(x0) => go({ span: now.current.span, x0 }, false)} />

      <footer className={s.foot}>
        <span><i className={s.keyDot} />{t.due}</span>
        <span><i className={s.keyAbs} />{t.abstract}</span>
        <span><i className={s.keyBar} />{t.event}</span>
        <span><i className={`${s.keyDot} ${s.keyEst}`} /><i className={`${s.keyBar} ${s.keyEst}`} />{L.ui.est}</span>
      </footer>
    </section>
  );
}

/* ---------- 자세히 보기: 마우스를 올리면 잠깐, 누르면 닫을 때까지 ---------- */
function Card({ item, pinned, L, x, y, rowH, scroller, onClose }: {
  item: Item; pinned: boolean; L: Locale; x: number; y: number; rowH: number;
  scroller: React.RefObject<HTMLDivElement | null>; onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<{ left: number; top: number } | null>(null);
  useLayoutEffect(() => {
    const box = scroller.current!, el = ref.current!;
    const top = box.offsetTop + y - box.scrollTop;
    const below = top + rowH + 6;
    const fits = below + el.offsetHeight <= box.offsetTop + box.clientHeight + 40;
    setAt({
      left: box.offsetLeft + Math.max(8, Math.min(box.clientWidth - el.offsetWidth - 8, x - 24)),
      top: fits ? below : Math.max(8, top - el.offsetHeight - 6),
    });
  }, [x, y, rowH, scroller, pinned]);
  const r = item.rows[0];
  const { ui } = L;
  const { period, impact } = facts(r, L);
  return (
    <div ref={ref} className={s.card} data-pinned={pinned || undefined} style={at ? { left: at.left, top: at.top } : { visibility: 'hidden' }}>
      <p className={s.cardName}><i data-cat={r.cats[0]} />{r.name}{pinned && <button type="button" onClick={onClose} aria-label={ui.close}>×</button>}</p>
      <p className={s.cardFull}>{r.fullName}</p>
      <dl>
        {item.rows.map((row) => (
          <div key={row.round ?? ''}>
            {row.round && <><dt className={s.round}>{L.round(row.round)}</dt><dd /></>}
            <dt>{ui.paperLabel}</dt><dd><b>{facts(row, L).paper}</b></dd>
            <dt>{ui.abstractLabel}</dt><dd>{facts(row, L).abstract}</dd>
          </div>
        ))}
        <div>
          <dt>{ui.col.period}</dt><dd>{period}</dd>
          <dt>{ui.col.place}</dt><dd>{[L.place(r.place.main), r.place.sub && L.place(r.place.sub)].filter(Boolean).join(' · ')}</dd>
          <dt>{ui.col.field}</dt><dd>{L.field(r.field)}</dd>
          <dt>{ui.sortShort.bk}</dt><dd>{impact}{r.ccf && ` (${r.ccf})`}</dd>
        </div>
      </dl>
      {pinned && <a href={r.urls[0]} target="_blank" rel="noopener">{ui.official} ↗</a>}
    </div>
  );
}

/* ---------- 전체 기간에서 지금 보이는 자리 ---------- */
function Overview({ view, lo, hi, days, L, label, onMove }: {
  view: View; lo: number; hi: number; days: number[]; L: Locale; label: string; onMove: (x0: number) => void;
}) {
  const pct = (d: number) => `${((d - lo) / (hi - lo)) * 100}%`;
  const grab = useRef<number | null>(null);
  const dayAt = (e: React.PointerEvent) => {
    const b = e.currentTarget.getBoundingClientRect();
    return lo + ((e.clientX - b.left) / b.width) * (hi - lo);
  };
  const years: number[] = [];
  for (let y = Number(toIso(lo).slice(0, 4)); toDay(`${y}-01-01`) < hi; y++) if (toDay(`${y}-01-01`) >= lo) years.push(y);
  return (
    <div
      className={s.overview}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={Math.round(lo)}
      aria-valuemax={Math.round(hi - view.span)}
      aria-valuenow={Math.round(view.x0)}
      aria-valuetext={`${L.yearMonth(toIso(view.x0))} – ${L.yearMonth(toIso(view.x0 + view.span - 1))}`}
      onKeyDown={(e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        onMove(view.x0 + (e.key === 'ArrowLeft' ? -1 : 1) * view.span * 0.15);
      }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        const d = dayAt(e);
        const inside = d >= view.x0 && d <= view.x0 + view.span;
        grab.current = inside ? d - view.x0 : view.span / 2;
        if (!inside) onMove(d - view.span / 2);
      }}
      onPointerMove={(e) => { if (grab.current !== null) onMove(dayAt(e) - grab.current); }}
      onPointerUp={() => { grab.current = null; }}
      onPointerCancel={() => { grab.current = null; }}
    >
      {years.map((y) => <b key={y} style={{ left: pct(toDay(`${y}-01-01`)) }}>{hi - toDay(`${y}-01-01`) > (hi - lo) * 0.12 && L.year(String(y))}</b>)}
      {days.map((d, i) => <i key={i} style={{ left: pct(d) }} />)}
      <span style={{ left: pct(view.x0), width: `${(view.span / (hi - lo)) * 100}%` }} />
    </div>
  );
}
