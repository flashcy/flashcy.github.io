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

          <h3>사진에서 편집할 수 있는 3D 표면 만들기</h3>
          <p className={s.lead2}>
            SuGaR는 여러 각도에서 찍은 사진으로 복원한 3D 장면에서 물체의 겉면을 찾아 삼각형으로 엮습니다. 이렇게 만든 표면을 메시라고 부릅니다. 메시가 있으면 물체를 옮기거나 자세를 바꿀 수 있습니다.
          </p>
          <p>
            출발점은 3D Gaussian Splatting(3DGS)입니다. 공간에 작은 색 타원체인 가우시안을 놓고, 카메라에서 본 모습에 맞게 겹쳐 그립니다. 여러 사진에서 같은 지점을 찾아 초기 3D 위치를 추정하는 방법을 SfM이라고 합니다. 이후 SuGaR는 편집한 메시 위에 가우시안을 붙여 색과 질감을 표현합니다.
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
            공간의 한 점에서 가우시안이 얼마나 짙게 겹치는지를 밀도 <MathText>d(p)</MathText>로 나타냅니다. 지도에서 높이가 같은 지점을 이으면 등고선이 되듯, 3D 공간에서 밀도가 같은 지점을 모으면 등위면이 됩니다. SuGaR는 이 면을 물체 표면의 후보로 삼습니다.
          </p>
          <ul>
            <li><strong>사진이 잘 맞아도 표면 위치는 어긋날 수 있어요.</strong> 화면에서 가우시안이 잘 겹쳐 보이면, 일부가 물체 밖으로 퍼져 있어도 사진을 재현할 수 있습니다. 이때 밀도가 높은 곳이 실제 표면에서 벗어납니다.</li>
            <li><strong>격자는 얇은 표면을 놓칠 수 있어요.</strong> Marching Cubes는 공간을 작은 상자로 나누고 꼭짓점에서 밀도를 읽습니다. 밀도가 높은 영역이 한 상자 안쪽에만 있으면, 꼭짓점 모두가 기준값 <MathText>λ</MathText>보다 낮아 등위면을 놓칠 수 있습니다.</li>
          </ul>
          <Fig
            narrow
            src="/assets/spa-int/paper/fig3.jpg"
            width={998}
            height={619}
            alt="정규화 전후의 가우시안과 Marching Cubes 및 SuGaR로 추출한 메시 비교"
            caption={<><b>Fig. 3.</b> 위는 일반 3DGS, 아래는 표면 정렬 정규화를 적용한 결과입니다. 왼쪽부터 가우시안 배치, Marching Cubes 메시, SuGaR 방식으로 추출한 메시입니다.</>}
          />
          <p>
            <strong>정렬과 추출은 서로 다른 문제를 풉니다.</strong> 아래 가운데에서는 가우시안을 정렬한 뒤에도 격자로 얻은 표면이 거칩니다. 오른쪽 위는 카메라에서 물체까지의 거리를 담은 깊이맵으로 표면을 찾았는데, 가우시안이 어긋나 있어 거친 부분이 남습니다. 두 방법을 함께 쓴 오른쪽 아래에서 평면이 가장 분명하게 드러납니다.
          </p>

          <h3>표면을 복원하기 위한 가정</h3>
          <ul>
            <li><strong>적은 겹침.</strong> 표면 가까이에서는 가장 가까운 가우시안 하나가 밀도의 대부분을 설명합니다.</li>
            <li><strong>납작한 형태.</strong> 가우시안은 표면을 따라 넓게 퍼지고, 표면에 수직인 방향(법선)으로는 얇아집니다. 그 방향으로 조금만 떨어져도 밀도가 빠르게 줄어듭니다.</li>
            <li><strong>높은 불투명도.</strong> 같은 위치와 모양이라도 더 투명한 가우시안은 밀도 계산에 작은 값을 보탭니다. 표면을 나타내는 가우시안의 불투명도 <MathText>α</MathText>가 1에 가까우면 이 영향이 줄어듭니다.</li>
          </ul>
          <p>
            세 조건이 맞으면 밀도가 얼마나 줄었는지 보고 표면까지의 거리를 짐작할 수 있습니다. SuGaR는 이 관계를 이용해 가우시안이 표면을 따라 놓이도록 학습합니다.
          </p>
          <p>
            표면 위의 점을 찾으려면 적어도 한 사진에서 표면이 보이고, 그 시점의 깊이맵이 실제 표면 근처를 가리켜야 합니다. 모든 사진에서 가려진 부분은 주변에서 찾은 점을 이어 면을 만드는 Poisson 재구성에 의존합니다.
          </p>
        </div>
      </div>
    </section>
  );
}
