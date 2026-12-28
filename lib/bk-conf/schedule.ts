import data from './schedule.json';

/* scripts/bk-conf/build.py 가 엑셀에서 만든 schedule.json 의 형식.
   schedule.json 은 직접 고치지 않는다. 엑셀을 고치고 스크립트를 다시 돌린다. */

export type FieldId = 'vision' | 'graphics' | 'security' | 'genai' | 'xr' | 'lidar';

export type Deadline = {
  date: string;
  /** 전회 일정으로 추정한 날짜 */
  est: boolean;
  /** 엑셀 날짜 옆에 붙은 말 (초청 후, 확장초록 등) */
  note: string | null;
};

export type MaybeDeadline = Omit<Deadline, 'date'> & { date: string | null; text: string | null };

export type Row = {
  name: string;
  round: string | null;
  fullName: string;
  field: string;
  /** 첫 항목이 색을 정하고, 필터는 모든 항목을 본다 */
  cats: FieldId[];
  bk: { v: number; kind: string | null }[];
  /** 중국컴퓨터학회(CCF) 추천 목록의 등급. 목록에 없으면 null */
  ccf: 'A' | 'B' | 'C' | null;
  /** 날짜가 없으면 text 에 사정이 들어 있다 (Abstract: 없음, 미공지 등 / Paper: 상시 접수) */
  abstract: MaybeDeadline;
  paper: MaybeDeadline;
  period: { start: string; end: string; extra: string[] | null; est: boolean };
  place: { main: string; sub: string | null; tba: boolean };
  urls: string[];
};

export type Schedule = {
  asOf: string;
  xlsx: string;
  pdf: string;
  /** CCF 목록의 판 (예: 제7판(2026)) */
  ccfEdition: string;
  sha256: string;
  fields: { id: FieldId; label: string }[];
  rows: Row[];
};

export const schedule = data as Schedule;
