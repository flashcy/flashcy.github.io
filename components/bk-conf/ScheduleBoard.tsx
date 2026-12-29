'use client';

import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { facts, LANGS, locale, type Lang, type Locale } from '@/lib/bk-conf/i18n';
import type { FieldId, MaybeDeadline, Row, Schedule } from '@/lib/bk-conf/schedule';
import LangToggle from './LangToggle';
import Timeline from './Timeline';
import s from './bk-conf.module.css';

type SortKey = 'paper' | 'period' | 'name' | 'bk';
type Sort = { key: SortKey; desc: boolean };
/** 휴대폰에서 버튼을 눌러야 나오는 것들. 넓은 화면에서는 검색과 필터가 늘 보인다 */
type Panel = 'search' | 'filter' | null;

const SORTS: SortKey[] = ['paper', 'period', 'name', 'bk'];
const DEFAULT_SORT: Sort = { key: 'paper', desc: false };
const LANG_KEY = 'bk-conf-lang';
const ALL = LANGS.map((l) => locale(l.id));
/** bk-conf.module.css 의 휴대폰 배치와 같은 폭 */
const PHONE = '(max-width: 760px)';

/* ---------- 검색: 학회명(약칭·정식 명칭)과 장소만 본다. 장소는 어느 언어로 쳐도 찾는다 ---------- */
const norm = (t: string) => t.normalize('NFC').toLowerCase();
const keyOf = (r: Row) => (r.round ? `${r.name} ${r.round}` : r.name);
const shownText = (r: Row, L: Locale) =>
  [r.name, r.round && L.round(r.round), L.place(r.place.main), r.place.sub && L.place(r.place.sub)].filter(Boolean).join(' ');

function matches(r: Row, terms: string[]) {
  const hay = norm([r.fullName, ...ALL.map((L) => shownText(r, L))].join('\n'));
  return terms.every((t) => hay.includes(t));
}

/** 휴대폰의 간략한 줄에는 장소가 없다. 장소에서 걸린 검색어가 있으면 장소를 함께 보여 준다 */
function needsPlace(r: Row, terms: string[]) {
  const name = norm(ALL.map((L) => `${r.name} ${r.round ? L.round(r.round) : ''}`).join('\n'));
  const place = norm(ALL.map((L) => `${L.place(r.place.main)} ${r.place.sub ? L.place(r.place.sub) : ''}`).join('\n'));
  return terms.some((t) => !name.includes(t) && place.includes(t));
}

/** 정식 명칭에서만 걸린 검색어가 있으면 왜 나왔는지 보이도록 명칭을 함께 보여 준다 */
function needsFullName(r: Row, terms: string[], L: Locale) {
  const shown = norm(shownText(r, L));
  const full = norm(r.fullName);
  return terms.some((t) => !shown.includes(t) && full.includes(t));
}

function Mark({ text, terms }: { text: string; terms: string[] }) {
  if (!terms.length) return <>{text}</>;
  const re = new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
  return <>{text.split(re).map((p, i) => (i % 2 ? <mark key={i} className={s.mark}>{p}</mark> : p))}</>;
}

/* ---------- 정렬과 묶음 ---------- */
const LAST = '9999'; // 날짜가 없으면 뒤로
const byPaper = (a: Row, b: Row) =>
  (a.paper.date ?? LAST).localeCompare(b.paper.date ?? LAST) ||
  (a.abstract.date ?? LAST).localeCompare(b.abstract.date ?? LAST);

function compare(key: SortKey, a: Row, b: Row) {
  if (key === 'paper') return (a.paper.date ?? '').localeCompare(b.paper.date ?? '');
  if (key === 'period') return a.period.start.localeCompare(b.period.start) || a.period.end.localeCompare(b.period.end);
  if (key === 'bk') return a.bk[0].v - b.bk[0].v;
  return a.name.localeCompare(b.name, 'en', { sensitivity: 'base', numeric: true });
}

/** 왼쪽 칸과 연도 띠는 정렬 기준을 따라간다: 날짜면 연·월, 학회명이면 첫 글자, IF면 IF 값.
    휴대폰에서는 왼쪽 칸과 연도 띠 대신 head 한 줄로 묶음을 나눈다 */
function groupOf(key: SortKey, r: Row, L: Locale): { year: string | null; rail: string; unit: string; head: string } {
  const initial = r.name[0].toUpperCase();
  if (key === 'name') return { year: null, rail: initial, unit: '', head: initial };
  if (key === 'bk') return { year: null, rail: String(r.bk[0].v), unit: '', head: `BK IF ${r.bk[0].v}` };
  const iso = key === 'paper' ? r.paper.date : r.period.start;
  if (!iso) {
    const text = r.paper.text ? L.word(r.paper.text) : '';
    return { year: text, rail: '', unit: '', head: text };
  }
  const m = L.month(Number(iso.slice(5, 7)));
  return { year: L.year(iso.slice(0, 4)), rail: m.text, unit: m.unit, head: L.yearMonth(iso) };
}

type Group = { id: string; year: string | null; newYear: boolean; rail: string; unit: string; head: string; rows: Row[] };

function groupRows(rows: Row[], key: SortKey, L: Locale): Group[] {
  const out: Group[] = [];
  for (const r of rows) {
    const g = groupOf(key, r, L);
    const id = `${g.year ?? ''}-${g.rail}`;
    const last = out[out.length - 1];
    if (last?.id === id) last.rows.push(r);
    else out.push({ ...g, id, newYear: !!g.year && last?.year !== g.year, rows: [r] });
  }
  return out;
}

/* ---------- 조각 ---------- */
function Triangles({ dir }: { dir: 'asc' | 'desc' | null }) {
  return (
    <svg className={s.tri} viewBox="0 0 8 12" aria-hidden="true" focusable="false">
      <path className={dir === 'asc' ? s.triOn : undefined} d="M4 0 8 5H0Z" />
      <path className={dir === 'desc' ? s.triOn : undefined} d="M4 12 0 7h8Z" />
    </svg>
  );
}

function SortButton({ label, tiny, active, desc, onClick, L }: { label: string; tiny?: string; active: boolean; desc: boolean; onClick: () => void; L: Locale }) {
  return (
    <button type="button" className={active ? `${s.sort} ${s.sortOn}` : s.sort} onClick={onClick} title={L.ui.sortBy(label, active && !desc)}>
      {tiny ? <><span className={s.wideText}>{label}</span><span className={s.phoneText}>{tiny}</span></> : label}
      <Triangles dir={active ? (desc ? 'desc' : 'asc') : null} />
      <span className="sr-only">{active ? L.ui.sorted(desc) : ''}</span>
    </button>
  );
}

/** 돋보기, 입력 칸, 지우기 버튼이 한 덩어리로 보이는 검색창 */
function SearchField({ value, onChange, L, ref }: { value: string; onChange: (v: string) => void; L: Locale; ref?: React.Ref<HTMLInputElement> }) {
  return (
    <div className={s.search}>
      <input
        ref={ref}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={L.ui.search}
        aria-label={L.ui.searchLabel}
        enterKeyHint="search"
        autoComplete="off"
        spellCheck={false}
      />
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
      {value && (
        <button type="button" onClick={(e) => { onChange(''); e.currentTarget.parentElement!.querySelector('input')!.focus(); }} aria-label={L.ui.clear} title={L.ui.clear}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17" /></svg>
        </button>
      )}
    </div>
  );
}

const Est = ({ L }: { L: Locale }) => <span className={s.est}>{L.ui.est}</span>;

function DateCell({ d, base, strong, L }: { d: MaybeDeadline; base?: string | null; strong?: boolean; L: Locale }) {
  if (!d.date) return <span className={s.muted}>{d.text && L.word(d.text)}</span>;
  const otherYear = base && d.date.slice(0, 4) !== base.slice(0, 4);
  return (
    <>
      <time dateTime={d.date} className={strong ? s.paperDate : s.absDate}>
        {otherYear && <span className={s.yr}>{d.date.slice(0, 4)}{L.lang !== 'en' && '.'}</span>}
        {L.md(d.date)}
      </time>
      <span className={s.wd}>{L.weekday(d.date)}<span className={s.narrow}> {L.ui.due}</span></span>
      {d.est && <Est L={L} />}
      {d.note && <span className={s.note}>{L.word(d.note)}</span>}
    </>
  );
}

/** 휴대폰 블록의 왼쪽 칸. 월은 머리글에 있으므로 일만 크게 적고, 예상이나 잠정은 그 아래에 붙인다.
    기간순이면 머리글이 학회가 열리는 달이므로 시작일을, 학회명순과 IF순이면 월이 없으므로 월까지 적는다 */
function Tile({ r, by, L }: { r: Row; by: SortKey; L: Locale }) {
  const { date, est, note, text } = by === 'period' ? { date: r.period.start, est: r.period.est, note: null, text: null } : r.paper;
  const tag = est ? L.ui.est : (note ?? text) && L.tag((note ?? text)!);
  const short = by === 'paper' || by === 'period';
  return (
    <span className={s.tile} data-cat={r.cats[0]}>
      <span className="sr-only">{by === 'period' ? L.ui.col.period : L.ui.col.paper} </span>
      {date && <time dateTime={date} data-long={!short || undefined}>{short ? Number(date.slice(8)) : L.md(date)}</time>}
      {tag && <small>{tag}</small>}
    </span>
  );
}

/** 휴대폰에서 블록을 펼쳤을 때 나오는 나머지 내용. 블록에 이미 보이는 IF 와 분야는 되풀이하지 않는다 */
function More({ r, terms, L, onLess }: { r: Row; terms: string[]; L: Locale; onLess: () => void }) {
  const { ui } = L;
  const f = facts(r, L);
  return (
    <td className={s.cMore} data-more>
      <p><Mark text={r.fullName} terms={terms} /></p>
      <dl>
        <dt>{ui.col.paper}</dt><dd>{f.paper}</dd>
        <dt>{ui.col.abstract}</dt><dd>{f.abstract}</dd>
        <dt>{ui.col.period}</dt><dd>{f.period}</dd>
        <dt>{ui.col.place}</dt>
        <dd><Mark text={[r.place.main, r.place.sub].filter((t) => t !== null).map(L.place).join(' · ')} terms={terms} /></dd>
        {r.bk.some((b) => b.kind) && <><dt>{ui.ifKind}</dt><dd>{f.impact}</dd></>}
      </dl>
      <button type="button" onClick={onLess} aria-label={ui.less} title={ui.less}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 15 7-7 7 7" /></svg>
      </button>
    </td>
  );
}

function ConfRow({ r, terms, alt, rail, by, L }: { r: Row; terms: string[]; alt: boolean; rail: React.ReactNode; by: SortKey; L: Locale }) {
  /* 휴대폰: 블록마다 간략히 보이다가 누르면 펼쳐진다. 넓은 화면은 처음부터 모두 보이므로 쓰지 않는다 */
  const [open, setOpen] = useState(false);
  const row = useRef<HTMLTableRowElement>(null);
  const toggle = () => {
    flushSync(() => setOpen((o) => !o));
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    row.current?.scrollIntoView({ block: 'nearest', behavior: calm ? 'instant' : 'smooth' });   // 펼친 내용이 화면 밖이면 보일 만큼만 움직인다
  };
  const onRow = (e: React.MouseEvent) => {
    if ((e.target as Element).closest('a, button, th, [data-more]') || !window.matchMedia(PHONE).matches) return;
    toggle();
  };
  const name = <Mark text={r.name} terms={terms} />;
  const round = r.round && <span className={s.round}><Mark text={L.round(r.round)} terms={terms} /></span>;
  const why = terms.length > 0 && !open;
  const full = why && needsFullName(r, terms, L);
  return (
    <tr ref={row} className={[s.row, alt && s.alt, rail && s.first].filter(Boolean).join(' ')} data-open={open || undefined} onClick={onRow}>
      {rail}
      <td className={s.cPaper}>
        <Tile r={r} by={by} L={L} />
        <span className={s.wideText}><DateCell d={r.paper} strong L={L} /></span>
      </td>
      <td className={s.cAbs}>
        <span className={s.cellLabel}>{L.ui.abstractLabel}</span>
        <DateCell d={r.abstract} base={r.paper.date} L={L} />
      </td>
      <td className={s.cName}>
        <span className={s.wideText}>
          <a href={r.urls[0]} target="_blank" rel="noopener" title={`${r.fullName} (${L.ui.official})`}>{name}</a>
          {round && ' '}{round}
          {full && <span className={s.full}><Mark text={r.fullName} terms={terms} /></span>}
        </span>
        <button type="button" className={s.nameBtn} aria-expanded={open} onClick={toggle}>{name}{round && ' '}{round}</button>
        {open && (
          <a className={s.site} href={r.urls[0]} target="_blank" rel="noopener" aria-label={`${r.name} ${L.ui.official}`} title={L.ui.official}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8.5 7H17v8.5" /></svg>
          </a>
        )}
      </td>
      <td className={s.cField}>
        <i className={s.sq} data-cat={r.cats[0]} />{L.field(r.field)}
        {full && <span className={s.why}><Mark text={r.fullName} terms={terms} /></span>}
        {why && needsPlace(r, terms) && <span className={s.why}><Mark text={[r.place.main, r.place.sub].filter((t) => t !== null).map(L.place).join(' · ')} terms={terms} /></span>}
      </td>
      <td className={s.cIf}>
        <span className={s.cellLabel}>IF</span>
        {r.bk.map((b, i) => (
          <span key={i} className={i ? s.if2 : s.if1}>{b.v}{b.kind && <small>{b.kind}</small>}</span>
        ))}
        {r.ccf && <span className={s.ccf} title={L.ui.ccfTitle(r.ccf)}>({r.ccf})</span>}
        <span className={s.ccfLine}>CCF {r.ccf ?? '–'}</span>
      </td>
      <td className={s.cPeriod}>
        <span className={s.yr}>{r.period.start.slice(0, 4)}</span>
        {L.range(r.period.start, r.period.end)}
        {r.period.est && <Est L={L} />}
        {r.period.extra && <span className={s.sub}>+ {L.extra(r.period.extra)}</span>}
      </td>
      <td className={r.place.tba ? `${s.cPlace} ${s.muted}` : s.cPlace}>
        <span className={s.city}>
          {r.place.main === '미발표' && <span className={s.narrow}>{L.ui.venue} </span>}
          <Mark text={L.place(r.place.main)} terms={terms} />
        </span>
        {r.place.sub && ' '}
        {r.place.sub && <span className={s.sub}><Mark text={L.place(r.place.sub)} terms={terms} /></span>}
      </td>
      {open && <More r={r} terms={terms} L={L} onLess={toggle} />}
    </tr>
  );
}

/* ---------- 본체 ---------- */
type Props = Pick<Schedule, 'asOf' | 'ccfEdition' | 'fields' | 'rows'> & {
  files: { id: 'xlsx' | 'poster' | 'list'; href: string; download?: boolean }[];
};

export default function ScheduleBoard({ asOf, ccfEdition, fields, rows, files }: Props) {
  const [sort, setSort] = useState<Sort>(DEFAULT_SORT);
  const [picked, setPicked] = useState<FieldId[]>([]);
  const [query, setQuery] = useState('');
  const [lang, setLang] = useState<Lang>('ko');
  const pageRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [panel, setPanel] = useState<Panel>(null);
  const [timeline, setTimeline] = useState(false);
  const [draft, setDraft] = useState('');        // 휴대폰 검색창에 치고 있는 말. 엔터를 쳐야 검색한다
  const searchRef = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const timelineBtn = useRef<HTMLButtonElement>(null);
  const first = useRef(true);
  const L = locale(lang);
  const { ui } = L;

  const terms = useMemo(() => norm(query).split(/\s+/).filter(Boolean), [query]);

  const groups = useMemo(() => {
    const hit = rows.filter((r) => (!picked.length || r.cats.some((c) => picked.includes(c))) && matches(r, terms));
    const sign = sort.desc ? -1 : 1;
    /* 상시 접수는 Paper 마감으로 정렬할 때 방향과 상관없이 맨 뒤. 값이 같으면 항상 마감이 빠른 순 */
    const rolling = (r: Row) => (sort.key === 'paper' && !r.paper.date ? 1 : 0);
    hit.sort((a, b) => rolling(a) - rolling(b) || sign * compare(sort.key, a, b) || byPaper(a, b));
    return groupRows(hit, sort.key, locale(lang));
  }, [rows, picked, terms, sort, lang]);
  const shown = useMemo(() => groups.flatMap((g) => g.rows), [groups]);
  const count = shown.length;
  const filtered = picked.length > 0 || terms.length > 0;
  const total = ui.total(rows.length);

  /* 고정 영역의 높이는 화면 폭에 따라 줄바꿈으로 달라진다. 표 머리글이 바로 아래에 붙도록 실제 높이를 잰다. */
  useEffect(() => {
    const bar = barRef.current;
    const page = pageRef.current;
    if (!bar || !page) return;
    /* 내림해서 겹치게 둔다. 소수 높이를 올리면 머리글 위로 행이 비치는 틈이 생긴다. */
    const measure = () => page.style.setProperty('--bar-h', `${Math.floor(bar.getBoundingClientRect().height)}px`);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(bar);
    return () => ro.disconnect();
  }, []);

  /* 기본은 한국어. 고른 언어는 이 브라우저에 기억한다 */
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (LANGS.some((l) => l.id === saved)) setLang(saved as Lang);
    } catch {}
  }, []);
  const onLang = (next: Lang) => {
    setLang(next);
    try { localStorage.setItem(LANG_KEY, next); } catch {}
  };
  /* 화면 낭독기와 한자 글꼴이 언어에 맞게 바뀌도록 문서의 언어와 제목도 바꾼다.
     Next.js 가 페이지를 띄운 뒤 metadata 의 한국어 제목을 다시 넣으므로, 제목은 바뀔 때마다 맞춘다. */
  useEffect(() => {
    const { title } = locale(lang).ui;
    const sync = () => { if (document.title !== title) document.title = title; };
    const watch = new MutationObserver(sync);
    watch.observe(document.head, { childList: true, characterData: true, subtree: true });
    sync();
    document.documentElement.lang = LANGS.find((l) => l.id === lang)!.tag;
    return () => {
      watch.disconnect();
      document.documentElement.lang = 'ko';
    };
  }, [lang]);

  /* 조건을 바꾸면 목록의 처음부터 보여 준다 */
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [sort, picked, terms]);

  /* 휴대폰의 검색창과 필터 시트. 키보드가 바로 뜨려면 누른 순간에 입력 칸이 이미 보여야 한다 */
  const openPanel = (next: Panel, from: HTMLButtonElement) => {
    opener.current = from;
    flushSync(() => { setPanel(next); setDraft(query); });
    if (next === 'search') searchRef.current?.focus();
    if (next === 'filter') sheetRef.current?.focus();
  };
  useEffect(() => {
    if (!panel) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setPanel(null); opener.current?.focus(); } };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [panel]);
  const closeTimeline = () => { setTimeline(false); timelineBtn.current?.focus(); };

  const onSort = (key: SortKey) => setSort((c) => ({ key, desc: c.key === key ? !c.desc : false }));
  const onPick = (id: FieldId) =>
    setPicked((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
  const reset = () => { setPicked([]); setQuery(''); };

  const sortButton = (key: SortKey, short = false) => (
    <SortButton label={short ? ui.sortShort[key] : ui.col[key]} tiny={short ? ui.sortTiny[key] : undefined} active={sort.key === key} desc={sort.desc} onClick={() => onSort(key)} L={L} />
  );
  const sortedTh = (key: SortKey) => ({
    scope: 'col' as const,
    'aria-sort': sort.key === key ? (sort.desc ? ('descending' as const) : ('ascending' as const)) : undefined,
  });

  return (
    <main className={s.page} data-lang={lang} data-panel={panel ?? undefined} data-filtered={filtered || undefined} ref={pageRef}>
      <div className={s.bar} ref={barRef}>
        <div className={s.head}>
          <h1>{ui.title}</h1>
          <p className={s.files}>
            <span>{ui.asOf} <b>{L.fullDate(asOf)}</b></span>
            {files.map((f) => (
              <a key={f.href} href={f.href} {...(f.download ? { download: true } : { target: '_blank', rel: 'noopener' })}>{ui.files[f.id]}</a>
            ))}
          </p>
        </div>
        <div className={s.tools}>
          <SearchField value={query} onChange={setQuery} L={L} />
          {/* 넓은 화면에서는 이 상자가 사라지고(display: contents) 안의 버튼만 줄에 놓인다. 휴대폰에서는 아래에서 올라오는 시트가 된다 */}
          <div
            className={s.sheet}
            ref={sheetRef}
            tabIndex={-1}
            {...(panel === 'filter' && { role: 'dialog', 'aria-label': ui.filterShort })}
          >
            <p className={s.sheetTitle}>{ui.col.field}</p>
            <div className={s.chips} role="group" aria-label={ui.fieldFilter}>
              {fields.map((f) => (
                <button key={f.id} type="button" className={s.chip} aria-pressed={picked.includes(f.id)} onClick={() => onPick(f.id)}>
                  <i className={s.sq} data-cat={f.id} />{L.field(f.label)}
                </button>
              ))}
            </div>
            <p className={s.sheetTitle}>{ui.sortGroup}</p>
            <div className={s.sortRow} role="group" aria-label={ui.sortGroup}>
              {SORTS.map((k) => <Fragment key={k}>{sortButton(k, true)}</Fragment>)}
            </div>
            <div className={s.sheetFoot}>
              <button type="button" onClick={reset} disabled={!filtered}>{ui.reset}</button>
              <button type="button" className={s.primary} onClick={() => setPanel(null)}>{ui.show(count)}</button>
            </div>
          </div>
          <p className={s.count} role="status">
            <span className={s.active}>
              {[...fields.filter((f) => picked.includes(f.id)).map((f) => L.field(f.label)), query.trim() && `“${query.trim()}”`].filter(Boolean).join(', ')}
            </span>
            <span>
              {filtered && <><b>{count}</b> / </>}{filtered ? total.n : <b>{total.n}</b>}{total.unit}
            </span>
            {filtered && <button type="button" className={s.reset} onClick={reset}>{ui.reset}</button>}
          </p>
        </div>
      </div>

      <table className={s.table}>
        <thead>
          <tr>
            <th scope="col" className={s.hRail}><span className="sr-only">{ui.col.group}</span></th>
            <th {...sortedTh('paper')} className={s.hPaper}>{sortButton('paper')}</th>
            <th scope="col" className={s.hAbs}>{ui.col.abstract}</th>
            <th {...sortedTh('name')} className={s.hName}>{sortButton('name')}</th>
            <th scope="col" className={s.hField}>{ui.col.field}</th>
            <th {...sortedTh('bk')} className={s.hIf}>{sortButton('bk')}</th>
            <th {...sortedTh('period')} className={s.hPeriod}>{sortButton('period')}</th>
            <th scope="col" className={s.hPlace}>{ui.col.place}</th>
          </tr>
        </thead>
        {groups.map((g) => (
          <Fragment key={g.id}>
            {g.newYear && (
              <tbody className={s.yearBody}>
                <tr><th scope="rowgroup" colSpan={8} className={s.year}>{g.year}</th></tr>
              </tbody>
            )}
            <tbody className={g.year ? s.group : `${s.group} ${s.noYear}`}>
              {g.rows.map((r, i) => (
                <ConfRow
                  key={keyOf(r)}
                  r={r}
                  L={L}
                  by={sort.key}
                  terms={terms}
                  alt={i % 2 === 1}
                  rail={i === 0 && (
                    <th scope="rowgroup" rowSpan={g.rows.length} className={s.rail}>
                      <span className={s.railIn}>{g.rail}{g.unit && <small>{g.unit}</small>}</span>
                      <span className={s.railHead}>{g.head} <small>({g.rows.length})</small>{sort.key === 'period' && <small className={s.headNote}>{ui.sortShort.period}</small>}</span>
                    </th>
                  )}
                />
              ))}
            </tbody>
          </Fragment>
        ))}
      </table>
      {count === 0 && (
        <p className={s.empty}>
          {ui.empty} <button type="button" className={s.reset} onClick={reset}>{ui.resetAll}</button>
        </p>
      )}

      <footer className={s.foot}>
        <p>{ui.foot.terms.map(([term, text], i) => <Fragment key={term}>{i > 0 && ' · '}<b>{term}</b> {text}</Fragment>)}</p>
        <p>{ui.foot.time}<span className={s.wideText}> {ui.foot.absYear}</span></p>
        <p>{ui.foot.ccf(L.edition(ccfEdition))}</p>
        {ui.foot.files && <p>{ui.foot.files}</p>}
      </footer>
      {/* 휴대폰 검색창: 뒤를 어둡게 하고 띄운다. 엔터를 치면 검색하고, 다른 곳을 누르면 그대로 닫힌다 */}
      {panel === 'search' && (
        <form className={s.searchPop} role="search" onSubmit={(e) => { e.preventDefault(); setQuery(draft.trim()); setPanel(null); }}>
          <SearchField value={draft} onChange={setDraft} L={L} ref={searchRef} />
        </form>
      )}
      {panel && <div className={s.backdrop} onClick={() => setPanel(null)} />}
      <div className={s.dock}>
        <button type="button" className={`${s.dockBtn} ${s.phoneBtn}`} onClick={(e) => openPanel('search', e.currentTarget)} aria-label={ui.searchShort} title={ui.searchShort} data-on={terms.length > 0 || undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
        </button>
        <button type="button" className={`${s.dockBtn} ${s.phoneBtn}`} onClick={(e) => openPanel('filter', e.currentTarget)} aria-label={ui.filterShort} title={ui.filterShort} data-on={picked.length > 0 || undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9" /><circle cx="16" cy="7" r="2.6" /><circle cx="8" cy="17" r="2.6" /></svg>
        </button>
        <button ref={timelineBtn} type="button" className={s.dockBtn} onClick={() => setTimeline((o) => !o)} aria-label={ui.timeline.title} title={ui.timeline.title} aria-expanded={timeline}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h8M8 12h9M13 18h7" /></svg>
        </button>
      </div>
      <LangToggle lang={lang} label={ui.language} onChange={onLang} />
      {timeline && <Timeline rows={shown} allRows={rows} fields={fields} picked={picked} onPick={onPick} L={L} onClose={closeTimeline} />}
    </main>
  );
}
