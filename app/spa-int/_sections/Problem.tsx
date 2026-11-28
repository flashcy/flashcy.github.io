import s from '@/components/spa-int/spa-int.module.css';
import Fig from '@/components/spa-int/Fig';
import MathText from '@/components/spa-int/MathText';

export default function Problem() {
  return (
    <section className="paper-section" id="problem">
      <div className="paper-container">
        <div className={s.prose}>
          <span className={s.eyebrow}>01 · Problem &amp; Assumptions</span>
          <h2>문제와 가정</h2>

          <h3>3DGS 장면에서 편집 가능한 메시 얻기</h3>
          <p className={s.lead2}>
            SuGaR의 목표는 3D Gaussian Splatting(3DGS) 장면에서 편집 가능한 삼각형 메시를 얻고, 편집한 장면을 새 시점에서도 렌더링하는 것입니다.
          </p>
          <p>
            같은 정적 장면을 여러 시점에서 찍은 RGB 사진과 보정된 카메라를 사용합니다. SfM으로 추정한 희소 3D 점군은 가우시안 중심의 초기값이 됩니다. SuGaR가 추출한 메시로 물체를 옮기거나 자세를 바꿀 수 있고, 메시 위에 붙인 가우시안은 편집 후의 색과 질감을 렌더링합니다.
          </p>
          <Fig
            src="/assets/spa-int/paper/fig1.jpg"
            width={1600}
            height={432}
            alt="왼쪽은 세 장면의 입력 사진, 가운데는 합성한 메시, 오른쪽은 메시 위의 가우시안으로 렌더링한 장면"
            caption={<><b>Fig. 1.</b> 왼쪽의 세 촬영 장면에서 얻은 물체를 가운데 메시로 합쳤습니다. 오른쪽은 로봇의 자세도 바꾼 뒤, 메시에 붙인 가우시안으로 렌더링한 결과입니다.</>}
          />

          <h3>왜 3DGS에서 바로 메시를 얻기 어려울까요?</h3>
          <p>
            공간의 한 점에서 각 가우시안 값을 불투명도로 가중해 더하면 밀도 <MathText>d(p)</MathText>를 얻습니다. 밀도가 일정한 값 <MathText>λ</MathText>인 점들이 등위면을 이룹니다. 이 등위면으로 실제 표면을 복원하려면 두 가지 문제가 있습니다.
          </p>
          <ul>
            <li><strong>밀도 봉우리가 어디에 생기나요?</strong> 3DGS는 가우시안을 화면에 투영하고 깊이 순서대로 합성해 입력 사진과 맞춥니다. 가우시안이 실제 표면 바깥으로 퍼지거나 이웃끼리 겹쳐도 사진을 잘 재현할 수 있어, 밀도가 높은 곳이 표면에서 어긋날 수 있습니다.</li>
            <li><strong>격자가 그 봉우리를 포착할 수 있나요?</strong> Marching Cubes는 격자 꼭짓점의 밀도가 기준값을 가로지르는지 확인합니다. 얇은 밀도 봉우리가 셀 내부에만 있으면, 꼭짓점의 밀도가 모두 기준값 아래여서 등위면이 지나가는 곳을 놓칠 수 있습니다.</li>
          </ul>
          <Fig
            src="/assets/spa-int/paper/fig3.jpg"
            width={998}
            height={619}
            alt="정규화 전후의 가우시안과 Marching Cubes 및 SuGaR로 추출한 메시 비교"
            caption={<><b>Fig. 3.</b> 위는 일반 3DGS, 아래는 표면 정렬 정규화를 적용한 결과입니다. 왼쪽부터 가우시안 배치, Marching Cubes 메시, SuGaR 방식으로 추출한 메시입니다.</>}
          />
          <p>
            <strong>정렬과 추출은 서로 다른 문제를 풉니다.</strong> 아래 가운데는 가우시안을 정렬해도 격자 기반 추출에 잡음이 남는 예입니다. 오른쪽 위에서는 깊이맵 주변을 탐색해 메시를 얻었지만, 정렬되지 않은 가우시안의 영향이 남습니다. 두 방법을 함께 쓴 오른쪽 아래에서 평면이 가장 분명하게 복원됩니다.
          </p>

          <h3>표면을 복원하기 위한 가정</h3>
          <ul>
            <li><strong>적은 겹침.</strong> 표면 부근의 밀도를 가장 가까운 가우시안 하나로 근사할 수 있습니다.</li>
            <li><strong>납작한 형태.</strong> 두 긴 축은 표면의 접평면을 따르고, 짧은 축은 법선 방향을 가리킵니다. 밀도는 법선 방향으로 특히 빠르게 감소합니다.</li>
            <li><strong>높은 불투명도.</strong> 표면을 나타내는 가우시안의 불투명도 <MathText>α</MathText>가 1에 가까우면, 같은 거리에서도 반투명도 때문에 밀도가 낮아지는 영향을 줄일 수 있습니다.</li>
          </ul>
          <p>
            세 조건이 맞으면 밀도 변화는 가우시안의 중심 평면에서 법선 방향으로 떨어진 거리를 주로 반영합니다. SuGaR는 이 관계를 학습의 표면 정렬 정규화에 이용합니다.
          </p>
          <p>
            메시 추출에서는 각 표면이 적어도 한 학습 시점에서 관측되고, 그 깊이맵이 실제 표면 근처를 가리켜야 합니다. 깊이가 크게 빗나가거나 모든 시점에서 가려진 면은 직접 샘플링하기 어렵고, 그 부분의 메시 형상은 Poisson 재구성의 보간에 의존합니다.
          </p>
        </div>
      </div>
    </section>
  );
}
