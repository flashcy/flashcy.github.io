import s from '@/components/spa-int/spa-int.module.css';
import Fig from '@/components/spa-int/Fig';

export default function Question() {
  return (
    <section className="paper-section" id="question">
      <div className="paper-container">
        <div className={s.prose}>
          <span className={s.eyebrow}>05 · Think First</span>
          <h2>동료가 생각해 볼 문제</h2>

          <div className={`${s.box} ${s.question}`}>
            <p>
              테이블 위에 지름 10 cm인 유리 구슬을 두고, 둘레를 돌며 사진을 찍어 SuGaR로 메시를 만든다고 하자.
              같은 자리에 같은 크기의 불투명한 구를 두고 찍은 경우와 비교하면, 유리 구슬의 메시는 어떻게 될까?
            </p>
            <Fig
              caption={<><b>입력 이미지의 예.</b> 우리 팀이 Blender로 만든 정원 장면을 같은 시점에서 렌더링했다. 유리 구슬에는 뒤쪽 배경이 꺾이고 뒤집혀 비친다.</>}
            >
              <div className={s.pair}>
                <div>
                  <span>불투명 구</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/assets/spa-int/figures/question_A.jpg" alt="불투명한 구를 둔 정원 장면의 입력 이미지" loading="lazy" />
                </div>
                <div>
                  <span>유리 구슬</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/assets/spa-int/figures/question_B.jpg" alt="유리 구슬을 둔 정원 장면의 입력 이미지" loading="lazy" />
                </div>
              </div>
            </Fig>
            <ul>
              <li><strong>빛의 출처.</strong> 입력 이미지에서 유리 구슬이 찍힌 픽셀의 색은 어디에서 온 빛인가?</li>
              <li><strong>불투명도가 높은 가우시안.</strong> SuGaR는 학습 중에 불투명도가 0.5보다 낮은 가우시안을 지운다. 불투명도가 높은 가우시안만 남는다면, 3DGS는 보는 방향마다 달라지는 유리 구슬의 색을 어떻게 만들어 낼 수 있을까?</li>
              <li><strong>깊이맵.</strong> SuGaR의 메시 추출은 학습 카메라에서 렌더링한 깊이맵에서 출발한다. 유리 구슬이 찍힌 픽셀의 깊이 값은 어디를 가리킬까?</li>
            </ul>
            <p>예상을 적어 두고 읽어 나가자. 답과 근거는 <a href="#answer">&ldquo;생각해 볼 문제의 답&rdquo;</a>에 있다.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
