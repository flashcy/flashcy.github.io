import s from '@/components/spa-int/spa-int.module.css';
import Fig from '@/components/spa-int/Fig';

export default function Problem() {
  return (
    <section className="paper-section" id="problem">
      <div className="paper-container">
        <div className={s.prose}>
          <span className={s.eyebrow}>01 · Problem &amp; Assumptions</span>
          <h2>문제와 가정</h2>

          <h3>3DGS 장면에서 편집 가능한 메시 얻기</h3>
          <p className={s.lead2}>
            SuGaR는 여러 시점의 사진으로 학습한 3D Gaussian Splatting(3DGS) 장면에서 편집 가능한 삼각형 메시를 만드는 방법입니다.
          </p>
          <p>
            3DGS는 수많은 가우시안을 겹쳐 새 시점의 이미지를 렌더링합니다. SuGaR로 장면을 메시로 바꾸면 익숙한 3D 도구로 물체를 옮기거나 다른 장면에 합성할 수 있습니다.
          </p>
          <Fig
            src="/assets/spa-int/paper/fig1.jpg"
            width={1600}
            height={432}
            alt="왼쪽은 세 장면의 입력 사진, 가운데는 합성한 메시, 오른쪽은 메시 위의 가우시안으로 렌더링한 장면"
            caption={<><b>Fig. 1.</b> 왼쪽의 세 장면에서 얻은 물체를 가운데 메시로 합쳤습니다. 오른쪽은 편집한 메시를 가우시안으로 렌더링한 모습입니다.</>}
          />

          <h3>왜 3DGS에서 바로 메시를 얻기 어려울까요?</h3>
          <p>
            3DGS는 렌더링이 입력 사진과 비슷해지도록 가우시안의 위치, 모양, 색을 학습합니다. 이 과정에서 이웃 가우시안의 방향과 크기가 달라지고 서로 겹칠 수 있습니다. 표면에 매우 좁은 밀도 봉우리가 생기면, 격자점에서 밀도를 읽는 Marching Cubes는 촘촘한 격자에서도 그 봉우리를 놓칠 수 있습니다.
          </p>
          <p>
            SuGaR는 학습 중 먼저 가우시안을 표면에 맞춰 납작하게 정렬합니다. 그런 다음 카메라의 깊이맵이 가리키는 곳을 중심으로 탐색해, 밀도가 일정한 표면인 등위면 위의 점을 모읍니다.
          </p>
          <Fig
            src="/assets/spa-int/paper/fig3.jpg"
            width={998}
            height={619}
            alt="정규화 전후의 가우시안과 Marching Cubes 및 SuGaR로 추출한 메시 비교"
            caption={<><b>Fig. 3.</b> 위는 정규화 전, 아래는 정규화 후입니다. 왼쪽 열에서는 가우시안이 평면을 따라 정렬됩니다. 가운데의 Marching Cubes 결과에는 여전히 잡음이 많고, 오른쪽 아래처럼 정규화와 SuGaR 추출을 함께 적용하면 평면이 더 잘 드러납니다.</>}
          />

          <h3>표면을 복원하기 위한 가정</h3>
          <ul>
            <li><strong>적은 겹침.</strong> 표면 근처에서는 가장 가까운 가우시안 하나가 밀도에 주로 기여합니다.</li>
            <li><strong>납작한 형태.</strong> 가장 짧은 축이 표면의 법선 방향을 가리킵니다.</li>
            <li><strong>높은 불투명도.</strong> 표면을 이루는 가우시안의 불투명도는 1에 가깝도록 학습합니다.</li>
          </ul>
          <p>
            메시를 추출하려면 장면이 촬영 중에 고정되어 있고, 보정된 카메라 중 적어도 한 시점의 깊이맵에 해당 표면이 잡혀야 합니다. 관측이 부족한 부분은 Poisson 재구성에서 보간될 수 있습니다.
          </p>
        </div>
      </div>
    </section>
  );
}
