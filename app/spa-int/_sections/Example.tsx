import StageViewer from '@/components/spa-int/StageViewer';
import s from '@/components/spa-int/spa-int.module.css';

const STAGE_TABS = ['점', '가우시안', '회색 메시', '색 입힌 메시'];

export default function Example() {
  return (
    <section className="paper-section" id="example">
      <div className="paper-container">
        <div className={s.prose}>
          <span className={s.eyebrow}>03 · Walkthrough</span>
          <h2>직접 따라가는 예제</h2>
          <p>
            가상의 정원에서 공과 토끼를 복원했습니다. 같은 장면을 점과 색이 있는 타원체(가우시안)로 먼저 보고, 이어서 표면만 드러낸 회색 메시와 색을 입힌 메시를 비교해 보세요. 아래 버튼으로 원하는 모습을 고르고, 화면을 드래그해 다른 각도에서 볼 수 있습니다.
          </p>
        </div>
        <StageViewer base="/assets/spa-int/stage/garden_A" tabs={STAGE_TABS} />
      </div>
    </section>
  );
}
