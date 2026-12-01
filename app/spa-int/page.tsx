import type { Metadata } from 'next';
import BibTeX from '@/components/BibTeX';
import { IcoPaper, IcoLink, IcoGithub, IcoExternal, IcoVideo, IcoSlides } from '@/components/spa-int/Icons';
import ReadingToc from '@/components/spa-int/ReadingToc';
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
    'SuGaR(CVPR 2024)의 메시 추출 방법과 투명 물체 복원 실험을 소개합니다. ECE7128 공간지능특론 프로젝트입니다.',
};

/* Proposal 영상과 발표 자료 링크가 정해지면 아래 두 값만 바꾸면 된다. */
const PROPOSAL_VIDEO_URL = 'https://youtu.be/03o1lZfPHXU';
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
] as const;

export default function Page() {
  return (
    <>
      <style>{STANDALONE_CSS}</style>
      {/* ============ BANNER ============ */}
      <section className={`proj-banner ${s.banner}`}>
        <div className={`banner-inner ${s.bannerLayout}`}>
          <header className={s.bannerHeading}>
            <p className="banner-eyebrow">Course Project — ECE7128 공간지능특론 · 논문 발표</p>
            <h1 className="banner-title">
              SuGaR: Surface-Aligned Gaussian Splatting for Efficient 3D Mesh Reconstruction and High-Quality Mesh Rendering
            </h1>
            <div className={s.bannerByline}>
              <p className="banner-authors">Antoine Guédon, Vincent Lepetit</p>
              <p className="banner-affil">LIGM, École des Ponts, Univ Gustave Eiffel, CNRS, France</p>
            </div>
          </header>

          <div className={s.bannerResources}>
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
              <strong><a href="#ref-deepblending">DeepBlending</a>의 Dr. Johnson 장면.</strong> SuGaR로 얻은 메시를 회색 음영과 텍스처로 번갈아 보여 줍니다.
            </p>
          </div>
        </div>
      </section>

      <nav id="spa-int-toc" className={s.toc} aria-label="페이지 목차">
        {TOC.map(([id, label]) => (
          <a key={id} href={`#${id}`}>{label}</a>
        ))}
      </nav>
      <ReadingToc entries={TOC} topNavId="spa-int-toc" />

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
              <li>A. Guédon, V. Lepetit. SuGaR: Surface-Aligned Gaussian Splatting for Efficient 3D Mesh Reconstruction and High-Quality Mesh Rendering. CVPR 2024, pp. 5354–5363. <a href="https://doi.org/10.1109/CVPR52733.2024.00512">doi:10.1109/CVPR52733.2024.00512</a>, <a href="https://arxiv.org/abs/2311.12775v3">arXiv:2311.12775v3</a>.</li>
              <li>SuGaR 공식 코드. <a href="https://github.com/Anttwo/SuGaR">github.com/Anttwo/SuGaR</a>.</li>
              <li>B. Kerbl, G. Kopanas, T. Leimkühler, G. Drettakis. 3D Gaussian Splatting for Real-Time Radiance Field Rendering. ACM TOG (SIGGRAPH) 2023.</li>
              <li>M. Kazhdan, M. Bolitho, H. Hoppe. Poisson Surface Reconstruction. Eurographics SGP 2006.</li>
              <li id="ref-deepblending">P. Hedman et al. Deep Blending for Free-Viewpoint Image-Based Rendering. ACM TOG (SIGGRAPH Asia) 2018. 티저의 Dr. Johnson 장면.</li>
              <li id="ref-tnt">A. Knapitsch, J. Park, Q.-Y. Zhou, V. Koltun. Tanks and Temples: Benchmarking Large-Scale Scene Reconstruction. ACM TOG 36(4), 2017. F1 계산 방식(이 논문은 F-score라고 부름).</li>
              <li id="ref-dtu">R. Jensen, A. Dahl, G. Vogiatzis, E. Tola, H. Aanæs. Large Scale Multi-view Stereopsis Evaluation. CVPR 2014. CD 계산 방식.</li>
              <li id="ref-2dgs">B. Huang, Z. Yu, A. Chen, A. Geiger, S. Gao. 2D Gaussian Splatting for Geometrically Accurate Radiance Fields. SIGGRAPH 2024. <a href="https://arxiv.org/abs/2403.17888">arXiv:2403.17888</a>.</li>
              <li id="ref-nerfbk">A. Karami, S. Rigon, G. Mazzacca, Z. Yan, F. Remondino. NeRFBK: A High-Quality Benchmark for NeRF-Based 3D Reconstruction. <a href="https://arxiv.org/abs/2306.06300">arXiv:2306.06300</a>, 2023. 와인잔 장면.</li>
              <li>N. Carion et al. SAM 3: Segment Anything with Concepts. <a href="https://arxiv.org/abs/2511.16719">arXiv:2511.16719</a>, 2025. 와인잔 마스크.</li>
              <li>A. Laurentini. The Visual Hull Concept for Silhouette-Based Image Understanding. IEEE TPAMI 16(2), 1994.</li>
              <li id="ref-assets">합성 장면 에셋: <a href="https://polyhaven.com">Poly Haven</a>의 HDRI·모델·텍스처(CC0), Stanford Bunny(<a href="https://graphics.stanford.edu/data/3Dscanrep/">Stanford 3D Scanning Repository</a>, Turk &amp; Levoy, SIGGRAPH 1994).</li>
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
