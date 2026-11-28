import s from '@/components/spa-int/spa-int.module.css';
import Fig from '@/components/spa-int/Fig';
import MathText from '@/components/spa-int/MathText';

const P = '/assets/spa-int/paper';

function Claim({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className={s.claim}>
      <h3>{title}</h3>
      {children}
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
          <p>3D 모델에서 그린 이미지가 같은 각도의 실제 사진과 얼마나 비슷한지 비교합니다. PSNR은 픽셀 값의 차이, SSIM은 이미지 구조의 유사성, LPIPS는 사람이 느끼는 시각적 차이에 가까운 지표입니다. 표의 화살표가 더 좋은 방향을 나타냅니다.</p>

          <Claim title="추출 방법에 따른 렌더링 품질">
            <p>같은 표면 정렬 정규화에서 꼭짓점을 약 100만 개로 맞추고 추출 방법을 비교합니다. SuGaR는 시험한 세 등위면 값 모두에서 두 비교 방법보다 앞섭니다. 기본값에서 PSNR은 24.87 dB로 Marching Cubes의 23.91 dB, 가우시안 중심을 사용한 Poisson 재구성의 23.76 dB보다 높습니다.</p>
            <Fig
              narrow
              src={`${P}/table2.png`}
              width={924}
              height={348}
              alt="등위면 값 0.1, 0.3, 0.5에서 SuGaR, Marching Cubes, 가우시안 중심 기반 Poisson 재구성 비교"
              caption={<><b>Table 2.</b> Mip-NeRF 360 평균입니다. Surface level은 등위면 값 <MathText>λ</MathText>를 뜻합니다.</>}
            />
          </Claim>

          <Claim title="다른 방법과의 렌더링 비교">
            <p>
              Mip-NeRF 360의 실내 장면에서 SuGaR의 PSNR은 2,000회 정제 시 26.29 dB, 7,000회 시 28.73 dB입니다. 실내 메시 기반 비교 방법인 BakedSDF는 27.06 dB입니다. 15,000회 모델은 전체 평균 지표에서 Instant-NGP와 Plenoxels에 앞서고, 3DGS와 Mip-NeRF 360에 뒤처집니다.
            </p>
            <Fig
              src={`${P}/table1.png`}
              width={1600}
              height={739}
              alt="Mip-NeRF 360의 실내, 실외, 전체 장면 렌더링 품질 비교"
              caption={<><b>Table 1.</b> R-SuGaR-2K·7K·15K는 결합 정제를 각각 2,000회·7,000회·15,000회 적용한 모델입니다. 빨강, 주황, 노랑 순으로 상위 점수를 표시합니다.</>}
            />
            <p>
              Tanks&amp;Temples에서는 R-SuGaR-15K의 SSIM과 LPIPS가 3DGS에 이어 두 번째입니다. DeepBlending에서는 3DGS와 PSNR이 29.41 dB로 같고, SSIM과 LPIPS에서는 3DGS가 앞섭니다.
            </p>
            <Fig caption={<><b>Table 4–5.</b> 두 데이터셋의 렌더링 품질을 비교합니다.</>}>
              <div className={s.pair}>
                <div>
                  <span>Tanks&amp;Temples</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${P}/table4.png`} alt="Tanks &amp; Temples 렌더링 지표" width={896} height={506} loading="lazy" />
                </div>
                <div>
                  <span>DeepBlending</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${P}/table5.png`} alt="DeepBlending 렌더링 지표" width={896} height={507} loading="lazy" />
                </div>
              </div>
            </Fig>
          </Claim>

          <Claim title="메시에 붙인 가우시안과 UV 텍스처">
            <p>메시 표면에 2D 이미지를 입히는 UV 텍스처와 비교했습니다. 메시에 가우시안을 붙인 쪽의 PSNR이 꼭짓점 100만 개에서는 3.27 dB, 20만 개에서는 2.80 dB 높았습니다.</p>
            <Fig
              narrow
              src={`${P}/table3.png`}
              width={903}
              height={323}
              alt="꼭짓점 100만 개와 20만 개 메시에서 가우시안과 UV 텍스처의 렌더링 지표"
              caption={<><b>Table 3.</b> Mip-NeRF 360 평균입니다. 비교에 사용한 가우시안은 보는 방향에 관계없이 같은 색을 냅니다.</>}
            />
          </Claim>

          <Claim title="결합 정제 횟수와 렌더링 세부">
            <p>2,000회 정제한 모델에서도 장면의 주된 구조가 보입니다. 7,000회와 15,000회에서는 메시 해상도보다 가는 자전거 바퀴살도 표면에 붙인 가우시안으로 더 선명하게 렌더링됩니다.</p>
            <Fig
              src={`${P}/fig8.jpg`}
              width={1000}
              height={287}
              alt="결합 정제 2,000회, 7,000회, 15,000회에 따른 자전거 바퀴살의 렌더링 비교"
              caption={<><b>Fig. 8.</b> 왼쪽부터 2,000회, 7,000회, 15,000회 정제한 결과입니다. 삽입 그림에서 바퀴살을 비교할 수 있습니다.</>}
            />
          </Claim>

          <Claim title="단계별 처리 시간">
            <p>논문은 V100 GPU 한 장에서 표면 정렬까지 학습에 15–45분, 메시 추출에 5–10분, 결합 정제에 수 분에서 1시간이 걸렸다고 보고합니다.</p>
          </Claim>
        </div>
      </div>
    </section>
  );
}
