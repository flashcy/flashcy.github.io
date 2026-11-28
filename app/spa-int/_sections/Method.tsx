import s from '@/components/spa-int/spa-int.module.css';
import Fig from '@/components/spa-int/Fig';
import MathText from '@/components/spa-int/MathText';
import { DensityProfile, PreliminariesDiagrams } from '@/components/spa-int/Diagrams';
import { IcoSurfaceAlign, IcoMesh, IcoRefine } from '@/components/spa-int/Icons';

const STEPS = [
  { id: 'surface-alignment', title: '표면 정렬 정규화', Icon: IcoSurfaceAlign },
  { id: 'mesh-extraction', title: '메시 추출', Icon: IcoMesh },
  { id: 'joint-refinement', title: '결합 정제', Icon: IcoRefine },
];

export default function Method() {
  return (
    <section className="paper-section" id="method">
      <div className="paper-container">
        <div className={s.prose}>
          <span className={s.eyebrow}>02 · Method</span>
          <h2>핵심 방법</h2>
          <p>가우시안을 표면에 정렬한 뒤 메시를 추출합니다. 렌더링을 더 다듬고 싶다면 결합 정제를 적용할 수 있습니다.</p>
          <nav className={s.methodSteps} aria-label="핵심 방법 단계">
            <ol>
              {STEPS.map(({ id, title, Icon }, index) => (
                <li key={id}>
                  {index > 0 && <span className={s.methodArrow} aria-hidden="true">›</span>}
                  <a href={'#' + id}>
                    <Icon />
                    <span>{title}</span>
                    {id === 'joint-refinement' && <small>선택</small>}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <details className={s.prelim}>
            <summary lang="en">Preliminaries</summary>
            <PreliminariesDiagrams />
          </details>

          <h3 className={s.methodTarget} id="surface-alignment" tabIndex={-1}>표면 정렬 정규화</h3>
          <p>
            납작하고 불투명한 가우시안 하나가 주변 밀도를 지배한다면, 밀도는 그 가우시안의 중심 평면에서 법선 방향으로 멀어질수록 빠르게 떨어집니다. SuGaR는 이 관계를 거꾸로 풀어, 현재 밀도 <MathText>d(p)</MathText>에서 표면까지의 부호 있는 거리 <MathText>f(p)</MathText>를 근사합니다. <MathText>s<sub>g*</sub></MathText>는 가장 가까운 가우시안의 가장 짧은 축 방향 표준편차입니다.
          </p>
          <div className={s.eq}>
            <MathText>f(p) = ±s<sub>g*</sub> √(−2 ln d(p))</MathText>
            <small>Eq. 7</small>
          </div>
          <p>
            비교할 거리 <MathText>f̂(p)</MathText>는 같은 가우시안 장면을 학습 카메라에서 렌더링한 깊이맵으로 구합니다. 점 <MathText>p</MathText>를 화면에 투영해 해당 픽셀의 깊이와 비교합니다. 이 추정값은 시선을 따라 재므로, 비스듬히 본 표면에서는 법선 방향 거리와 차이가 날 수 있습니다.
          </p>
          <Fig
            narrow
            src="/assets/spa-int/paper/fig5.jpg"
            width={561}
            height={438}
            alt="카메라에서 출발한 광선 위의 점과 깊이맵 사이 거리를 나타낸 도식"
            caption={<><b>Fig. 5.</b> 하늘색 점에서 깊이맵(보라색)까지 시선을 따라 잰 거리입니다. 빨간 선이 깊이 기반 추정값 <MathText>f̂(p)</MathText>를 나타냅니다.</>}
          />
          <div className={s.eq}>
            <MathText>ℛ = (1 / |P|) · ∑<sub>p ∈ P</sub> |f̂(p) − f(p)|</MathText>
            <small>Eq. 8</small>
          </div>
          <p>가우시안 분포에서 뽑은 점 집합 <MathText>P</MathText>에서 두 거리의 차이를 평균합니다. 현재 밀도에는 가우시안의 불투명도와 이웃의 겹침이 함께 반영되므로, 이 손실을 줄이는 과정에서 가우시안이 표면을 따라 납작해지고 겹침이 줄어들도록 유도할 수 있습니다.</p>
          <details>
            <summary>밀도와 거리 계산</summary>
            <p>점 <MathText>p</MathText>의 밀도 <MathText>d(p)</MathText>는 각 가우시안의 값을 불투명도로 가중해 더한 값입니다. <MathText>μ<sub>g</sub></MathText>, <MathText>Σ<sub>g</sub></MathText>, <MathText>α<sub>g</sub></MathText>는 각각 중심, 공분산, 불투명도입니다.</p>
            <div className={s.eq}>
              <MathText>d(p) = ∑<sub>g</sub> α<sub>g</sub> exp(−½ (p − μ<sub>g</sub>)<sup>T</sup> Σ<sub>g</sub><sup>−1</sup> (p − μ<sub>g</sub>))</MathText>
              <small>Eq. 1</small>
            </div>
            <p>
              가장 가까운 가우시안 <MathText>g<sup>*</sup></MathText>는 공분산을 반영한 마할라노비스 거리로 고릅니다. 이 가우시안이 충분히 납작하고 불투명해 밀도를 지배하면, 중심 <MathText>μ<sub>g*</sub></MathText>에서 법선 <MathText>n<sub>g*</sub></MathText> 방향으로 떨어진 거리로 이상적인 밀도 <MathText>d̄</MathText>를 근사할 수 있습니다.
            </p>
            <div className={s.eq}>
              <MathText>d̄(p) = exp(−⟨p − μ<sub>g*</sub>, n<sub>g*</sub>⟩<sup>2</sup> / (2s<sub>g*</sub><sup>2</sup>))</MathText>
              <small>Eq. 5</small>
            </div>
            <p>
              이상적인 밀도 <MathText>d̄</MathText>를 거리로 풀면 중심 평면까지의 거리가 나옵니다. 이 자리에 실제 밀도 <MathText>d</MathText>를 넣은 결과가 위의 <MathText>f(p)</MathText>입니다.
            </p>
            <p>
              예를 들어 표준편차가 0.01인 가우시안의 중심에서 법선 방향으로 0.015 떨어진 점을 보면, 불투명도가 1일 때 거리는 0.0150이고 0.5일 때는 0.0191입니다. 같은 점도 불투명도가 낮으면 밀도로 계산한 거리가 커질 수 있습니다.
            </p>
          </details>
          <details>
            <summary>학습 일정과 구현</summary>
            <ul>
              <li>기본 3DGS를 7,000회 학습하고, 불투명도를 0 또는 1 쪽으로 유도하는 손실을 2,000회 적용합니다. 불투명도 0.5 미만인 가우시안을 제거한 뒤 표면 정렬 정규화를 6,000회 적용합니다.</li>
              <li>학습 중 밀도는 표본을 뽑은 가우시안의 가까운 이웃 16개로 계산합니다. 논문은 거리 함수의 기울기 방향을 가우시안의 법선에 맞추는 항도 사용합니다.</li>
              <li>공식 코드의 <code>dn_consistency</code> 설정은 밀도 비교와 깊이·법선 일관성 손실을 사용합니다. 이 설정에서 밀도 비교의 목표는 가우시안의 법선 방향 거리로 계산합니다.</li>
            </ul>
          </details>

          <h3 className={s.methodTarget} id="mesh-extraction" tabIndex={-1}>메시 추출</h3>
          <p>
            찾으려는 표면은 밀도가 <MathText>d(p) = λ</MathText>인 등위면입니다. 렌더링 깊이에는 오차가 있으므로, 깊이맵은 탐색의 출발점으로 쓰고 표면 위치는 시선 위의 밀도로 정합니다.
          </p>
          <Fig
            src="/assets/spa-int/paper/fig6.jpg"
            width={1000}
            height={455}
            alt="왼쪽은 깊이 주변의 등위면 탐색, 가운데는 깊이점으로 만든 메시, 오른쪽은 등위면 점으로 만든 메시"
            caption={<><b>Fig. 6.</b> 왼쪽의 초록 눈금은 시선 위 탐색 범위입니다. 깊이점을 그대로 사용한 가운데보다, 등위면의 점을 사용한 오른쪽에서 표면의 굴곡과 작은 구조가 더 선명합니다.</>}
          />
          <ol>
            <li><strong>깊이 주변 샘플링.</strong> 픽셀의 깊이를 3D 점 <MathText>p</MathText>로 되돌리고, 시선 방향 <MathText>v</MathText>를 따라 <MathText>p + tv</MathText>의 밀도를 구합니다. 탐색 범위는 <MathText>t ∈ [−3σ, 3σ]</MathText>이며, <MathText>σ</MathText>는 시선 방향으로 잰 가우시안의 표준편차입니다.</li>
            <li><strong>등위면 교점 찾기.</strong> 밀도가 <MathText>λ</MathText>를 사이에 두고 바뀌는 구간을 선형 보간합니다. 카메라에 가장 가까운 교점을 고르고, 정규화한 밀도 기울기 <MathText>∇d / ‖∇d‖</MathText>를 법선으로 사용합니다.</li>
            <li><strong>메시 만들기.</strong> 여러 시점에서 모은 점과 법선으로 Poisson 재구성을 적용합니다. 방향이 있는 점들에서 연속적인 표면을 복원한 뒤, 꼭짓점 수를 줄여 삼각형 메시를 단순화합니다.</li>
          </ol>
          <details>
            <summary>구현 세부 · 등위면 값 <MathText>λ = 0.3</MathText></summary>
            <p>
              기본값 0.3은 등위면을 고르는 밀도 기준입니다. 그림의 단면처럼 같은 기준에서도 가우시안의 두께와 불투명도에 따라 교점 위치가 달라집니다.
            </p>
            <Fig narrow caption="카메라 쪽 교점을 사용합니다. 가우시안이 얇아질수록 교점은 중심 평면에 가까워집니다.">
              <DensityProfile />
            </Fig>
            <p>Poisson 재구성은 깊이 10에서 전경과 배경에 각각 적용합니다. 논문은 꼭짓점을 약 100만 또는 20만 개로 단순화한 결과를 제시합니다.</p>
          </details>

          <h3 className={s.methodTarget} id="joint-refinement" tabIndex={-1}>결합 정제</h3>
          <div className={s.refinementLayout}>
            <div>
              <p>
                가우시안 중심을 삼각형의 세 꼭짓점에 대한 고정된 무게중심 좌표로 표현합니다. 중심은 꼭짓점의 가중 평균이므로, 메시를 학습하거나 편집해 꼭짓점이 움직이면 가우시안도 함께 따라갑니다.
              </p>
              <p>
                법선 방향 두께는 얇게 유지하고, 삼각형 평면 안의 두 축 크기와 회전만 학습합니다. 렌더링 손실로 메시의 꼭짓점과 가우시안의 모양·불투명도·시점별 색(구면조화 계수)을 함께 조정합니다.
              </p>
            </div>
            <Fig
              src="/assets/spa-int/paper/fig7.jpg"
              width={409}
              height={394}
              alt="삼각형에 붙인 납작한 가우시안과 삼각형의 법선을 나타낸 그림"
              caption={<><b>Fig. 7 왼쪽.</b> 빨간 원판은 삼각형에 붙인 가우시안, 파란 화살표는 법선입니다.</>}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
