import CompareViewer from '@/components/spa-int/CompareViewer';
import s from '@/components/spa-int/spa-int.module.css';
import Fig from '@/components/spa-int/Fig';
import MathText from '@/components/spa-int/MathText';
import { SphereMetricsDiagram, SphereMetricsLegend, MethodPipeline } from '@/components/spa-int/Diagrams';
import { COMPARE_SCENES } from '../scenes';

/* 형상 수치 출처: project_page/_work/sphere_metrics_multi.json, inside_overlap.json (이 페이지에서 계산) */
const GEOM_3MM = [
  ['정원', '불투명 구 (A)', '98.1', '97.8', '2.1', '97.9'],
  ['정원', '유리 구슬 (B)', '91.7', '69.3', '29.9', '79.0'],
  ['정원', '개선 후 메시', '100.0', '99.6', '0.4', '99.8'],
  ['도심', '불투명 구 (A)', '99.3', '99.2', '0.8', '99.3'],
  ['도심', '유리 구슬 (B)', '93.2', '82.9', '17.1', '87.8'],
  ['도심', '개선 후 메시', '90.3', '89.4', '8.0', '89.9'],
];

const FSCORE = [
  ['정원', '불투명 구 (A)', '76.5', '97.9', '99.9'],
  ['정원', '유리 구슬 (B)', '64.8', '79.0', '83.6'],
  ['정원', '개선 후 메시', '92.4', '99.8', '100.0'],
  ['실내', '불투명 구 (A)', '82.6', '95.0', '95.7'],
  ['실내', '유리 구슬 (B)', '61.8', '90.5', '96.5'],
  ['실내', '개선 후 메시', '80.0', '98.4', '100.0'],
  ['도심', '불투명 구 (A)', '97.8', '99.3', '100.0'],
  ['도심', '유리 구슬 (B)', '82.7', '87.8', '92.1'],
  ['도심', '개선 후 메시', '61.6', '89.9', '99.8'],
  ['체크무늬 방', '불투명 구 (A)', '34.2', '50.0', '75.0'],
  ['체크무늬 방', '유리 구슬 (B)', '9.9', '14.8', '24.6'],
  ['체크무늬 방', '개선 후 메시', '47.3', '64.2', '92.8'],
];

const FIGS = [
  { src: '/assets/spa-int/figures/garden_A_surface.jpg', cap: '불투명 구 (조건 A)' },
  { src: '/assets/spa-int/figures/garden_B_surface.jpg', cap: '유리 구슬 (조건 B, 개선 전)' },
  { src: '/assets/spa-int/figures/garden_mod_surface.jpg', cap: '개선 후' },
];

export default function Experiment() {
  return (
    <section className="paper-section" id="review">
      <div className="paper-container">
        <div className={s.prose}>
          <span className={s.eyebrow}>06 · Our Experiment &amp; Limitations</span>
          <h2>검토와 한계</h2>

          <h3>실험 구성</h3>
          <p>같은 자리에 불투명 구와 유리 구슬을 번갈아 놓고, 각 입력에서 얻은 메시를 정답 구와 비교했습니다. 실제 와인잔에서도 개선 전후의 모습을 확인했습니다.</p>
          <ul>
            <li><strong>합성 장면.</strong> 정원·실내·도심·체크무늬 방에 지름 10 cm인 구와 <a href="#ref-assets">Stanford Bunny</a>를 배치했습니다. 각 장면에서 구의 위치와 형상을 고정하고 재질을 바꿨습니다. 조건 A는 불투명 구, 조건 B는 굴절률 1.5인 유리 구슬입니다.</li>
            <li><strong>실제 장면.</strong> <a href="#ref-nerfbk">NeRFBK</a> 와인잔 사진 100장을 사용했습니다.</li>
          </ul>

          <h3>개선 방법</h3>
          <p>
            유리 뒤의 배경은 보는 각도에 따라 다르게 보입니다. 공의 모양을 찾을 때는 사진에서 유리 부분을 흰색으로 덮습니다. 그러면 배경 무늬가 사라지고, 여러 각도에서 보이는 공의 윤곽으로 겉면을 찾을 수 있습니다. 흰색으로 덮을 영역(마스크)은 합성 장면에서는 Blender로 얻고, 실제 와인잔에서는 SAM 3으로 추정했습니다.
          </p>
          <Fig caption={<><b>개선 과정.</b> 진한 칸에서 메시의 형상이 바뀝니다. 나머지 단계는 유리의 굴절·반사 색을 계산해 결과에 입히는 과정입니다.</>}>
            <MethodPipeline />
          </Fig>
          <details>
            <summary>굴절과 반사 색 계산</summary>
            <ol>
              <li>각 실루엣을 카메라에서 3D 공간으로 역투영한 뒤 교집합을 취해, 물체의 바깥 형태인 visual hull을 구합니다. 카메라와 마스크가 어긋난 시점은 제외합니다.</li>
              <li>유리 영역을 학습 손실에서 제외하고 배경의 3DGS를 학습합니다. 물체 중심에서 여섯 방향으로 배경을 렌더링해 큐브맵을 만듭니다.</li>
              <li>스넬의 법칙으로 유리에 들어가고 나오는 광선 방향을 구하고, Fresnel 근사로 반사 성분의 비율을 계산합니다. 굴절률은 1.45입니다. 합성 장면은 visual hull에 맞춘 구를, 와인잔은 다듬은 visual hull을 사용했습니다.</li>
              <li>물체 주변 가우시안의 색과 불투명도를 다시 학습하고, 한 기준 시점에서 계산한 색을 메시 텍스처로 저장합니다.</li>
            </ol>
          </details>
          <details>
            <summary>학습 설정과 입력 시점</summary>
            <p>팀 보고서의 기본 설정은 <code>dn_consistency</code>, <code>low_poly</code>, <code>short</code>입니다. 결과 파일에서 <code>low_poly</code> 설정을 확인했습니다. 정규화 방식과 정제 횟수는 보고서에 적힌 기본 설정입니다.</p>
            <p>합성 장면은 800×800 해상도로 192개 시점을 렌더링했습니다. 결과 폴더 이름으로 보아 조건 A와 B에는 96개 시점을 사용했습니다. 카메라 자세는 합성 장면과 와인잔 모두 COLMAP으로 추정했습니다.</p>
          </details>

          <h3>개선 전·후 비교</h3>
          <p>
            위 영상은 사진에서 보이는 장면입니다. 아래 3D 화면의 왼쪽은 원래 사진으로 만든 모델, 오른쪽은 유리 영역을 흰색으로 덮어 다시 만든 모델입니다. 개선 후 모델에 입힌 색은 한 각도에서 본 모습을 기준으로 계산했습니다.
          </p>
          <p>장면을 골라 드래그하면 두 모델이 함께 돌아갑니다. <strong>회색</strong>으로 바꿔 표면의 굴곡이나 구멍을 비교해 보세요.</p>
        </div>

        <CompareViewer scenes={COMPARE_SCENES} />

        <div className={s.prose}>
          <h3>정답 구와의 형상 비교</h3>
          <p>
            정원과 도심에서 유리 구슬의 겉면은 대체로 복원됐지만, 구 안쪽에도 면이 생겼습니다. 허용 거리 3 mm에서 안쪽 면 비율은 정원 29.9%, 도심 17.1%입니다. 개선 후에는 각각 0.4%, 8.0%로 줄었습니다.
          </p>
          <p>
            테이블과 토끼를 기준으로 최종 메시 12개의 위치, 방향, 크기를 맞춘 뒤 공의 모양을 비교했습니다. 공의 중심에서 7 cm 안에 있는 메시 점을 사용하고, 테이블과 토끼 주변은 제외했습니다. 아래 그림에서 <MathText>τ</MathText>는 두 표면이 일치한다고 보는 허용 거리입니다.
          </p>
          <Fig caption={<><b>측정 기준.</b> 초록 띠는 정답 구 표면에서 <MathText>±τ</MathText> 이내의 영역입니다. 빨간 점은 이 띠보다 깊은 곳에 있는 메시 점입니다.</>}>
            <div className={s.diagramWithLegend}>
              <SphereMetricsDiagram />
              <div>
                <SphereMetricsLegend />
                <ul className={s.formulas}>
                  <li><b>정확도</b>는 구 둘레 메시 점 중 초록 띠에 들어오는 비율입니다.</li>
                  <li><b>안쪽 면 비율</b>은 구 둘레 메시 점 중 빨간 점의 비율입니다.</li>
                  <li><b>완전도</b>는 정답 구 표면에서 <MathText>τ</MathText> 이내에 메시 점이 있는 비율입니다.</li>
                  <li><b>F-score</b>는 정확도와 완전도의 조화 평균입니다.</li>
                </ul>
              </div>
            </div>
          </Fig>

          <div className="paper-table">
            <table>
              <caption>정원과 도심의 형상 지표 (%) · <MathText>τ = 3 mm</MathText></caption>
              <thead><tr><th>배경</th><th>메시</th><th>완전도 ↑</th><th>정확도 ↑</th><th>안쪽 면 비율 ↓</th><th>F-score ↑</th></tr></thead>
              <tbody>
                {GEOM_3MM.map((r) => (
                  <tr key={r[0] + r[1]} className={r[1] === '개선 후 메시' ? 'ours' : undefined}>
                    <td className="row-label">{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td><td>{r[3]}</td><td>{r[4]}</td><td>{r[5]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p>
            허용 거리 3 mm에서 유리 구슬의 안쪽 점 가운데 같은 방향(3° 이내)에 겉면 점도 있는 비율은 정원 84%, 도심 67%입니다. 안쪽 면의 상당 부분이 겉면 아래에 겹쳐 있다는 근거입니다.
          </p>
          <details>
            <summary>네 배경의 F-score와 정합 품질</summary>
            <div className="paper-table">
              <table>
                <caption>허용 거리별 F-score (%)</caption>
                <thead><tr><th>배경</th><th>메시</th><th><MathText>τ = 2 mm</MathText></th><th><MathText>τ = 3 mm</MathText></th><th><MathText>τ = 5 mm</MathText></th></tr></thead>
                <tbody>
                  {FSCORE.map((r) => (
                    <tr key={r[0] + r[1]} className={r[1] === '개선 후 메시' ? 'ours' : undefined}>
                      <td className="row-label">{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td><td>{r[3]}</td><td>{r[4]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>정원과 실내에서는 세 허용 거리 모두에서 개선 후 F-score가 유리 구슬보다 높습니다. 도심은 3 mm에서 87.8% → 89.9%로 오르지만, 2 mm에서는 82.7% → 61.6%로 떨어집니다. 실내의 불투명 구·유리 구슬 순위도 허용 거리에 따라 바뀝니다.</p>
            <p>회전·이동·크기를 맞추는 ICP를 사용했습니다. 정합 후 정답 토끼의 표면 점 중 메시에서 3 mm 이내에 들어온 비율은 88–95%였으며, 체크무늬 방의 유리 구슬에서는 65%였습니다. 이 장면은 정합과 복원의 오차를 구분하기 어려워 주요 형상 비교에서 제외했습니다.</p>
          </details>

          <h3>정답 이미지와의 색 비교</h3>
          <p>
            팀 보고서는 체크무늬 방의 Blender 렌더 10장에서 유리 영역의 색을 비교했습니다. 평균 절대 오차(MAE)는 흰색 0.285, 반사만 계산했을 때 0.164, 굴절과 반사를 함께 계산했을 때 0.123이었습니다.
          </p>
          <p>반사만 계산했을 때보다 굴절을 함께 계산했을 때 MAE가 0.041 더 낮았습니다. visual hull에 맞춘 구를 이미지에 투영한 뒤, 정답 마스크와 겹치는 픽셀에서 오차를 계산했습니다. 평가 시점의 배경은 환경 3DGS 학습에 사용했습니다.</p>

          <h3>한계</h3>
          <ul>
            <li>장면별 실행은 한 번입니다. 정합 오차가 1–4 mm로 허용 거리와 비슷해, 작은 차이는 허용 거리에 따라 바뀔 수 있습니다.</li>
            <li>개선 전후의 COLMAP 좌표계 크기가 달라, 실행 사이에 카메라 재구성도 달랐을 가능성이 있습니다.</li>
            <li>합성 장면의 형상 학습에는 정답 마스크를 사용했습니다. 와인잔은 예측 마스크에 의존하며, 윤곽으로 얻은 형상에는 잔의 빈 공간과 유리 두께가 드러나지 않습니다.</li>
            <li>개선 후 메시의 유리 부분은 굴절률 같은 재질 정보 없이, 한 기준 시점에서 계산한 굴절·반사 색만 텍스처로 가집니다. 그래서 시점이 바뀌어도 유리 부분의 색은 그대로입니다. 개선 방법에서 시점에 따라 달라지는 굴절과 반사를 보이려면, 시점이 바뀔 때마다 큐브맵(배경 3DGS를 물체 중심에서 여섯 방향으로 렌더링한 이미지)에서 굴절·반사 색을 다시 계산해야 합니다.</li>
          </ul>

          <div className={`${s.box} ${s.answer}`} id="answer" tabIndex={-1}>
            <h3 className={s.boxTitle}>생각해 볼 문제의 답</h3>
            <p><strong>정원과 도심의 유리 구슬은 겉면이 대체로 복원됐고, 그 아래에도 면이 생겼습니다.</strong> 정원의 개선 전 메시에서는 겉면 일부가 안으로 파인 모습도 보입니다.</p>
            <Fig caption={<><b>정원 장면의 메시.</b> 왼쪽부터 불투명 구, 유리 구슬의 개선 전 메시, 개선 후 메시입니다.</>}>
              <div className={s.trio}>
                {FIGS.map((figure) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={figure.src} src={figure.src} alt={figure.cap} width={900} height={900} loading="lazy" />
                ))}
              </div>
            </Fig>
            <ul>
              <li><strong>빛의 출처.</strong> 유리 구슬 픽셀에는 굴절된 뒤쪽 배경과 표면에서 반사된 주변의 빛이 함께 담깁니다.</li>
              <li><strong>가우시안의 색.</strong> 3DGS는 가우시안의 시점별 색이나 배치를 조정해 굴절된 무늬를 흉내 낼 수 있습니다. 개선 전 텍스처에서는 배경 무늬가 구 표면에 칠해진 것처럼 보입니다.</li>
              <li><strong>깊이맵.</strong> 렌더링한 깊이가 구 안쪽을 가리키면 표면 탐색도 그 주변에서 시작할 수 있습니다. 측정에서는 안쪽 면을 확인했고, 그 면이 생긴 단계는 구분하기 어렵습니다.</li>
            </ul>
            <p>실제 와인잔의 개선 전 메시에서는 몸통의 일부가 조각나거나 뚫려 있습니다. 와인잔은 뷰어에서 형상을 비교했습니다.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
