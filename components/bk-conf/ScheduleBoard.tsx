'use client';

import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import type { FieldId, MaybeDeadline, Row, Schedule } from '@/lib/bk-conf/schedule';
import s from './bk-conf.module.css';

type SortKey = 'paper' | 'period' | 'name' | 'bk';
type Sort = { key: SortKey; desc: boolean };

const SORTS: { key: SortKey; label: string; short: string }[] = [
  { key: 'paper', label: 'Paper 마감', short: 'Paper 마감' },
  { key: 'period', label: '학회 기간', short: '학회 기간' },
  { key: 'name', label: '학회 · 회차', short: '학회명' },
  { key: 'bk', label: 'BK 인정 IF (CCF)', short: 'BK IF (CCF)' },
];
const DEFAULT_SORT: Sort = { key: 'paper', desc: false };
const WEEK = ['일', '월', '화', '수', '목', '금', '토'];

/* ---------- 날짜 표기: 시간대에 흔들리지 않게 문자열을 직접 나눈다 ---------- */
const md = (iso: string) => `${Number(iso.slice(5, 7))}.${iso.slice(8)}`;
const weekday = (iso: string) => WEEK[new Date(`${iso}T00:00:00Z`).getUTCDay()];

/* ---------- 검색: 학회명(약칭·정식 명칭)과 장소만 본다 ---------- */
const norm = (t: string) => t.normalize('NFC').toLowerCase();
const nameOf = (r: Row) => (r.round ? `${r.name} ${r.round}` : r.name);
const placeOf = (r: Row) => (r.place.sub ? `${r.place.main} ${r.place.sub}` : r.place.main);

function matches(r: Row, terms: string[]) {
  const hay = norm(`${nameOf(r)}\n${r.fullName}\n${placeOf(r)}`);
  return terms.every((t) => hay.includes(t));
}

/** 정식 명칭에서만 걸린 검색어가 있으면 왜 나왔는지 보이도록 명칭을 함께 보여 준다 */
function needsFullName(r: Row, terms: string[]) {
  const shown = norm(`${nameOf(r)}\n${placeOf(r)}`);
  return terms.some((t) => !shown.includes(t));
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
function groupOf(key: SortKey, r: Row): { year: string | null; rail: string; unit: string } {
  if (key === 'name') return { year: null, rail: r.name[0].toUpperCase(), unit: '' };
  if (key === 'bk') return { year: null, rail: String(r.bk[0].v), unit: '' };
  const iso = key === 'paper' ? r.paper.date : r.period.start;
  if (!iso) return { year: r.paper.text, rail: '', unit: '' };
  return { year: `${iso.slice(0, 4)}년`, rail: String(Number(iso.slice(5, 7))), unit: '월' };
}

type Group = { id: string; year: string | null; newYear: boolean; rail: string; unit: string; rows: Row[] };

function groupRows(rows: Row[], key: SortKey): Group[] {
  const out: Group[] = [];
  for (const r of rows) {
    const g = groupOf(key, r);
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

function SortButton({ label, active, desc, onClick }: { label: string; active: boolean; desc: boolean; onClick: () => void }) {
  const next = active && !desc ? '내림차순' : '오름차순';
  return (
    <button type="button" className={active ? `${s.sort} ${s.sortOn}` : s.sort} onClick={onClick} title={`${label} ${next}으로 정렬`}>
      {label}
      <Triangles dir={active ? (desc ? 'desc' : 'asc') : null} />
      <span className="sr-only">{active ? (desc ? ' 내림차순 정렬됨' : ' 오름차순 정렬됨') : ''}</span>
    </button>
  );
}

const Est = () => <span className={s.est}>예상</span>;

function DateCell({ d, base, strong }: { d: MaybeDeadline; base?: string | null; strong?: boolean }) {
  if (!d.date) return <span className={s.muted}>{d.text}</span>;
  const otherYear = base && d.date.slice(0, 4) !== base.slice(0, 4);
  return (
    <>
      <time dateTime={d.date} className={strong ? s.paperDate : s.absDate}>
        {otherYear && <span className={s.yr}>{d.date.slice(0, 4)}.</span>}
        {md(d.date)}
      </time>
      <span className={s.wd}>{weekday(d.date)}<span className={s.narrow}> 마감</span></span>
      {d.est && <Est />}
      {d.note && <span className={s.note}>{d.note}</span>}
    </>
  );
}

function ConfRow({ r, terms, alt, rail }: { r: Row; terms: string[]; alt: boolean; rail: React.ReactNode }) {
  return (
    <tr className={[s.row, alt && s.alt, rail && s.first].filter(Boolean).join(' ')}>
      {rail}
      <td className={s.cPaper}><DateCell d={r.paper} strong /></td>
      <td className={s.cAbs}>
        <span className={s.cellLabel}>Abstract</span>
        <DateCell d={r.abstract} base={r.paper.date} />
      </td>
      <td className={s.cName}>
        <a href={r.urls[0]} target="_blank" rel="noopener" title={`${r.fullName} (공식 페이지)`}>
          <Mark text={r.name} terms={terms} />
        </a>
        {r.round && ' '}
        {r.round && <span className={s.round}><Mark text={r.round} terms={terms} /></span>}
        {terms.length > 0 && needsFullName(r, terms) && (
          <span className={s.full}><Mark text={r.fullName} terms={terms} /></span>
        )}
      </td>
      <td className={s.cField}><i className={s.sq} data-cat={r.cats[0]} />{r.field}</td>
      <td className={s.cIf}>
        <span className={s.cellLabel}>IF</span>
        {r.bk.map((b, i) => (
          <span key={i} className={i ? s.if2 : s.if1}>{b.v}{b.kind && <small>{b.kind}</small>}</span>
        ))}
        {r.ccf && <span className={s.ccf} title={`CCF 등급 ${r.ccf}`}>({r.ccf})</span>}
      </td>
      <td className={s.cPeriod}>
        <span className={s.yr}>{r.period.start.slice(0, 4)}</span>
        {md(r.period.start)}–{md(r.period.end)}
        {r.period.est && <Est />}
        {r.period.extra && <span className={s.sub}>+ {r.period.extra.join('–')}</span>}
      </td>
      <td className={r.place.tba ? `${s.cPlace} ${s.muted}` : s.cPlace}>
        <span className={s.city}>
          {r.place.main === '미발표' && <span className={s.narrow}>개최지 </span>}
          <Mark text={r.place.main} terms={terms} />
        </span>
        {r.place.sub && <span className={s.sub}><Mark text={r.place.sub} terms={terms} /></span>}
      </td>
    </tr>
  );
}

/* ---------- 본체 ---------- */
type Props = Pick<Schedule, 'asOf' | 'ccfEdition' | 'fields' | 'rows'> & {
  files: { label: string; href: string; download?: boolean }[];
};

export default function ScheduleBoard({ asOf, ccfEdition, fields, rows, files }: Props) {
  const [sort, setSort] = useState<Sort>(DEFAULT_SORT);
  const [picked, setPicked] = useState<FieldId[]>([]);
  const [query, setQuery] = useState('');
  const pageRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  const terms = useMemo(() => norm(query).split(/\s+/).filter(Boolean), [query]);

  const groups = useMemo(() => {
    const hit = rows.filter((r) => (!picked.length || r.cats.some((c) => picked.includes(c))) && matches(r, terms));
    const sign = sort.desc ? -1 : 1;
    /* 상시 접수는 Paper 마감으로 정렬할 때 방향과 상관없이 맨 뒤. 값이 같으면 항상 마감이 빠른 순 */
    const rolling = (r: Row) => (sort.key === 'paper' && !r.paper.date ? 1 : 0);
    hit.sort((a, b) => rolling(a) - rolling(b) || sign * compare(sort.key, a, b) || byPaper(a, b));
    return groupRows(hit, sort.key);
  }, [rows, picked, terms, sort]);
  const count = groups.reduce((n, g) => n + g.rows.length, 0);
  const filtered = picked.length > 0 || terms.length > 0;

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
    const o = SORTS.find((x) => x.key === key)!;
    return <SortButton label={short ? o.short : o.label} active={sort.key === key} desc={sort.desc} onClick={() => onSort(key)} />;
  };
  const sortedTh = (key: SortKey) => ({
    scope: 'col' as const,
    'aria-sort': sort.key === key ? (sort.desc ? ('descending' as const) : ('ascending' as const)) : undefined,
  });

  return (
    <main className={s.page} ref={pageRef}>
      <div className={s.bar} ref={barRef}>
        <div className={s.head}>
          <h1>BK 인정 학회 제출 일정</h1>
          <p className={s.files}>
            <span>자료 기준일 <b>{asOf.replaceAll('-', '.')}</b></span>
            {files.map((f) => (
              <a key={f.href} href={f.href} {...(f.download ? { download: true } : { target: '_blank', rel: 'noopener' })}>{f.label}</a>
            ))}
          </p>
        </div>
        <div className={s.tools}>
          <input
            type="search"
            className={s.search}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="학회명, 장소 검색"
            aria-label="학회명과 장소로 검색"
          />
          <div className={s.chips} role="group" aria-label="분야 필터">
            {fields.map((f) => (
              <button key={f.id} type="button" className={s.chip} aria-pressed={picked.includes(f.id)} onClick={() => onPick(f.id)}>
                <i className={s.sq} data-cat={f.id} />{f.label}
              </button>
            ))}
          </div>
          <p className={s.count} role="status">
            {filtered ? <><b>{count}</b> / {rows.length}건</> : <><b>{rows.length}</b>건</>}
            {filtered && <button type="button" className={s.reset} onClick={reset}>초기화</button>}
          </p>
        </div>
        <div className={s.sortRow} role="group" aria-label="정렬">
          {SORTS.map((o) => <Fragment key={o.key}>{sortButton(o.key, true)}</Fragment>)}
        </div>
      </div>

      <table className={s.table}>
        <thead>
          <tr>
            <th scope="col" className={s.hRail}><span className="sr-only">묶음</span></th>
            <th {...sortedTh('paper')} className={s.hPaper}>{sortButton('paper')}</th>
            <th scope="col" className={s.hAbs}>Abstract 마감</th>
            <th {...sortedTh('name')} className={s.hName}>{sortButton('name')}</th>
            <th scope="col" className={s.hField}>분야</th>
            <th {...sortedTh('bk')} className={s.hIf}>{sortButton('bk')}</th>
            <th {...sortedTh('period')} className={s.hPeriod}>{sortButton('period')}</th>
            <th scope="col" className={s.hPlace}>장소</th>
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
                  key={nameOf(r)}
                  r={r}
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
          조건에 맞는 학회가 없습니다. <button type="button" className={s.reset} onClick={reset}>검색과 필터 초기화</button>
        </p>
      )}

      <footer className={s.foot}>
        <p>
          <b>없음</b> 별도 Abstract 마감 없음 · <b>없음*</b> 전회 기준으로 없음 · <b>미공지 / 미발표</b> 공식 발표 전 ·{' '}
          <b>예상</b> 공식 발표 전이라 전회 일정으로 추정한 날짜 · <b>잠정</b> 공식 사이트에 나왔지만 바뀔 수 있는 날짜
        </p>
        <p>마감 시각과 시간대(AoE 등)는 각 학회 CFP에서 확인하세요. 연도가 붙은 Abstract 날짜는 Paper 마감과 해가 다릅니다.</p>
        <p>
          BK 인정 IF 옆 괄호는 중국컴퓨터학회(CCF) 추천 목록 {ccfEdition}의 등급입니다. 괄호가 없으면 목록에 없는 학회입니다.{' '}
          정렬은 BK 인정 IF만 보며, oral과 spotlight로 나뉜 학회는 oral 값을 씁니다.
        </p>
      </footer>
    </main>
  );
}
