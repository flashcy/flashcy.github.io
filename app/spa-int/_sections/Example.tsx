import StageViewer from '@/components/spa-int/StageViewer';
import s from '@/components/spa-int/spa-int.module.css';

const STAGE_TABS = [
  { label: '점', note: '최종 가우시안의 중심을 5개 중 1개꼴로 보여 줍니다.' },
  { label: '가우시안', note: '삼각형마다 가우시안 6개를 붙이고, 보는 방향에 관계없이 같은 색으로 표시합니다.' },
  { label: '회색 메시', note: '테이블 주변의 삼각형 약 1만 6천 개를 회색으로 표시합니다.' },
  { label: '색 입힌 메시', note: '같은 메시 위에 SuGaR가 내보낸 텍스처를 입혔습니다.' },
];

export default function Example() {
  return (
    <section className="paper-section" id="example">
      <div className="paper-container">
        <div className={s.prose}>
          <span className={s.eyebrow}>03 · Walkthrough</span>
          <h2>직접 따라가는 예제</h2>
          <p>
            Blender로 만든 정원 장면에서 불투명 구와 토끼를 복원했습니다. 결합 정제를 마친 같은 장면을 점, 가우시안, 회색 메시, 텍스처 메시로 볼 수 있습니다.
            화면 아래에서 표현 방식을 고르거나 드래그해서 장면을 돌려 보세요.
          </p>
        </div>
        <StageViewer base="/assets/spa-int/stage/garden_A" tabs={STAGE_TABS} />
      </div>
    </section>
  );
}
