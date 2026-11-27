import s from '@/components/spa-int/spa-int.module.css';
import Fig from '@/components/spa-int/Fig';

const P = '/assets/spa-int/paper';

function Claim({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className={s.claim}>
      <h4>{title}</h4>
      {children}
    </div>
  );
}

function Verdict({ children }: { children: React.ReactNode }) {
  return (
    <p className={s.verdict}>
      <b>우리 판단</b>
      {children}
    </p>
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
            원문의 주요 주장마다 근거가 된 원문의 표와 그림을 싣고, 그 아래에 근거가 보여 주는 것과 우리 판단을 적었다.
            원문 표의 칸 색은 순위 표시다(빨강이 가장 좋고 주황, 노랑 순). R-SuGaR-NK는 결합 정제를 N×1,000회 한 SuGaR다.
            원문 표의 SuGaR 점수(Table 3의 UV 행 제외)는 메시에 붙인 가우시안을 렌더링한 이미지에서 잰 값이라, 메시 형상의 정확도를 직접 재지는 않는다.
          </p>

          <Claim title="SuGaR의 추출 방법이 Marching Cubes보다 낫다">
            <Fig
              narrow
              src={`${P}/table2.png`}
              alt="원문 Table 2: 메시 추출 방법 비교"
              caption={<><b>원문 Table 2.</b> Mip-NeRF 360 평균. 표면 정렬 정규화는 모두 같게 두고 메시 추출 방법만 바꿨다. 모든 메시의 꼭짓점은 약 100만 개로 맞췄다. Surface level은 등위면 값 λ이고, Poisson (centers)는 가우시안 중심을 점군으로 써서 Poisson 재구성을 한 것이다.</>}
            />
            <ul>
              <li>SuGaR의 추출 방법은 λ = 0.1, 0.3, 0.5 모두 Marching Cubes와 Poisson (centers)보다 세 지표가 다 좋다.</li>
              <li>λ = 0.3 행(24.87 / 0.776 / 0.304)은 Table 1의 R-SuGaR-2K 평균과 같다. 그래서 이 비교는 결합 정제 2,000회 뒤의 렌더링으로 보인다(우리 추론).</li>
            </ul>
            <Verdict>렌더링 품질로 본 추출 방법의 순위는 조건을 맞춘 비교라 믿을 만하다. 메시 자체가 깨끗한지는 &ldquo;문제와 가정&rdquo; 절의 원문 Fig. 3 한 장으로만 보인다. 표면 정렬 정규화를 뺀 경우의 수치는 없다.</Verdict>
          </Claim>

          <Claim title="메시를 쓰는 방법 중 렌더링 품질이 가장 좋고, Instant-NGP·Plenoxels보다도 좋다">
            <Fig
              src={`${P}/table1.png`}
              alt="원문 Table 1: Mip-NeRF 360 렌더링 품질"
              caption={<><b>원문 Table 1.</b> Mip-NeRF 360 데이터셋의 렌더링 품질. 위쪽은 메시를 쓰지 않는 방법(SuGaR만 예외), 아래쪽은 메시를 쓰는 방법이다. 칸의 &lsquo;–&rsquo;는 값이 없는 곳이다.</>}
            />
            <ul>
              <li>메시를 쓰는 방법끼리 보면, R-SuGaR-7K와 15K는 BakedSDF(실내), Mobile-NeRF(실외), NeRFMeshing(PSNR)보다 값이 있는 칸에서 모두 좋다.</li>
              <li>R-SuGaR-2K는 실내에서 BakedSDF보다 PSNR과 LPIPS가 나쁘다.</li>
              <li>비교 범위는 방법마다 다르다. BakedSDF는 실내 값만, Mobile-NeRF는 실외 값만, NeRFMeshing은 PSNR만 있다.</li>
              <li>메시를 쓰지 않는 방법과 보면, R-SuGaR-15K는 3DGS와 Mip-NeRF360보다 세 지표 모두 나쁘고, INGP-Base·INGP-Big(Instant-NGP의 두 모델 크기)·Plenoxels보다 세 지표 모두 좋다.</li>
            </ul>
            <Verdict>&ldquo;메시를 쓰는 방법 중 최고&rdquo;는 결합 정제 7,000회 이상에서 맞다. 다만 비교 방법의 값이 비어 있는 칸이 많아, 같은 장면과 같은 지표로 모두 비교한 것은 아니다.</Verdict>
          </Claim>

          <Claim title="다른 데이터셋에서도 3DGS보다는 못하지만, 메시 없는 다른 방법보다는 좋다">
            <Fig
              caption={<><b>원문 Table 4와 Table 5.</b> 두 표의 설명문은 &ldquo;SuGaR는 메시에 의존하므로 3DGS만큼 좋지는 않지만, 메시를 복원하지 않는 다른 방법보다는 높다&rdquo;고 쓴다(우리 번역).</>}
            >
              <div className={s.pair}>
                <div>
                  <span>Table 4 · Tanks&amp;Temples</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${P}/table4.png`} alt="원문 Table 4: Tanks&Temples" loading="lazy" />
                </div>
                <div>
                  <span>Table 5 · DeepBlending</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${P}/table5.png`} alt="원문 Table 5: DeepBlending" loading="lazy" />
                </div>
              </div>
            </Fig>
            <ul>
              <li>Tanks&amp;Temples에서 R-SuGaR-15K는 3DGS보다 세 지표 모두 나쁘다. PSNR(21.58)은 Mip-NeRF360, INGP-Big, INGP-Base보다도 낮다. SSIM(0.795)과 LPIPS(0.219)는 3DGS를 뺀 모든 방법보다 좋다.</li>
              <li>DeepBlending에서 R-SuGaR-15K의 PSNR(29.41)은 3DGS와 같고, Mip-NeRF360(29.40)보다 0.01 높다. SSIM과 LPIPS는 3DGS와 Mip-NeRF360보다 나쁘다.</li>
            </ul>
            <Verdict>설명문은 지표를 가리지 않고 일반화했다. &ldquo;3DGS만큼 좋지 않다&rdquo;와 &ldquo;메시 없는 다른 방법보다 높다&rdquo;가 함께 맞는 칸은 Tanks&amp;Temples의 SSIM·LPIPS뿐이다. DeepBlending의 PSNR은 3DGS와 같아 &ldquo;3DGS만큼 좋지 않다&rdquo;가 맞지 않는다.</Verdict>
          </Claim>

          <Claim title="메시에 붙인 가우시안은 UV 텍스처보다 렌더링이 훨씬 좋다">
            <Fig
              narrow
              src={`${P}/table3.png`}
              alt="원문 Table 3: 메시에 붙인 가우시안과 UV 텍스처 비교"
              caption={<><b>원문 Table 3.</b> Mip-NeRF 360 평균. (3DGS) 행은 메시에 붙인 가우시안, (UV) 행은 학습 사진으로 따로 최적화한 UV 텍스처다. 공정한 비교를 위해 가우시안은 보는 방향과 무관한 색(구면 조화 0차 성분)만 썼다.</>}
            />
            <ul>
              <li>붙인 가우시안의 PSNR이 UV 텍스처보다 꼭짓점 100만 개 메시에서 3.27 dB, 20만 개 메시에서 2.80 dB 높다(우리 계산).</li>
              <li>UV 텍스처를 결합 정제 전의 메시에 입혔는지, 정제 후의 메시에 입혔는지는 원문에 없다.</li>
            </ul>
            <Verdict>붙인 가우시안의 이점은 크다. 다만 두 조건의 메시가 같은지 확인할 수 없어, 차이 전부를 텍스처 방식의 효과로 볼 수는 없다.</Verdict>
          </Claim>

          <Claim title="결합 정제는 2,000회면 대개 충분하다">
            <Fig
              src={`${P}/fig8.jpg`}
              alt="원문 Fig. 8: 결합 정제 반복 수에 따른 Bicycle 장면 렌더링"
              caption={<><b>원문 Fig. 8.</b> 결합 정제 2,000회(왼쪽), 7,000회(가운데), 15,000회(오른쪽)의 렌더링이다. 그림으로 보아 각 장의 왼쪽 위 상자는 빨간 상자 안(자전거 바퀴살)을 확대한 것이다.</>}
            />
            <ul>
              <li>원문은 추출한 메시가 좋은 초기값이라 2,000회로도 좋은 렌더링이 나온다고 설명한다. 반복을 늘리면 가우시안이 메시 해상도보다 가는 바퀴살 같은 형상까지 복원한다고 적는다.</li>
              <li>평균 PSNR은 반복을 늘릴수록 오른다(2K → 7K → 15K). Mip-NeRF 360 24.87 → 26.77 → 27.27, Tanks&amp;Temples 19.70 → 21.09 → 21.58, DeepBlending 27.31 → 29.30 → 29.41.</li>
              <li>R-SuGaR-2K의 PSNR은 Mip-NeRF 360 평균에서 INGP-Base(26.43)보다 낮고, 실내에서 BakedSDF(27.06)보다 낮다. 같은 Mip-NeRF 360 평균에서 SSIM은 2,000회에서도 INGP-Base·INGP-Big보다 좋고, LPIPS는 INGP-Base보다 좋다.</li>
            </ul>
            <Verdict>&ldquo;충분하다&rdquo;는 Fig. 8 같은 그림 비교로는 받아들일 만하다. Mip-NeRF 360 평균 PSNR로 INGP를, 실내 PSNR로 BakedSDF를 앞서려면 7,000회 이상이 필요하다. Tanks&amp;Temples에서는 15,000회도 INGP보다 PSNR이 낮다.</Verdict>
          </Claim>

          <Claim title="메시를 수 분 안에 얻는다 (신경 SDF 방법은 최소 24시간)">
            <ul>
              <li>원문이 보고한 시간(V100 한 장): 표면 정렬 정규화까지의 학습 15–45분, 메시 추출 5–10분, 결합 정제 수 분–1시간(Sec. 5.1).</li>
              <li>신경 SDF 방법의 &ldquo;최소 24시간&rdquo;은 저자들의 요약이고, BakedSDF는 48시간이라고 적는다(Sec. 1, 2). 같은 장비에서 잰 비교는 없다.</li>
            </ul>
            <Verdict>초록은 결합 정제까지 거친 편집 가능한 메시를 &ldquo;수 분 안에&rdquo; 얻는다고 쓴다. Sec. 5.1의 시간 가운데 &ldquo;수 분&rdquo;에 드는 것은 메시 추출(5–10분)뿐이다. 학습과 결합 정제까지 더하면 최대 약 2시간이다(우리 계산: 45 + 10 + 60분). 그래도 24–48시간과는 자릿수가 다르다.</Verdict>
          </Claim>

          <h3>원문이 재지 않은 것</h3>
          <ul>
            <li>메시 형상을 정답 형상과 비교한 값(예: Chamfer 거리)이 본문과 보충 자료 어디에도 없다.</li>
            <li>원문은 결합 정제가 메시를 더 정확하게 만든다고 쓰지만, 근거는 원문 Fig. 7 오른쪽의 정제 전후 메시 그림 한 장뿐이다(이 페이지에는 싣지 않았다).</li>
            <li>투명하거나 강하게 반사하는 물체를 따로 평가하지 않았다.</li>
          </ul>
          <p>우리 팀 실험은 메시 형상의 정량 평가와 투명 물체를 다룬다. 결과는 &ldquo;검토와 한계&rdquo; 절에 있다.</p>
        </div>
      </div>
    </section>
  );
}
