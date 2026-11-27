import s from '@/components/spa-int/spa-int.module.css';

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
            <p>답을 보기 전에 빛의 출처, 불투명도가 높은 가우시안, 깊이 지도에 관한 물음을 생각해 보자.</p>
            <ul>
              <li><strong>빛의 출처.</strong> 사진에서 유리 구슬이 찍힌 픽셀의 색은 어디에서 온 빛인가?</li>
              <li><strong>불투명도가 높은 가우시안.</strong> SuGaR는 학습 중에 불투명도가 0.5보다 낮은 가우시안을 지운다. 불투명도가 높은 가우시안만 남는다면, 3DGS는 보는 방향마다 달라지는 유리 구슬의 색을 어떻게 만들어 낼 수 있을까?</li>
              <li><strong>깊이 지도.</strong> SuGaR의 메시 추출은 학습 카메라에서 렌더링한 깊이 지도에서 출발한다. 유리 구슬이 찍힌 픽셀의 깊이 값은 어디를 가리킬까?</li>
            </ul>
            <div className={s.options}>
              <div className={s.option}><b>보기 가</b>구 자리에 표면이 거의 생기지 않아 구멍이 난다.</div>
              <div className={s.option}><b>보기 나</b>구 표면은 대체로 생기지만, 구 안쪽에도 면이 생긴다.</div>
              <div className={s.option}><b>보기 다</b>불투명한 구와 거의 같은 메시가 나온다.</div>
            </div>
            <p>보기 하나를 골라 두고 읽어 나가자. 답과 근거는 <a href="#answer">&ldquo;생각해 볼 문제의 답&rdquo;</a>에 있다.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
