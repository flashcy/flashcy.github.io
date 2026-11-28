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
              테이블 위에 지름 10 cm인 유리 구슬을 놓고 여러 각도에서 찍어 SuGaR로 메시를 만든다고 해 볼게요.
              같은 크기의 불투명 구와 비교하면 유리 구슬의 메시는 어떻게 달라질까요?
            </p>
            <Fig
              caption={<><b>같은 시점에서 본 정원 장면.</b> 유리 구슬에는 뒤쪽 배경이 굴절되어 뒤집혀 보입니다.</>}
            >
              <div className={s.pair}>
                <div>
                  <span>불투명 구</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/assets/spa-int/figures/question_A.jpg" alt="불투명한 구를 둔 정원 장면의 입력 이미지" width={480} height={360} loading="lazy" />
                </div>
                <div>
                  <span>유리 구슬</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/assets/spa-int/figures/question_B.jpg" alt="유리 구슬을 둔 정원 장면의 입력 이미지" width={480} height={360} loading="lazy" />
                </div>
              </div>
            </Fig>
            <ul>
              <li><strong>빛의 출처.</strong> 유리 구슬에 보이는 색은 어디에서 온 빛일까요?</li>
              <li><strong>가우시안의 색.</strong> 보는 각도가 바뀔 때마다 구슬 너머 무늬가 달라집니다. 색 타원체로 그 모습을 어떻게 표현할까요?</li>
              <li><strong>깊이맵.</strong> 구슬이 보이는 픽셀의 거리는 구슬의 겉면을 가리킬까요, 구슬 너머 배경을 가리킬까요?</li>
            </ul>
            <p><a href="#answer">실험에서 확인한 답 보기</a></p>
          </div>
        </div>
      </div>
    </section>
  );
}
