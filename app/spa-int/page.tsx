import type { Metadata } from 'next';
import BibTeX from '@/components/BibTeX';
import { IcoPaper, IcoLink, IcoGithub, IcoExternal, IcoVideo, IcoSlides } from '@/components/spa-int/Icons';
import s from '@/components/spa-int/spa-int.module.css';
import Problem from './_sections/Problem';
import Method from './_sections/Method';
import Example from './_sections/Example';
import Evidence from './_sections/Evidence';
import Question from './_sections/Question';
import Experiment from './_sections/Experiment';
import Contribution from './_sections/Contribution';

export const metadata: Metadata = {
  title: 'SuGaR — 공간지능특론 프로젝트 페이지 (MediaAI)',
  description:
    'SuGaR(CVPR 2024)가 3D Gaussian Splatting에서 메시를 얻는 방법과, 투명 물체에서 그 메시가 어떻게 되는지 확인한 실험. ECE7128 공간지능특론 기말 프로젝트.',
};

/* Proposal 영상과 발표 자료 링크가 정해지면 아래 두 값만 바꾸면 된다. */
const PROPOSAL_VIDEO_URL = '';
const SLIDES_URL = '';

/* 이 페이지는 사이트의 다른 내용과 이어지지 않는 단독 페이지로 둔다.
   공용 레이아웃(app/layout.tsx)은 건드리지 않고, 이 페이지에서만 상단 내비게이션을 숨긴다. */
const STANDALONE_CSS = 'body > nav.nav { display: none !important; }';

const TOC = [
  ['problem', '문제와 가정'],
  ['method', '핵심 방법'],
  ['example', '직접 따라가는 예제'],
  ['evidence', '주장과 실험 근거'],
  ['question', '동료가 생각해 볼 문제'],
  ['review', '검토와 한계'],
  ['contribution', '팀원별 기여'],
  ['references', '참고 자료'],
];

export default function Page() {
  return (
    <>
      <style>{STANDALONE_CSS}</style>
      {/* ============ BANNER ============ */}
      <section className="proj-banner">
        <div className="banner-inner">
          <div className="banner-copy">
            <p className="banner-eyebrow">Course Project — ECE7128 공간지능특론 · 논문 발표</p>
            <h1 className="banner-title">
              SuGaR: Surface-Aligned Gaussian Splatting for Efficient 3D Mesh Reconstruction and High-Quality Mesh Rendering
            </h1>
            <p className="banner-authors">Antoine Guédon, Vincent Lepetit</p>
            <p className="banner-affil">LIGM, École des Ponts, Univ Gustave Eiffel, CNRS, France</p>
            <p className="banner-desc">
              SuGaR는 3D Gaussian Splatting을 학습할 때 가우시안이 장면 표면 위에 납작하게 놓이도록 손실 항을 더하고,
              가우시안 밀도의 등위면 위에서 뽑은 점으로 Poisson 재구성을 해서 편집할 수 있는 삼각형 메시를 만든다.
            </p>
            <dl className="banner-meta">
              <dt>Venue</dt><dd>CVPR 2024, pp. 5354–5363</dd>
              <dt>DOI</dt><dd><a href="https://doi.org/10.1109/CVPR52733.2024.00512">10.1109/CVPR52733.2024.00512</a></dd>
              <dt>Team</dt><dd>MediaAI · 김찬영, 김재형</dd>
              <dt>Course</dt><dd>ECE7128 공간지능특론, 2026 가을</dd>
            </dl>
            <div className="banner-links">
              <IcoPaper />
              <a href="https://openaccess.thecvf.com/content/CVPR2024/html/Guedon_SuGaR_Surface-Aligned_Gaussian_Splatting_for_Efficient_3D_Mesh_Reconstruction_and_CVPR_2024_paper.html">Paper (CVF Open Access)</a>
              <IcoExternal />
              <a href="https://arxiv.org/abs/2311.12775">arXiv 2311.12775</a>
              <IcoGithub />
              <a href="https://github.com/Anttwo/SuGaR">Official code</a>
              <IcoLink />
              <a href="https://anttwo.github.io/sugar/">Original project page</a>
              <IcoVideo />
              {PROPOSAL_VIDEO_URL ? <a href={PROPOSAL_VIDEO_URL}>Proposal 영상</a> : <span className={s.lead}>Proposal 영상 (링크 준비 중)</span>}
              <IcoSlides />
              {SLIDES_URL ? <a href={SLIDES_URL}>발표 자료</a> : <span className={s.lead}>발표 자료 (링크 준비 중)</span>}
            </div>
          </div>

          <div className="banner-visual">
            <video
              className="banner-media"
              src="/assets/spa-int/video/teaser.mp4"
              poster="/assets/spa-int/video/teaser.jpg"
              autoPlay
              muted
              loop
              playsInline
              aria-label="Dr. Johnson 장면의 SuGaR 메시를 회색 음영에서 텍스처로 바꿔 보여 주는 영상"
            />
            <p className={s.teaserCap}>
              우리 팀이 공식 SuGaR 코드로 DeepBlending 데이터셋의 Dr. Johnson 장면을 학습해 얻은 메시입니다.
              처음에는 회색 음영으로, 이어서 SuGaR가 내보낸 텍스처를 입혀 보여 줍니다.
              결과 파일 이름(<code>decim200000</code>, <code>gaussperface6</code>)으로 보아 공식 코드의 <code>low_poly</code> 설정으로 만든 메시입니다. README는 이 설정을 꼭짓점 20만 개, 삼각형당 가우시안 6개로 설명합니다. 실제 메시는 꼭짓점 104,417개, 삼각형 198,398개이고, 가우시안은 삼각형당 6개씩 1,190,388개입니다. 이 메시는 결합 정제(메시와 메시 삼각형에 붙인 가우시안을 함께 최적화하는 단계)까지 마친 결과입니다. 표면 정렬 정규화(가우시안을 표면 위에 납작하게 모으는 손실 항)를 공식 코드의 어느 방식으로 했는지와 결합 정제 반복 횟수는 기록이 남아 있지 않습니다.
              Dr. Johnson은 원문이 렌더링 품질 평가에 쓴 장면 중 하나입니다.
            </p>
          </div>
        </div>
      </section>

      <nav className={s.toc} aria-label="이 페이지의 절">
        {TOC.map(([id, label]) => (
          <a key={id} href={`#${id}`}>{label}</a>
        ))}
      </nav>
      <p className={s.basis}>이 페이지가 인용하는 원문의 절·식·그림·표 번호(Sec., Eq., Fig., Table)는 arXiv 3판(v3, 2023-12-02) 기준이다.</p>

      <Problem />
      <Method />
      <Example />
      <Evidence />
      <Question />
      <Experiment />
      <Contribution />

      {/* ============ REFERENCES ============ */}
      <section className="paper-section" id="references">
        <div className="paper-container">
          <div className={s.prose}>
            <h2>참고 자료</h2>
            <ol className={s.refs}>
              <li>A. Guédon, V. Lepetit. SuGaR: Surface-Aligned Gaussian Splatting for Efficient 3D Mesh Reconstruction and High-Quality Mesh Rendering. CVPR 2024, pp. 5354–5363. <a href="https://doi.org/10.1109/CVPR52733.2024.00512">doi:10.1109/CVPR52733.2024.00512</a>, <a href="https://arxiv.org/abs/2311.12775">arXiv:2311.12775</a> (v3).</li>
              <li>SuGaR 공식 코드. <a href="https://github.com/Anttwo/SuGaR">github.com/Anttwo/SuGaR</a>. 팀 보고서가 투명 물체 실험의 기본 설정으로 적은 <code>dn_consistency</code>, <code>low_poly</code>, <code>short</code>의 설명은 저장소 README를 따랐다.</li>
              <li>B. Kerbl, G. Kopanas, T. Leimkühler, G. Drettakis. 3D Gaussian Splatting for Real-Time Radiance Field Rendering. ACM TOG (SIGGRAPH) 2023.</li>
              <li>M. Kazhdan, M. Bolitho, H. Hoppe. Poisson Surface Reconstruction. Eurographics SGP 2006.</li>
              <li>P. Hedman et al. Deep Blending for Free-Viewpoint Image-Based Rendering. ACM TOG (SIGGRAPH Asia) 2018. 티저의 Dr. Johnson 장면.</li>
              <li>A. Karami, S. Rigon, G. Mazzacca, Z. Yan, F. Remondino. NeRFBK: A High-Quality Benchmark for NeRF-Based 3D Reconstruction. <a href="https://arxiv.org/abs/2306.06300">arXiv:2306.06300</a>, 2023. 와인잔 장면.</li>
              <li>N. Carion et al. SAM 3: Segment Anything with Concepts. <a href="https://arxiv.org/abs/2511.16719">arXiv:2511.16719</a>, 2025. 와인잔 마스크.</li>
              <li>A. Laurentini. The Visual Hull Concept for Silhouette-Based Image Understanding. IEEE TPAMI 16(2), 1994.</li>
              <li>합성 장면 에셋: <a href="https://polyhaven.com">Poly Haven</a>의 HDRI·모델·텍스처(CC0), Stanford Bunny(<a href="https://graphics.stanford.edu/data/3Dscanrep/">Stanford 3D Scanning Repository</a>, Turk &amp; Levoy, SIGGRAPH 1994).</li>
            </ol>

            <h3>BibTeX (원 논문)</h3>
            <BibTeX>{`@article{guedon2023sugar,
  title   = {SuGaR: Surface-Aligned Gaussian Splatting for Efficient 3D Mesh Reconstruction and High-Quality Mesh Rendering},
  author  = {Gu{\\'e}don, Antoine and Lepetit, Vincent},
  journal = {CVPR},
  year    = {2024}
}`}</BibTeX>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="container content">
          <div className="footer-inner">
            <div>© 2026 MediaAI (김찬영, 김재형). SuGaR course project page (ECE7128).</div>
          </div>
        </div>
      </footer>
    </>
  );
}
