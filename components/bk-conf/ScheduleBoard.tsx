'use client';

import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { LANGS, locale, type Lang, type Locale } from '@/lib/bk-conf/i18n';
import type { FieldId, MaybeDeadline, Row, Schedule } from '@/lib/bk-conf/schedule';
import LangToggle from './LangToggle';
import s from './bk-conf.module.css';

type SortKey = 'paper' | 'period' | 'name' | 'bk';
type Sort = { key: SortKey; desc: boolean };

const SORTS: SortKey[] = ['paper', 'period', 'name', 'bk'];
const DEFAULT_SORT: Sort = { key: 'paper', desc: false };
const LANG_KEY = 'bk-conf-lang';
const ALL = LANGS.map((l) => locale(l.id));

/* ---------- 검색: 학회명(약칭·정식 명칭)과 장소만 본다. 장소는 어느 언어로 쳐도 찾는다 ---------- */
const norm = (t: string) => t.normalize('NFC').toLowerCase();
const keyOf = (r: Row) => (r.round ? `${r.name} ${r.round}` : r.name);
const shownText = (r: Row, L: Locale) =>
  [r.name, r.round && L.round(r.round), L.place(r.place.main), r.place.sub && L.place(r.place.sub)].filter(Boolean).join(' ');

function matches(r: Row, terms: string[]) {
  const hay = norm([r.fullName, ...ALL.map((L) => shownText(r, L))].join('\n'));
  return terms.every((t) => hay.includes(t));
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

/** 왼쪽 칸과 연도 띠는 정렬 기준을 따라간다: 날짜면 연·월, 학회명이면 첫 글자, IF면 IF 값 */
function groupOf(key: SortKey, r: Row, L: Locale): { year: string | null; rail: string; unit: string } {
  if (key === 'name') return { year: null, rail: r.name[0].toUpperCase(), unit: '' };
  if (key === 'bk') return { year: null, rail: String(r.bk[0].v), unit: '' };
  const iso = key === 'paper' ? r.paper.date : r.period.start;
  if (!iso) return { year: r.paper.text && L.word(r.paper.text), rail: '', unit: '' };
  const m = L.month(Number(iso.slice(5, 7)));
  return { year: L.year(iso.slice(0, 4)), rail: m.text, unit: m.unit };
}

type Group = { id: string; year: string | null; newYear: boolean; rail: string; unit: string; rows: Row[] };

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

function SortButton({ label, active, desc, onClick, L }: { label: string; active: boolean; desc: boolean; onClick: () => void; L: Locale }) {
  return (
    <button type="button" className={active ? `${s.sort} ${s.sortOn}` : s.sort} onClick={onClick} title={L.ui.sortBy(label, active && !desc)}>
      {label}
      <Triangles dir={active ? (desc ? 'desc' : 'asc') : null} />
      <span className="sr-only">{active ? L.ui.sorted(desc) : ''}</span>
    </button>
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

function ConfRow({ r, terms, alt, rail, L }: { r: Row; terms: string[]; alt: boolean; rail: React.ReactNode; L: Locale }) {
  return (
    <tr className={[s.row, alt && s.alt, rail && s.first].filter(Boolean).join(' ')}>
      {rail}
      <td className={s.cPaper}><DateCell d={r.paper} strong L={L} /></td>
      <td className={s.cAbs}>
        <span className={s.cellLabel}>Abstract</span>
        <DateCell d={r.abstract} base={r.paper.date} L={L} />
      </td>
      <td className={s.cName}>
        <a href={r.urls[0]} target="_blank" rel="noopener" title={`${r.fullName} (${L.ui.official})`}>
          <Mark text={r.name} terms={terms} />
        </a>
        {r.round && ' '}
        {r.round && <span className={s.round}><Mark text={L.round(r.round)} terms={terms} /></span>}
        {terms.length > 0 && needsFullName(r, terms, L) && (
          <span className={s.full}><Mark text={r.fullName} terms={terms} /></span>
        )}
      </td>
      <td className={s.cField}><i className={s.sq} data-cat={r.cats[0]} />{L.field(r.field)}</td>
      <td className={s.cIf}>
        <span className={s.cellLabel}>IF</span>
        {r.bk.map((b, i) => (
          <span key={i} className={i ? s.if2 : s.if1}>{b.v}{b.kind && <small>{b.kind}</small>}</span>
        ))}
        {r.ccf && <span className={s.ccf} title={L.ui.ccfTitle(r.ccf)}>({r.ccf})</span>}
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
        {r.place.sub && <span className={s.sub}><Mark text={L.place(r.place.sub)} terms={terms} /></span>}
      </td>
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
  const count = groups.reduce((n, g) => n + g.rows.length, 0);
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

  const onSort = (key: SortKey) => setSort((c) => ({ key, desc: c.key === key ? !c.desc : false }));
  const onPick = (id: FieldId) =>
    setPicked((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
  const reset = () => { setPicked([]); setQuery(''); };

  const sortButton = (key: SortKey, short = false) => {
    return <SortButton label={short ? ui.sortShort[key] : ui.col[key]} active={sort.key === key} desc={sort.desc} onClick={() => onSort(key)} L={L} />;
  };
  const sortedTh = (key: SortKey) => ({
    scope: 'col' as const,
    'aria-sort': sort.key === key ? (sort.desc ? ('descending' as const) : ('ascending' as const)) : undefined,
  });

  return (
    <main className={s.page} data-lang={lang} ref={pageRef}>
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
          <input
            type="search"
            className={s.search}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={ui.search}
            aria-label={ui.searchLabel}
          />
          <div className={s.chips} role="group" aria-label={ui.fieldFilter}>
            {fields.map((f) => (
              <button key={f.id} type="button" className={s.chip} aria-pressed={picked.includes(f.id)} onClick={() => onPick(f.id)}>
                <i className={s.sq} data-cat={f.id} />{L.field(f.label)}
              </button>
            ))}
          </div>
          <p className={s.count} role="status">
            {filtered && <><b>{count}</b> / </>}{filtered ? total.n : <b>{total.n}</b>}{total.unit}
            {filtered && <button type="button" className={s.reset} onClick={reset}>{ui.reset}</button>}
          </p>
        </div>
        <div className={s.sortRow} role="group" aria-label={ui.sortGroup}>
          {SORTS.map((k) => <Fragment key={k}>{sortButton(k, true)}</Fragment>)}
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
                  terms={terms}
                  alt={i % 2 === 1}
                  rail={i === 0 && (
                    <th scope="rowgroup" rowSpan={g.rows.length} className={s.rail}>
                      <span className={s.railIn}>{g.rail}{g.unit && <small>{g.unit}</small>}</span>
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
        <p>{ui.foot.time}</p>
        <p>{ui.foot.ccf(L.edition(ccfEdition))}</p>
        {ui.foot.files && <p>{ui.foot.files}</p>}
      </footer>
      <LangToggle lang={lang} label={ui.language} onChange={onLang} />
    </main>
  );
}
