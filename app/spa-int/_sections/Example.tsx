import StageViewer from '@/components/spa-int/StageViewer';
import s from '@/components/spa-int/spa-int.module.css';

const STAGE_TABS = [
  { label: '점', note: '점: 최종 가우시안의 중심을 5개 중 1개꼴로 찍었다. SfM 점군이 아니다.' },
  { label: '가우시안', note: '가우시안: 메시 삼각형마다 6개씩 붙인 최종 가우시안을, 보는 방향과 무관한 기본색으로 칠했다.' },
  { label: '회색 메시', note: '회색 메시: 최종 메시 가운데 테이블 주변 삼각형 약 1만 6천 개(전체 352,520개)다.' },
  { label: '색 입힌 메시', note: '색 입힌 메시: 회색 메시와 같은 삼각형에 공식 코드가 내보낸 텍스처를 입혔다.' },
];

export default function Example() {
  return (
    <section className="paper-section" id="example">
      <div className="paper-container">
        <div className={s.prose}>
          <span className={s.eyebrow}>03 · Walkthrough</span>
          <h2>직접 따라가는 예제</h2>
          <p>
            우리 팀이 Blender로 만든 정원 장면(테이블 위에 불투명 구와 토끼)을 여러 시점에서 렌더링하고, 그 이미지로 SuGaR를 학습한 결과다.
            뷰어에는 테이블 주변만 담았다. 화면은 천천히 회전하면서 점 → 가우시안 → 회색 메시 → 색 입힌 메시 순서로 바뀐다. 네 단계는 SuGaR의 처리 순서가 아니라, 결합 정제까지 마친 같은 결과를 네 가지로 그린 것이다.
            단계 막대를 누르면 그 단계로 넘어가고, 드래그하면 직접 돌릴 수 있다.
          </p>
        </div>
        <StageViewer base="/assets/spa-int/stage/garden_A" tabs={STAGE_TABS} />
      </div>
    </section>
  );
}
