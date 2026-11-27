import StageViewer from '@/components/spa-int/StageViewer';
import s from '@/components/spa-int/spa-int.module.css';

const STAGE_TABS = [
  { label: '점', note: '점: 최종 가우시안의 중심을 5개 중 1개꼴로 찍었습니다. 메시 위에 놓이며, SfM 점군이 아닙니다.' },
  { label: '가우시안', note: '가우시안: 메시 삼각형마다 6개씩 붙인 최종 가우시안입니다. 보는 방향과 무관한 기본색만 칠했습니다.' },
  { label: '회색 메시', note: '회색 메시: 최종 메시 가운데 테이블 주변 삼각형 약 1만 6천 개(전체 352,520개)를 보여 줍니다.' },
  { label: '색 입힌 메시', note: '색 입힌 메시: 같은 메시에 공식 코드가 내보낸 텍스처(삼각형마다 작은 칸에 색을 담은 이미지)를 입혔습니다.' },
];

export default function Example() {
  return (
    <section className="paper-section" id="example">
      <div className="paper-container">
        <div className={s.prose}>
          <span className={s.eyebrow}>03 · Walkthrough</span>
          <h2>직접 따라가는 예제</h2>
          <p>
            우리 팀이 Blender로 만든 정원 장면(테이블 위에 불투명한 구와 토끼)을 여러 시점에서 렌더링하고, 그 영상으로 SuGaR를 학습한 결과입니다.
            뷰어에는 테이블 주변만 담았습니다. 화면은 천천히 회전하면서 점 → 가우시안 → 회색 메시 → 색 입힌 메시 순서로 바뀝니다.
            탭을 누르면 고른 화면으로 넘어가고, 드래그하면 직접 돌릴 수 있습니다.
          </p>
        </div>
        <StageViewer base="/assets/spa-int/stage/garden_A" tabs={STAGE_TABS} />
        <div className={s.prose}>
          <div className={`${s.box} ${s.caution}`}>
            <p className={s.boxTitle}>이 뷰어를 읽을 때 주의할 점</p>
            <ul>
              <li>이 뷰어의 메시는 조건 A(불투명 구) 실행의 결과입니다. 결과 파일 이름으로 확인되는 설정은 <code>low_poly</code>와 등위면 값 λ = 0.3뿐이고, 정규화 방식과 정제 반복 수는 남은 기록이 없습니다. 팀 보고서는 팀의 SuGaR 기본 실행 설정을 <code>dn_consistency</code>, <code>low_poly</code>, <code>short</code>로 적습니다. <code>dn_consistency</code>는 공식 저장소가 2024년 9월에 추가하고 README가 권장하는 설정입니다. 우리가 확인한 공식 코드에서 <code>dn_consistency</code>는 <code>density</code> 방식 정규화(밀도 d를 목표 밀도에 맞춘다)에, 렌더링한 깊이 지도에서 구한 법선과 가우시안이 렌더링한 법선을 맞추는 손실을 더한 것입니다. <code>density</code> 방식 정규화는 원문 Eq. 8의 정규화 항 R과 계산이 다릅니다(&ldquo;핵심 방법&rdquo;의 &ldquo;자세히: 원문의 세부와 공식 코드&rdquo; 참고). 원문(arXiv v3)에는 법선을 맞추는 손실도 없습니다. 그래서 팀 보고서의 기본 설정대로라면, 이 결과는 &ldquo;핵심 방법&rdquo;의 정규화 항 R로 학습한 것이 아닙니다.</li>
              <li>네 탭은 모두 결합 정제를 마친 결과입니다. 우리 실행은 정규화 단계의 가우시안을 내보내 두지 않았습니다. 그래서 정규화가 가우시안을 표면으로 모으는 모습은 이 뷰어로 볼 수 없습니다.</li>
              <li>납작함: 정제된 가우시안이 납작한 것은 법선 방향 크기를 아주 작은 값(장면 좌표 단위로 약 1.3 × 10⁻⁶)으로 고정하기 때문입니다. 정규화의 결과가 아닙니다.</li>
              <li>불투명도: 원문은 정제 단계에 불투명도를 0이나 1로 모는 항을 적지 않았습니다. 우리 파일의 불투명도는 중앙값 0.30이고, 0.1 미만이 약 29%입니다. 그래서 정제 뒤의 가우시안에서는 불투명함 가정(불투명도가 0 또는 1)이 성립하지 않습니다. 이 0.30은 등위면 값 λ = 0.3과 관계없습니다. 점 탭은 불투명도와 상관없이 중심을 같은 크기로 찍습니다.</li>
              <li>텍스처: 공식 코드는 결합 정제를 마친 가우시안을 학습 카메라마다 구면 조화 0차 성분(보는 방향과 무관한 색)만으로 렌더링합니다. 같은 시점에서 메시를 래스터화해 픽셀마다 닿는 텍스처 칸을 찾고, 여러 시점의 색을 평균해 굽습니다. 텍스처 칸은 삼각형 두 개마다 작은 정사각형 하나입니다. 어느 시점에서도 보이지 않은 칸에는 그 칸의 삼각형에 가까운 가우시안의 0차 색이 남습니다. 원문 Table 3·Fig. 10의 UV 텍스처는 학습 사진으로 따로 최적화한 것이라 다른 산출물입니다.</li>
              <li>설정: <code>low_poly</code>(꼭짓점 목표 20만 개, 우리 메시는 192,135개, 삼각형당 가우시안 6개)와 등위면 값 λ = 0.3은 파일 이름(<code>decim200000</code>, <code>gaussperface6</code>, <code>level03</code>)으로 확인됩니다. 팀 보고서의 기본 설정 <code>short</code>는 결합 정제 2,000회입니다. 정제 반복 수만 원문 R-SuGaR-2K와 같습니다. 원문은 20만 개 설정에서 삼각형당 가우시안 수를 적지 않습니다.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
