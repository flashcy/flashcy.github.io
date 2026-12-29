import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import ScheduleBoard from '@/components/bk-conf/ScheduleBoard';
import { schedule } from '@/lib/bk-conf/schedule';
import { siteIcons } from '@/lib/site-icons';

export const metadata: Metadata = {
  title: 'BK 인정 학회 제출 일정',
  description:
    'BK21 인정 컴퓨터 분야 국제학술대회의 논문 제출 마감, 학회 기간, 장소, 인정 IF를 정렬하고 검색합니다.',
  icons: siteIcons,
};

/* 사이트의 다른 내용과 이어지지 않는 단독 페이지로 둔다.
   공용 레이아웃(app/layout.tsx)은 건드리지 않고, 이 페이지에서만 상단 내비게이션을 숨긴다. */
const STANDALONE_CSS = 'body > nav.nav { display: none !important; }';

const ASSETS = '/assets/bk-conf';

/* 엑셀만 바꾸고 build.py 를 돌리지 않으면 페이지에 옛 일정이 남는다. 그 상태로 배포되지 않게 막는다. */
function assertFresh() {
  const file = path.join(process.cwd(), 'public', ASSETS, schedule.xlsx);
  const hash = createHash('sha256').update(readFileSync(file)).digest('hex');
  if (hash !== schedule.sha256) {
    throw new Error(`${schedule.xlsx} 이 바뀌었습니다. python scripts/bk-conf/build.py 를 다시 실행하세요.`);
  }
}

export default function Page() {
  assertFresh();
  const url = (name: string) => encodeURI(`${ASSETS}/${name}`);
  return (
    <>
      <style>{STANDALONE_CSS}</style>
      <ScheduleBoard
        asOf={schedule.asOf}
        ccfEdition={schedule.ccfEdition}
        fields={schedule.fields}
        rows={schedule.rows}
        files={[
          { label: '엑셀', href: url(schedule.xlsx), download: true },
          { label: '포스터 PDF', href: url(schedule.pdf) },
          { label: 'BK 인정 목록', href: url('original/별첨1_Computer Science 분야 우수 국제학술대회 목록_4단계 BK21.pdf') },
        ]}
      />
    </>
  );
}
