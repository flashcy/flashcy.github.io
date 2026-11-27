import s from '@/components/spa-int/spa-int.module.css';

export default function Contribution() {
  return (
    <section className="paper-section" id="contribution">
      <div className="paper-container">
        <div className={s.prose}>
          <span className={s.eyebrow}>07 · Contributions</span>
          <h2>팀원별 기여와 수정 기록</h2>

          <h4>기여</h4>
          <dl className={s.contrib}>
            <dt>김재형</dt>
            <dd>SuGaR 학습을 실행하고, 투명 물체용 개선 방법을 설계·실행했으며, 실험 결과를 분석했다.</dd>
            <dt>김찬영</dt>
            <dd>프로젝트 페이지(WebGL 뷰어 포함), Proposal 영상, 발표 자료를 만들었다.</dd>
          </dl>

          <h4>수정 기록</h4>
          <ul>
            <li>2026-11-27: 첫 공개.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
