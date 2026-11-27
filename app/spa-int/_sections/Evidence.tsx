import s from '@/components/spa-int/spa-int.module.css';

function Claim({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className={s.claim}>
      <h4>{title}</h4>
      <dl>{children}</dl>
    </div>
  );
}

export default function Evidence() {
  return (
    <section className="paper-section" id="evidence">
      <div className="paper-container">
        <div className={s.prose}>
          <span className={s.eyebrow}>04 · Claims &amp; Evidence</span>
          <h2>주장과 실험 근거</h2>
          <p>
            원문의 주장마다 근거가 되는 그림과 표를 짝지어 정리했다. 각 블록의 &ldquo;근거&rdquo;, &ldquo;비교 조건&rdquo;, &ldquo;확인한 사실&rdquo;은 원문에 적힌 내용과,
            원문 표의 숫자로 우리가 계산·대조한 값이다. 우리가 계산한 값에는 &ldquo;(우리 계산)&rdquo;을 붙였다.
            &ldquo;우리 판단&rdquo;은 그 사실로 주장이 얼마나 뒷받침되는지에 대한 우리 팀의 의견이다.
          </p>

          <h3>평가 설정과 표기</h3>
          <ul>
            <li><strong>데이터</strong>: Mip-NeRF 360 데이터셋 7개 장면(9개 중 Flowers·Treehill은 라이선스와 제공 문제로 빠짐), Tanks&amp;Temples의 Truck·Train, DeepBlending의 Playroom·Dr. Johnson(Sec. 5.2).</li>
            <li><strong>지표</strong>: 렌더링한 새 시점 이미지를 같은 시점의 실제 사진과 비교한다. PSNR(dB)과 SSIM은 높을수록, LPIPS는 낮을수록 좋다. 이 절에서 &ldquo;높다·낮다&rdquo;는 지표 값 자체를, &ldquo;좋다·나쁘다&rdquo;는 품질을 말한다. 세 값을 함께 쓸 때는 &ldquo;PSNR / SSIM / LPIPS&rdquo; 순서로 적는다.</li>
            <li><strong>렌더링 방식</strong>: 원문 표의 SuGaR 값(Table 3의 UV 텍스처 행은 빼고)은 결합 정제를 마친 메시의 삼각형에 붙인 가우시안을 Gaussian Splatting 래스터라이저로 그린 이미지에서 잰 것이다. 메시는 가우시안의 위치와 방향(삼각형 평면)을 정하는 데만 쓰이고, 메시 자체는 화면에 그리지 않는다(Sec. 1, 4.3, 5.2). 원문은 비교한 메시 방법들도 단순 텍스처 메시 렌더링이 아니라고 적는다. 그래서 우리는 이 점수가 메시 형상의 정확도를 직접 보여 주지 않는다고 본다.</li>
            <li><strong>R-SuGaR-NK</strong>: 원문이 쓰는 모델 이름이다. 결합 정제를 N×1,000회 한 SuGaR다. 원문은 2K, 7K, 15K를 보고한다.</li>
            <li><strong>메시 방법</strong>: Mobile-NeRF, NeRFMeshing, BakedSDF. 원문 Sec. 2는 이들을 NeRF나 신경 SDF의 렌더링 능력을 삼각형 메시 구조로 옮긴 방법으로 소개한다.</li>
            <li><strong>메시 없는 방법</strong>: Plenoxels, INGP-Base·INGP-Big(Instant-NGP의 두 모델 크기), Mip-NeRF360 (방법), 3DGS. &ldquo;Mip-NeRF360 (방법)&rdquo;은 같은 이름의 데이터셋을 낸 NeRF 계열 렌더링 방법이다.</li>
          </ul>
          <details>
            <summary>자세히: 원문 표의 SuGaR 수치는 어느 메시의 값인가</summary>
            <p>
              Table 6–8(보충 자료, 장면별 PSNR·SSIM·LPIPS)의 꼭짓점 100만 개 행으로 평균을 다시 계산하면, Table 1의 실내 값은 Kitchen·Room·Counter·Bonsai 4개,
              실외 값은 Garden·Bicycle·Stump 3개의 평균과 세 지표 모두 같다. 20만 개 행으로는 맞지 않는다. Table 4·5의 값도 100만 개 행의 평균과 반올림 범위에서 같다(우리 계산).
              그래서 Table 1·4·5의 SuGaR 수치는 꼭짓점 100만 개 메시의 값으로 보인다. 우리 실행은 20만 개 메시다.
            </p>
          </details>

          <h3>한눈에 보기</h3>
          <div className="paper-table">
            <table>
              <thead>
                <tr><th>원문의 주장 (우리 요약)</th><th>근거</th><th>우리 판단 (요약)</th></tr>
              </thead>
              <tbody>
                <tr><td className="row-label">표면 정렬 정규화와 SuGaR의 추출을 함께 써야 잡음이 적은 메시가 나온다</td><td>Fig. 3, Table 2</td><td>추출 방법 비교는 조건을 맞춘 수치 근거가 있다. 정규화의 효과를 보여 주는 근거는 그림 한 장뿐이다</td></tr>
                <tr><td className="row-label">메시 방법 중 렌더링 품질이 가장 좋다</td><td>Table 1</td><td>정제 7,000회 이상에서는 맞다. 비교 방법마다 보고한 범위가 다르다</td></tr>
                <tr><td className="row-label">Instant-NGP·Plenoxels보다 좋고, 3DGS보다는 나쁘다</td><td>Table 1, 4, 5</td><td>R-SuGaR-15K 기준으로 3DGS보다 나쁘다는 맞다(DeepBlending PSNR은 같음). Instant-NGP보다 좋다는 Tanks&amp;Temples의 PSNR에서 깨진다</td></tr>
                <tr><td className="row-label">메시에 붙인 가우시안은 UV 텍스처보다 좋고, 꼭짓점 20만 개로도 최고 수준에 이른다</td><td>Table 3, 6–8, Fig. 9, 10</td><td>붙인 가우시안의 이점은 크다. &ldquo;최고 수준&rdquo;은 정제 7,000회 이상, 메시 방법 안에서만 맞다</td></tr>
                <tr><td className="row-label">결합 정제는 2,000회면 대개 충분하다</td><td>Fig. 8, Table 1, 4, 5</td><td>그림 기준의 판단이다. 2,000회로는 다른 주장 일부가 성립하지 않는다</td></tr>
                <tr><td className="row-label">메시를 수 분 안에 얻는다. 신경 SDF 방법은 최소 24시간이다</td><td>초록, Sec. 1, 2, 5.1</td><td>&ldquo;수 분&rdquo;은 메시 추출 단계만이다. 그래도 자릿수가 다르다</td></tr>
              </tbody>
            </table>
          </div>

          <h3>주장별 블록</h3>

          <Claim title="표면 정렬 정규화와 SuGaR의 추출을 함께 써야 잡음이 적은 메시가 나온다">
            <dt>근거</dt>
            <dd>Fig. 3(한 장면을 2행×3열로 보인 그림. 왼쪽 열은 평면 위 가우시안의 확대, 나머지는 메시), Table 2(메시 추출 방법 비교, Mip-NeRF 360 평균).</dd>
            <dt>비교 조건</dt>
            <dd>Fig. 3은 표면 정렬 정규화를 한 경우와 하지 않은 경우에 Marching Cubes와 SuGaR의 추출을 적용해 그림으로 비교한다. Table 2는 표면 정렬 정규화와 결합 정제를 같게 두고 추출 방법만 바꾼다. 모든 메시의 꼭짓점을 약 100만 개로 맞췄다. λ는 SuGaR가 메시를 뽑는 밀도 등위면의 값이다(원문 &ldquo;surface level&rdquo;).</dd>
            <dt>확인한 사실</dt>
            <dd>
              <ul>
                <li>Fig. 3 설명문: SuGaR의 추출은 정규화 없이도 메시를 만들지만 잡음이 많다. 정규화를 해도 Marching Cubes는 잡음이 매우 많은 메시를 만든다.</li>
                <li>표면 정렬 정규화를 한 경우와 하지 않은 경우를 수치로 비교한 표는 없다.</li>
                <li>Table 2에서 SuGaR의 추출은 λ = 0.1, 0.3, 0.5 모두 Marching Cubes와 &ldquo;가우시안 중심점을 그대로 점군으로 써서 Poisson 재구성&rdquo;보다 세 지표 모두 좋다. 예: λ = 0.3은 24.87 / 0.776 / 0.304, Marching Cubes는 23.91 / 0.703 / 0.392.</li>
                <li>Table 2의 λ = 0.3 값은 Table 1의 R-SuGaR-2K 평균과 같다.</li>
              </ul>
            </dd>
            <dt className={s.judge}>우리 판단</dt>
            <dd>추출 방법끼리의 비교는 표면 정렬 정규화·결합 정제·꼭짓점 수를 같게 둔 비교라서 믿을 만하다고 본다. λ = 0.3 값이 R-SuGaR-2K와 같으므로, 이 비교는 2,000회 결합 정제 뒤의 렌더링 품질로 보인다. 정규화가 잡음을 얼마나 줄이는지는 수치가 없어 판단할 수 없다고 본다.</dd>
          </Claim>
          <details>
            <summary>자세히: Table 2 전체</summary>
            <div className="paper-table">
              <table>
                <thead><tr><th>추출 방법</th><th>PSNR ↑</th><th>SSIM ↑</th><th>LPIPS ↓</th></tr></thead>
                <tbody>
                  <tr><td className="row-label">Marching Cubes</td><td>23.91</td><td>0.703</td><td>0.392</td></tr>
                  <tr><td className="row-label">가우시안 중심점으로 Poisson 재구성</td><td>23.76</td><td>0.756</td><td>0.340</td></tr>
                  <tr><td className="row-label">SuGaR, λ = 0.1</td><td>24.62</td><td>0.765</td><td>0.313</td></tr>
                  <tr><td className="row-label">SuGaR, λ = 0.3 (기본값)</td><td>24.87</td><td>0.776</td><td>0.304</td></tr>
                  <tr><td className="row-label">SuGaR, λ = 0.5</td><td>24.91</td><td>0.777</td><td>0.304</td></tr>
                </tbody>
              </table>
            </div>
            <p>λ = 0.5는 λ = 0.3보다 PSNR과 SSIM이 근소하게 높고, LPIPS는 같다. 원문은 0.3을 고른 이유를 적지 않는다.</p>
          </details>

          <Claim title="메시 방법 중 렌더링 품질이 가장 좋다">
            <dt>근거</dt>
            <dd>Table 1(Mip-NeRF 360 7개 장면).</dd>
            <dt>비교 조건</dt>
            <dd>비교 방법마다 보고된 범위가 다르다. NeRFMeshing은 PSNR만, BakedSDF는 실내 값만, Mobile-NeRF는 실외 값만 있다.</dd>
            <dt>확인한 사실</dt>
            <dd>
              <ul>
                <li>평균 PSNR: R-SuGaR-2K 24.87, NeRFMeshing 23.15.</li>
                <li>실내: R-SuGaR-7K 28.73 / 0.904 / 0.226, R-SuGaR-15K 29.43 / 0.910 / 0.216, BakedSDF 27.06 / 0.836 / 0.258.</li>
                <li>실내: R-SuGaR-2K 26.29 / 0.872 / 0.262. BakedSDF보다 SSIM은 좋고, PSNR과 LPIPS는 나쁘다.</li>
                <li>실외: R-SuGaR-2K 22.97 / 0.648 / 0.360, Mobile-NeRF 21.95 / 0.470 / 0.470.</li>
              </ul>
            </dd>
            <dt className={s.judge}>우리 판단</dt>
            <dd>R-SuGaR-2K도 NeRFMeshing·Mobile-NeRF보다는 좋지만, 실내에서 BakedSDF보다 PSNR·LPIPS가 나쁘다. 그래서 R-SuGaR-7K와 15K 기준으로만 맞다고 본다. 다만 NeRFMeshing과는 PSNR로만(실내·실외·평균), BakedSDF와는 실내 4개 장면으로, Mobile-NeRF와는 실외 3개 장면으로 따로 비교한 것이다. 원문은 &ldquo;모든 방법을 7개 장면에서 평가했다&rdquo;고 쓰지만, Table 1의 빈칸(–)으로 보아 메시 방법의 값은 각 논문의 보고값으로 보인다(우리 추정). 그렇다면 장면 구성도 SuGaR와 다를 수 있다(우리 추정).</dd>
          </Claim>

          <Claim title="Instant-NGP·Plenoxels보다 좋고, 3DGS보다는 나쁘다">
            <dt>근거</dt>
            <dd>Sec. 5.2 본문, Table 4·5 설명문, Table 1·4·5.</dd>
            <dt>확인한 사실</dt>
            <dd>
              R-SuGaR-15K를 메시 없는 방법과 비교한 결과다. 각 칸은 R-SuGaR-15K가 그 행의 방법보다 좋은지(좋음) 나쁜지(나쁨)를 적었다.
              <div className="paper-table">
                <table>
                  <thead><tr><th>비교한 방법</th><th>Mip-NeRF 360 (Table 1)</th><th>Tanks&amp;Temples (Table 4)</th><th>DeepBlending (Table 5)</th></tr></thead>
                  <tbody>
                    <tr><td className="row-label">3DGS</td><td>세 지표 모두 나쁨</td><td>세 지표 모두 나쁨</td><td>PSNR 같음(29.41), SSIM·LPIPS 나쁨</td></tr>
                    <tr><td className="row-label">Mip-NeRF360 (방법)</td><td>세 지표 모두 나쁨</td><td>PSNR 나쁨, SSIM·LPIPS 좋음</td><td>PSNR 0.01 dB 높음(사실상 같음), SSIM·LPIPS 나쁨</td></tr>
                    <tr><td className="row-label">INGP-Big</td><td>세 지표 모두 좋음</td><td>PSNR 나쁨, SSIM·LPIPS 좋음</td><td>세 지표 모두 좋음</td></tr>
                    <tr><td className="row-label">INGP-Base</td><td>세 지표 모두 좋음</td><td>PSNR 나쁨, SSIM·LPIPS 좋음</td><td>세 지표 모두 좋음</td></tr>
                    <tr><td className="row-label">Plenoxels</td><td>세 지표 모두 좋음</td><td>세 지표 모두 좋음</td><td>세 지표 모두 좋음</td></tr>
                  </tbody>
                </table>
              </div>
              정제가 짧으면 더 나쁘다. 예: R-SuGaR-2K의 Tanks&amp;Temples PSNR(19.70)은 Plenoxels(21.07)보다도 낮다.
            </dd>
            <dt className={s.judge}>우리 판단</dt>
            <dd>3DGS보다 나쁘다는 부분은 맞다고 본다. 예외는 DeepBlending의 PSNR 하나다. Instant-NGP·Plenoxels보다 좋다는 부분은 R-SuGaR-15K 기준으로 Mip-NeRF 360과 DeepBlending에서는 맞는다고 본다. Tanks&amp;Temples에서는 Plenoxels보다는 세 지표 모두 좋지만, INGP-Big·INGP-Base보다는 SSIM·LPIPS만 좋고 PSNR은 나쁘다. 원문 본문의 &ldquo;일부 장면에서 Mip-NeRF360 (방법)·3DGS와 비슷하다&rdquo;는, 두 방법의 장면별 값이 원문에 없어 확인할 수 없다.</dd>
          </Claim>

          <div className={`${s.box} ${s.caution}`}>
            <p className={s.boxTitle}>캡션 수치 점검</p>
            <p>
              캡션 수치 점검은 원문 표 설명문(캡션)의 문장이 같은 표의 숫자와 맞는지 우리 팀이 직접 대조한 결과다.
              Table 4와 Table 5의 설명문은 같은 문장을 쓴다. 우리말로 옮기면 &ldquo;SuGaR는 메시에 의존하므로 렌더링 품질에서 3DGS만큼 좋지는 않지만,
              메시를 복원하지 않는 다른 방법보다는 높다&rdquo;이다(우리 번역). 설명문의 &ldquo;높다&rdquo;는 품질이 좋다는 뜻으로 읽고, 3DGS를 뺀 네 방법(Mip-NeRF360 (방법), INGP-Big, INGP-Base, Plenoxels) 모두보다 좋을 때 맞다고 판정했다. 비교한 SuGaR 값은 가장 유리한 R-SuGaR-15K다.
            </p>
            <ul>
              <li>&ldquo;3DGS만큼 좋지는 않다&rdquo;는 Tanks&amp;Temples에서 세 지표 모두 맞는다. DeepBlending에서는 PSNR이 같아서 PSNR에서는 맞지 않는다.</li>
              <li>&ldquo;다른 방법보다 높다&rdquo;는 Tanks&amp;Temples에서는 SSIM·LPIPS에서만 맞는다. DeepBlending에서는 PSNR에서만 숫자로 맞지만, Mip-NeRF360 (방법)과의 차이가 0.01 dB라 사실상 같다.</li>
              <li>그래서 설명문 전체가 세 지표 모두에서 맞는 데이터셋은 없다.</li>
            </ul>
            <details>
              <summary>자세히: Table 4·5의 숫자 (PSNR / SSIM / LPIPS)</summary>
              <div className="paper-table">
                <table>
                  <thead><tr><th>방법</th><th>Tanks&amp;Temples</th><th>DeepBlending</th></tr></thead>
                  <tbody>
                    <tr className="ours"><td className="row-label">R-SuGaR-15K</td><td>21.58 / 0.795 / 0.219</td><td>29.41 / 0.893 / 0.267</td></tr>
                    <tr><td className="row-label">3DGS</td><td>23.14 / 0.841 / 0.183</td><td>29.41 / 0.903 / 0.242</td></tr>
                    <tr><td className="row-label">Mip-NeRF360 (방법)</td><td>22.22 / 0.758 / 0.257</td><td>29.40 / 0.901 / 0.244</td></tr>
                    <tr><td className="row-label">INGP-Big</td><td>21.92 / 0.744 / 0.304</td><td>24.96 / 0.817 / 0.390</td></tr>
                    <tr><td className="row-label">INGP-Base</td><td>21.72 / 0.723 / 0.330</td><td>23.62 / 0.796 / 0.423</td></tr>
                    <tr><td className="row-label">Plenoxels</td><td>21.07 / 0.719 / 0.379</td><td>23.06 / 0.794 / 0.510</td></tr>
                  </tbody>
                </table>
              </div>
            </details>
          </div>

          <Claim title="메시에 붙인 가우시안은 UV 텍스처보다 좋고, 꼭짓점 20만 개로도 최고 수준에 이른다">
            <dt>근거</dt>
            <dd>Table 3(Mip-NeRF 360 평균), Table 6–8(세 데이터셋 11개 장면의 장면별 값), Fig. 9, Fig. 10.</dd>
            <dt>비교 조건</dt>
            <dd>UV 텍스처는 메시 표면에 이미지를 입히는 방식이다. 원문은 UV 텍스처를 추출한 메시에 미분 가능한 래스터화로 따로 최적화했다. Table 3에서는 공정한 비교를 위해 SuGaR 렌더링에 구면 조화 0차 성분(보는 방향에 따라 바뀌지 않는 색)만 썼다. Table 6–8에서는 꼭짓점을 줄인 만큼 삼각형당 가우시안 수를 늘려 전체 수를 비슷하게 맞추려 했다(설명문). 실제 가우시안 수는 보고되지 않았다.</dd>
            <dt>확인한 사실</dt>
            <dd>
              <ul>
                <li>Table 3에서 붙인 가우시안이 UV 텍스처보다 세 지표 모두 좋다. PSNR 차이는 100만 개 메시에서 3.27 dB, 20만 개에서 2.80 dB다(우리 계산).</li>
                <li>Table 6의 장면별 PSNR 33칸(11개 장면 × 정제 설정 3개) 모두에서 100만 개 메시가 20만 개 메시보다 높다. 차이는 0.02–0.41 dB다(우리 계산).</li>
                <li>Table 8의 LPIPS는 33칸 중 23칸에서 20만 개 메시가 더 낮다. 즉 더 좋다(우리 계산). Table 8 설명문은 꼭짓점이 적으면 &ldquo;higher LPIPS metrics&rdquo;가 나온다고 쓴다. 글자 그대로 읽으면 표의 숫자와 반대다.</li>
                <li>Mip-NeRF 360 7개 장면에서 20만 개 메시의 R-SuGaR-15K 평균 PSNR은 27.14로, Table 1의 3DGS(28.69)보다 낮다(우리 계산). Table 6–8로 평균하면, 20만 개 메시의 R-SuGaR-7K는 실내 28.61 / 0.904 / 0.225로 BakedSDF(27.06 / 0.836 / 0.258)보다 세 지표 모두 좋다(우리 계산). 같은 메시의 R-SuGaR-7K는 실외 24.04 / 0.687 / 0.313으로 Mobile-NeRF(21.95 / 0.470 / 0.470)보다도 세 지표 모두 좋다(우리 계산). 같은 메시의 R-SuGaR-2K는 실내 26.06 / 0.870 / 0.262로, BakedSDF보다 PSNR·LPIPS가 나쁘다(우리 계산).</li>
              </ul>
            </dd>
            <dt className={s.judge}>우리 판단</dt>
            <dd>붙인 가우시안의 이점은 크다고 본다. 다만 UV 텍스처를 정제 전 메시에 입혔는지 정제 후 메시에 입혔는지는 원문에 없다. 정제 전 메시였다면 두 조건의 메시가 달라서, 차이 전부를 텍스처 방식의 효과로 볼 수는 없다. 원문은 꼭짓점이 적은 메시로도 &ldquo;state of the art 결과에 이른다&rdquo;고 쓴다. 이 말은 정제 7,000회 이상에서 메시 방법 안에서는 맞고, 3DGS까지 넣으면 맞지 않는다고 본다.</dd>
          </Claim>
          <details>
            <summary>자세히: Table 3 (PSNR / SSIM / LPIPS)</summary>
            <div className="paper-table">
              <table>
                <thead><tr><th>메시</th><th>붙인 가우시안</th><th>UV 텍스처</th></tr></thead>
                <tbody>
                  <tr><td className="row-label">꼭짓점 100만 개</td><td>24.51 / 0.768 / 0.295</td><td>21.24 / 0.609 / 0.478</td></tr>
                  <tr><td className="row-label">꼭짓점 20만 개</td><td>24.24 / 0.757 / 0.300</td><td>21.44 / 0.656 / 0.419</td></tr>
                </tbody>
              </table>
            </div>
            <p>UV 텍스처는 20만 개 메시가 100만 개 메시보다 세 지표 모두 좋다. Table 7의 SSIM은 33칸 중 24칸에서 100만 개가 높고, 3칸은 같고, 6칸은 20만 개가 높다(우리 계산). 원문의 &ldquo;가우시안 쪽 파라미터가 더 적다&rdquo;(Table 3 설명문)는 수치로 확인할 수 없다.</p>
          </details>

          <Claim title="결합 정제는 2,000회면 대개 충분하다">
            <dt>근거</dt>
            <dd>Fig. 8(Bicycle 장면 그림), Table 1, 4, 5.</dd>
            <dt>확인한 사실</dt>
            <dd>
              <ul>
                <li>평균 PSNR은 정제를 늘릴수록 오른다(2K → 7K → 15K). Mip-NeRF 360 24.87 → 26.77 → 27.27, Tanks&amp;Temples 19.70 → 21.09 → 21.58, DeepBlending 27.31 → 29.30 → 29.41. R-SuGaR-2K의 PSNR은 Mip-NeRF 360 평균 24.87로 INGP-Base(26.43)보다 낮고, 실내 26.29로 BakedSDF(27.06)보다 낮다.</li>
                <li>원문은 Fig. 8에서 2,000회로도 좋은 렌더링이 나오고, 반복을 늘리면 자전거 바퀴살 같은 얇은 구조가 살아난다고 설명한다.</li>
              </ul>
            </dd>
            <dt className={s.judge}>우리 판단</dt>
            <dd>&ldquo;2,000회면 충분하다&rdquo;는 그림 품질을 보고 한 판단으로 본다. 그래서 &ldquo;메시 방법 중 최고&rdquo;와 &ldquo;Instant-NGP보다 좋다&rdquo;는 2,000회 설정으로는 성립하지 않는다고 본다.</dd>
          </Claim>

          <Claim title="메시를 수 분 안에 얻는다. 신경 SDF 방법은 최소 24시간이다">
            <dt>근거</dt>
            <dd>초록, Sec. 1, Sec. 2, Sec. 5.1.</dd>
            <dt>확인한 사실</dt>
            <dd>
              <ul>
                <li>SuGaR(Sec. 5.1, 저자가 보고한 대략적 범위): 15,000회 학습(정규화 없는 7,000회 → 불투명도를 0이나 1로 모는 학습 2,000회 → 정규화 6,000회)에 15–45분, 메시 추출에 5–10분, 결합 정제에 수 분–1시간. 장비는 V100 한 장이다. 이 범위를 더하면 SfM 뒤 메시까지 20–55분, 결합 정제까지 최대 약 2시간이다(우리 계산). SfM 시간은 원문에 없다.</li>
                <li>신경 SDF로 메시를 얻는 방법들은 GPU 한 장에서 최소 24시간이다(Sec. 1, 저자 요약). BakedSDF는 48시간이다(Sec. 2).</li>
                <li>NeRFMeshing은 NeRF를 먼저 학습한 뒤, V100 8장으로 약 1시간이 더 든다(Sec. 2).</li>
                <li>같은 장비에서 잰 시간 비교는 없다.</li>
              </ul>
            </dd>
            <dt className={s.judge}>우리 판단</dt>
            <dd>&ldquo;수 분&rdquo;은 메시 추출 단계의 시간으로 본다. 그래도 24–48시간과는 자릿수가 다르다고 본다.</dd>
          </Claim>

          <h3>원문이 재지 않은 것</h3>
          <ul>
            <li>arXiv v3 본문과 보충 자료(PDF 11–14쪽) 어디에도, 메시 형상을 정답 형상과 직접 비교한 값이 없다. 예를 들어 Chamfer 거리(두 형상의 점마다 가장 가까운 상대 점까지의 거리를 평균한 값)나, 정답 형상이 있는 데이터셋 평가가 없다.</li>
            <li>정량 평가는 모두 새 시점 렌더링 품질이다. 메시 형상은 그림(Fig. 1, 2, 3, 4, 6, 7, 9, 10)으로만 보여 준다. 원문은 메시가 정확하다고 여러 번 쓰지만(초록, Sec. 1의 기여 목록, Sec. 6), 정량 근거는 없다.</li>
            <li>투명하거나 강하게 반사하는 물체를 따로 평가한 결과도 없다. 원문은 반투명한 가우시안을 피하도록 학습을 짰다(Sec. 4.1, 5.1). 이 설계가 투명 물체에 불리하다는 연결은 우리 가설이다.</li>
          </ul>
          <p>
            우리 팀 실험은 원문이 재지 않은 두 가지에서 출발했다. 우리 실행은 꼭짓점 20만 개(<code>low_poly</code>) 설정이다.
            팀 보고서가 적은 기본 설정은 원문에 없는 <code>dn_consistency</code> 정규화와 결합 정제 2,000회(<code>short</code>)다. 조건 A·B 실행의 정규화 방식과 정제 반복 수는 기록이 남아 있지 않다. 어느 쪽이든 꼭짓점 수부터 원문 Table 1의 SuGaR 수치(꼭짓점 100만 개로 보임)와 다르다.
          </p>
          <ul>
            <li><strong>메시 형상을 정답과 비교한 값이 없다는 점</strong>: Blender로 정답 형상을 아는 합성 장면을 만들고, 지름 10 cm 구 부분의 메시를 정답 구와 비교했다. 장면 전체 형상이나 Chamfer 거리는 재지 않았다.</li>
            <li><strong>투명 물체를 평가하지 않았다는 점</strong>: 배경 4종마다 같은 위치에 같은 크기의 구를 두고, 재질만 불투명과 유리로 바꾼 두 장면을 비교했다. 실제 와인잔 장면은 정답 형상을 쓰지 않았고 불투명 대조군도 없어, 메시를 눈으로만 살폈다.</li>
          </ul>
          <p>강하게 반사하는 물체(금속 등)는 우리 실험에서도 다루지 않았다. 우리 실험의 결과는 &ldquo;동료가 생각해 볼 문제&rdquo; 절과 &ldquo;검토와 한계&rdquo; 절에 있다.</p>
        </div>
      </div>
    </section>
  );
}
