import CompareViewer from '@/components/spa-int/CompareViewer';
import s from '@/components/spa-int/spa-int.module.css';
import Fig from '@/components/spa-int/Fig';
import MathText from '@/components/spa-int/MathText';
import { SphereMetricsDiagram, SphereMetricsLegend, MethodPipeline } from '@/components/spa-int/Diagrams';
import { COMPARE_SCENES } from '../scenes';

/* 형상 수치 출처: project_page/_work/sphere_cd.json (CD), sphere_metrics_multi.json (Precision · Recall · F1), inside_overlap.json (안쪽 점 방향) — 이 페이지에서 계산 */
/* 정원과 도심: CD (mm), τ = 3 mm의 Precision · Recall · F1 (%) */
const GEOM_3MM = [
  ['정원', '불투명 구 (A)', '1.37', '97.8', '98.1', '97.9'],
  ['정원', '유리 구슬 (B)', '3.87', '69.3', '91.7', '79.0'],
  ['정원', '개선 후 메시', '1.00', '99.6', '100.0', '99.8'],
  ['도심', '불투명 구 (A)', '0.94', '99.2', '99.3', '99.3'],
  ['도심', '유리 구슬 (B)', '1.84', '82.9', '93.2', '87.8'],
  ['도심', '개선 후 메시', '1.68', '89.4', '90.3', '89.9'],
];

/* 네 배경: CD (mm), τ = 2·3·5 mm의 F1 (%) */
const GEOM_ALL = [
  ['정원', '불투명 구 (A)', '1.37', '76.5', '97.9', '99.9'],
  ['정원', '유리 구슬 (B)', '3.87', '64.8', '79.0', '83.6'],
  ['정원', '개선 후 메시', '1.00', '92.4', '99.8', '100.0'],
  ['실내', '불투명 구 (A)', '1.73', '82.6', '95.0', '95.7'],
  ['실내', '유리 구슬 (B)', '1.91', '61.8', '90.5', '96.5'],
  ['실내', '개선 후 메시', '1.32', '80.0', '98.4', '100.0'],
  ['도심', '불투명 구 (A)', '0.94', '97.8', '99.3', '100.0'],
  ['도심', '유리 구슬 (B)', '1.84', '82.7', '87.8', '92.1'],
  ['도심', '개선 후 메시', '1.68', '61.6', '89.9', '99.8'],
  ['체크무늬 방', '불투명 구 (A)', '5.00', '34.2', '50.0', '75.0'],
  ['체크무늬 방', '유리 구슬 (B)', '13.82', '9.9', '14.8', '24.6'],
  ['체크무늬 방', '개선 후 메시', '2.40', '47.3', '64.2', '92.8'],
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
            정원과 도심에서 유리 구슬의 겉면은 대체로 복원됐지만, 구 안쪽에도 면이 생겼습니다. 메시와 정답 구가 평균 몇 mm 떨어져 있는지 나타내는 CD(Chamfer distance)는 정원 유리 구슬 메시에서 3.87 mm입니다. 같은 자리에 불투명 구를 놓고 만든 메시의 CD는 1.37 mm, 유리 구슬의 개선 후 메시의 CD는 1.00 mm입니다.
          </p>
          <p>
            테이블과 토끼를 기준으로 메시의 위치, 방향, 크기를 정답 장면에 맞추는 과정을 정합이라고 부릅니다. 최종 메시 12개를 모두 정합한 뒤 구의 모양을 비교했습니다. 정합 뒤에도 남는 어긋남(정합 오차)은 정답 토끼 기준으로 1 mm 안팎이고, 넉넉하게 잡아도 4 mm 이하입니다. 메시 점에서 정답 구까지 잴 때는 구의 중심에서 7 cm 안이고 테이블 윗면보다 3 mm 넘게 높은 메시 점(구 둘레 메시 점)만 썼습니다. 정답 구 표면 점도 테이블 윗면보다 3 mm 넘게 높은 점만 썼습니다. 아래 그림에서 <MathText>τ</MathText>는 두 표면이 일치한다고 보는 허용 거리입니다.
          </p>
          <Fig caption={<><b>측정 기준.</b> 초록 띠는 정답 구 표면에서 <MathText>±τ</MathText> 이내의 영역입니다. 빨간 점은 정답 구 표면보다 <MathText>τ</MathText>를 넘게 안쪽에 있는 메시 점입니다.</>}>
            <div className={s.diagramWithLegend}>
              <SphereMetricsDiagram />
              <div>
                <SphereMetricsLegend />
                <ul className={s.formulas}>
                  <li><b>CD</b>는 구 둘레 메시 점에서 정답 구 표면까지의 평균 거리와, 정답 구 표면 점에서 가장 가까운 메시 점까지의 평균 거리를 다시 평균한 값입니다. 단위는 mm이고 작을수록 좋으며, <MathText>τ</MathText>는 쓰지 않습니다. <a href="#ref-dtu">DTU</a> 벤치마크의 평가 방식을 따랐습니다.</li>
                  <li><b>Precision</b>은 구 둘레 메시 점 가운데 정답 구 표면에서 <MathText>τ</MathText> 안에 있는 점(초록 점)의 비율입니다. 메시가 정답 표면 위에 놓였는지 봅니다.</li>
                  <li><b>Recall</b>은 정답 구 표면 점 가운데 <MathText>τ</MathText> 안에 메시 점이 있는 점의 비율입니다. 정답 표면을 메시가 빠짐없이 덮었는지 봅니다.</li>
                  <li><b>F1</b>은 Precision(<MathText>P</MathText>)과 Recall(<MathText>R</MathText>)의 조화 평균 <MathText>2PR / (P + R)</MathText>이며, 두 값 가운데 낮은 쪽에 가깝게 나옵니다. <a href="#ref-tnt">Tanks and Temples</a> 벤치마크의 평가 방식을 따랐고, 이 벤치마크는 같은 값을 F-score라고 부릅니다.</li>
                </ul>
              </div>
            </div>
          </Fig>

          <p>
            SuGaR 이후에 나온 <a href="#ref-2dgs">2DGS</a>(2D Gaussian Splatting)도 SuGaR와 형상을 비교할 때 DTU 데이터셋에서는 CD를, Tanks and Temples 데이터셋에서는 F1을 썼습니다. 실내와 체크무늬 방의 결과는 &lsquo;네 배경의 CD·F1과 정합 품질&rsquo; 펼침 상자에 실었습니다.
          </p>

          <div className="paper-table">
            <table>
              <caption>정원과 도심의 형상 지표. CD는 mm, Precision·Recall·F1은 <MathText>τ = 3 mm</MathText>에서 계산한 %입니다.</caption>
              <thead><tr><th>배경</th><th>메시</th><th>CD (mm) ↓</th><th>Precision (%) ↑</th><th>Recall (%) ↑</th><th>F1 (%) ↑</th></tr></thead>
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
            정원 유리 구슬 메시의 Recall은 91.7%, Precision은 69.3%입니다. Recall 91.7%는 정답 구 표면 대부분이 메시로 덮였다는 뜻입니다. Precision 69.3%는 구 둘레 메시 점의 30.7%가 정답 구 표면에서 3 mm 넘게 떨어져 있다는 뜻입니다.
          </p>
          <p>
            정답 구 표면보다 3 mm 넘게 안쪽에 있는 메시 점을 안쪽 점이라고 부르겠습니다. 정답 구 표면에서 3 mm 넘게 떨어진 메시 점 가운데 안쪽 점의 비율은 정원 유리 구슬 98%, 도심 유리 구슬 100%입니다. 안쪽 점이 정답 구 표면에서 들어간 깊이의 중앙값은 정원 15.8 mm, 도심 8.3 mm입니다. 안쪽 점의 절반 이상이 정합 오차(넉넉하게 4 mm)보다 깊은 곳에 있습니다. 그래서 안쪽 점은 정합이 어긋나서 생긴 점으로 보기 어렵습니다.
          </p>
          <p>
            정답 구 표면에서 3 mm 안에 있는 메시 점을 겉면 점이라고 부르겠습니다(그림의 초록 점). 유리 구슬의 안쪽 점마다, 구 중심에서 본 같은 방향(3° 이내)에 겉면 점이 있는지 확인했습니다. 같은 방향에 겉면 점이 있는 안쪽 점은 정원 84%, 도심 67%입니다. 구 안쪽에 생긴 면의 상당 부분은 겉면 바로 아래에 겹쳐 생긴 것으로 보입니다.
          </p>
          <details>
            <summary>네 배경의 CD·F1과 정합 품질</summary>
            <div className="paper-table">
              <table>
                <caption>네 배경의 CD (mm)와 허용 거리별 F1 (%)</caption>
                <thead><tr><th>배경</th><th>메시</th><th>CD (mm) ↓</th><th>F1 <MathText>τ = 2 mm</MathText></th><th>F1 <MathText>τ = 3 mm</MathText></th><th>F1 <MathText>τ = 5 mm</MathText></th></tr></thead>
                <tbody>
                  {GEOM_ALL.map((r) => (
                    <tr key={r[0] + r[1]} className={r[1] === '개선 후 메시' ? 'ours' : undefined}>
                      <td className="row-label">{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td><td>{r[3]}</td><td>{r[4]}</td><td>{r[5]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>정합에는 회전·이동·크기를 함께 맞추는 ICP를 썼습니다. 정합 품질은 정답 토끼의 표면 점 가운데 정합된 메시에서 3 mm 안에 든 점의 비율입니다. 체크무늬 방의 유리 구슬 메시는 정합 품질이 65%였고, 나머지 11개 메시는 88–95%였습니다.</p>
            <p>정합 오차는 두 가지로 가늠했습니다. 정답 토끼 표면 점에서 정합된 메시까지 거리의 중앙값은 체크무늬 방을 뺀 9개 메시에서 0.6–1.0 mm입니다. 불투명 구 메시에 구를 맞추면, 맞춘 구의 중심이 정답 구 중심에서 1.7–3.7 mm 떨어져 있습니다(체크무늬 방 제외). 맞춘 구의 중심 거리에는 복원 오차도 섞여 있습니다. 그래서 4 mm는 정합 오차를 넉넉하게 잡은 값입니다.</p>
            <p>정원의 CD는 유리 구슬 메시 3.87 mm, 불투명 구 메시 1.37 mm, 개선 후 메시 1.00 mm입니다. 정원의 세 메시는 정합 품질이 94.3–94.6%로 비슷합니다. 정원 유리 구슬 메시에서 메시 점 → 정답 구 표면의 평균 거리는 6.05 mm이고, 이 거리를 모두 더한 값의 86%가 안쪽 점에서 나옵니다. 그래서 유리 구슬 메시와 불투명 구·개선 후 메시 사이의 CD 차이(2.5 mm 이상)는 정합 오차만으로 설명되지 않습니다. 불투명 구 메시와 개선 후 메시의 CD 차이(0.37 mm)는 정합 오차보다 작아서 비교하지 않습니다.</p>
            <p>도심에서 유리 구슬과 개선 후 메시의 CD는 1.84 mm와 1.68 mm로, 차이가 0.2 mm보다 작습니다. 도심의 F1은 <MathText>τ</MathText> = 3 mm에서 유리 구슬 87.8%, 개선 후 메시 89.9%입니다. <MathText>τ</MathText> = 2 mm에서는 유리 구슬 82.7%, 개선 후 메시 61.6%로 순서가 뒤집힙니다. 그래서 도심의 개선 여부는 결론으로 삼지 않습니다.</p>
            <p>실내에서 불투명 구와 유리 구슬의 CD는 1.73 mm와 1.91 mm로, 차이가 0.2 mm보다 작습니다. 실내의 F1은 <MathText>τ</MathText> = 2, 3 mm에서는 불투명 구가, <MathText>τ</MathText> = 5 mm에서는 유리 구슬이 높습니다. 그래서 실내의 불투명 구·유리 구슬 순위는 결론으로 삼지 않습니다.</p>
            <p>실내에서 개선 후 메시의 F1은 <MathText>τ</MathText> = 2, 3, 5 mm 모두에서 유리 구슬보다 높습니다. 실내의 CD는 유리 구슬 1.91 mm, 개선 후 메시 1.32 mm로, 차이가 0.60 mm입니다. 실내 유리 구슬 메시와 개선 후 메시에서 정답 토끼 표면 점까지 거리의 중앙값은 0.77 mm와 0.84 mm입니다. 실내의 CD 차이 0.60 mm는 토끼 기준 정합 오차와 같은 크기여서, 정합 오차만으로도 생길 수 있습니다. 그래서 실내의 개선 여부는 결론으로 삼지 않습니다.</p>
            <p>DTU 평가 코드는 가장 가까운 점까지의 거리가 20 mm를 넘는 점을 평균에서 뺍니다. 이 실험의 CD는 구 안쪽으로 20 mm보다 깊이 들어간 메시 점도 평균에 넣었습니다. 이 실험이 재려는 것이 구 안쪽에 생긴 면이고, 반지름 50 mm인 구에서는 그 면이 20 mm보다 깊이 생길 수 있기 때문입니다. 20 mm를 넘는 거리를 빼면 정원 유리 구슬 메시의 CD는 3.87 mm에서 2.34 mm로 줄어듭니다.</p>
            <p>체크무늬 방의 불투명 구 메시는 정합 품질이 91%인데도 F1이 50%(<MathText>τ = 3 mm</MathText>)입니다. 그래서 체크무늬 방에서는 유리 때문에 생긴 오차를 불투명 구와 비교해 가려낼 수 없습니다. 유리 구슬 메시는 정합 품질이 65%여서, 정합 오차와 복원 오차를 나눌 수도 없습니다. 그래서 체크무늬 방은 주요 형상 비교에서 뺐습니다.</p>
          </details>

          <h3>정답 이미지와의 색 비교</h3>
          <p>
            팀 보고서는 체크무늬 방의 Blender 렌더 10장에서 유리 영역의 색을 비교했습니다. 평균 절대 오차(MAE)는 흰색 0.285, 반사만 계산했을 때 0.164, 굴절과 반사를 함께 계산했을 때 0.123이었습니다.
          </p>
          <p>반사만 계산했을 때보다 굴절을 함께 계산했을 때 MAE가 0.041 더 낮았습니다. visual hull에 맞춘 구를 이미지에 투영한 뒤, 정답 마스크와 겹치는 픽셀에서 오차를 계산했습니다. 평가 시점의 배경은 환경 3DGS 학습에 사용했습니다.</p>

          <h3>한계</h3>
          <ul>
            <li>장면별 실행은 한 번입니다. 정합 오차(정답 토끼 기준 1 mm 안팎, 넉넉하게 잡으면 4 mm 이하)가 허용 거리 <MathText>τ</MathText>, 그리고 1 mm 안팎의 CD 차이와 비슷합니다. 그래서 이 크기의 차이로는 결론을 내리지 않았습니다.</li>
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
