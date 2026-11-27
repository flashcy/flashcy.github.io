/* 원문 그림과 같은 흰 바탕·색 이름표 양식으로 그린 설명 그림 두 개.
   좌표는 렌더링 때 계산하므로 수치를 바꾸면 그림도 함께 바뀐다.
   좁은 화면에서도 읽히도록 그림 안의 글자는 짧게 두고, 정의와 공식은 그림 밖(HTML)에 둔다. */

import s from './spa-int.module.css';

const GOLD = '#c99a06';
const GOLD_LIGHT = '#d9b443';
const PURPLE = '#4b2a8a';
const MAGENTA = '#d6247a';
const GREEN = '#2e9e3e';
const RED = '#d8432b';
const INK = '#333';
const MUTED = '#8a8a8a';
const FONT = 'Pretendard, "Noto Sans KR", "Malgun Gothic", system-ui, sans-serif';

const f2 = (v: number) => v.toFixed(1);

/* ---------- 가우시안 하나의 밀도와 등위면 λ = 0.3 ---------- */
export function DensityProfile() {
  const W = 560, H = 300;
  const L = 44, R = 540, T = 30, B = 246;
  const xmin = -3, xmax = 3;
  const X = (x: number) => L + ((x - xmin) / (xmax - xmin)) * (R - L);
  const Y = (y: number) => B - (y / 1.08) * (B - T);
  const curve = (a: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 240; i++) {
      const x = xmin + ((xmax - xmin) * i) / 240;
      pts.push(`${f2(X(x))},${f2(Y(a * Math.exp(-(x * x) / 2)))}`);
    }
    return 'M' + pts.join(' L');
  };
  const lam = 0.3;
  const cross = (a: number) => Math.sqrt(2 * Math.log(a / lam));
  const c1 = cross(1); // ≈ 1.55
  const c05 = cross(0.5); // ≈ 1.01
  const fs = 15;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="법선 방향 거리에 따른 가우시안 하나의 밀도와 등위면 λ = 0.3" style={{ width: '100%', height: 'auto', fontFamily: FONT }}>
      <defs>
        <marker id="dpArrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0,1 L9,5 L0,9 z" fill={INK} />
        </marker>
      </defs>
      <rect x="0" y="0" width={W} height={H} fill="#fff" />
      {/* 축 */}
      <line x1={L} y1={B} x2={R} y2={B} stroke={INK} strokeWidth="1.2" />
      <line x1={L} y1={B} x2={L} y2={T - 6} stroke={INK} strokeWidth="1.2" />
      {[0, 0.3, 1].map((v) => (
        <g key={v}>
          <line x1={L - 4} y1={Y(v)} x2={L} y2={Y(v)} stroke={INK} />
          <text x={L - 7} y={Y(v) + 5} fontSize={fs - 1} textAnchor="end" fill={INK}>{v}</text>
        </g>
      ))}
      {[-3, -2, -1, 0, 1, 2, 3].map((v) => (
        <g key={v}>
          <line x1={X(v)} y1={B} x2={X(v)} y2={B + 4} stroke={INK} />
          <text x={X(v)} y={B + 20} fontSize={fs - 1} textAnchor="middle" fill={INK}>{v === 0 ? '0' : `${v}s`}</text>
        </g>
      ))}
      <text x={(L + R) / 2} y={H - 6} fontSize={fs - 1} textAnchor="middle" fill={INK}>중심 평면에서 법선 방향으로 잰 거리</text>
      <text x={L + 6} y={T - 10} fontSize={fs - 1} fill={INK}>밀도</text>
      <text x={R} y={T - 10} fontSize={fs - 1} textAnchor="end" fill={MUTED}>카메라 쪽 →</text>

      {/* 중심 평면 */}
      <line x1={X(0)} y1={B} x2={X(0)} y2={T + 4} stroke={MUTED} strokeDasharray="3 3" />
      <text x={X(0)} y={T - 10} fontSize={fs - 1} textAnchor="middle" fill={MUTED}>중심 평면</text>

      {/* λ */}
      <line x1={L} y1={Y(lam)} x2={R} y2={Y(lam)} stroke={PURPLE} strokeWidth="1.4" strokeDasharray="6 4" />
      <text x={L + 6} y={Y(lam) - 7} fontSize={fs} fill={PURPLE}>λ = 0.3</text>

      {/* 밀도 곡선 */}
      <path d={curve(1)} fill="none" stroke={GOLD} strokeWidth="2.6" />
      <path d={curve(0.5)} fill="none" stroke={GOLD_LIGHT} strokeWidth="2.6" strokeDasharray="7 4" />
      <text x={X(-0.9)} y={Y(0.95)} fontSize={fs} textAnchor="end" fill={GOLD}>α = 1</text>
      <text x={X(0)} y={Y(0.42)} fontSize={fs} textAnchor="middle" fill="#a88516">α = 0.5</text>

      {/* 카메라 반대쪽 교점 (추출에 쓰지 않음) */}
      <circle cx={X(-c1)} cy={Y(lam)} r="4.5" fill="#fff" stroke={PURPLE} strokeWidth="1.6" />
      <circle cx={X(-c05)} cy={Y(lam)} r="4.5" fill="#fff" stroke={PURPLE} strokeWidth="1.6" />

      {/* 중심 평면에서 추출되는 점까지의 거리 */}
      {[
        { c: c05, y: Y(0.16), col: '#a88516' },
        { c: c1, y: Y(0.05), col: GOLD },
      ].map(({ c, y, col }) => (
        <g key={c}>
          <line x1={X(c)} y1={Y(lam)} x2={X(c)} y2={y} stroke={PURPLE} strokeWidth="1" strokeDasharray="2 3" />
          <line x1={X(0) + 2} y1={y} x2={X(c) - 2} y2={y} stroke={col} strokeWidth="1.6" markerStart="url(#dpArrow)" markerEnd="url(#dpArrow)" />
          <rect x={(X(0) + X(c)) / 2 - 22} y={y - 10} width="44" height="17" fill="#fff" />
          <text x={(X(0) + X(c)) / 2} y={y + 4} fontSize={fs - 1} textAnchor="middle" fill={col}>{c.toFixed(2)}s</text>
        </g>
      ))}

      {/* 추출되는 점 */}
      <circle cx={X(c05)} cy={Y(lam)} r="5" fill={MAGENTA} opacity="0.5" />
      <circle cx={X(c1)} cy={Y(lam)} r="6" fill={MAGENTA} />
      <line x1={X(c1) + 5} y1={Y(lam) - 5} x2={X(2.05) - 4} y2={Y(0.62) + 5} stroke={MAGENTA} strokeWidth="1" />
      <text x={X(2.05)} y={Y(0.62)} fontSize={fs} fill={MAGENTA}>추출되는 점</text>
    </svg>
  );
}

/* ---------- 구 둘레 지표: 단면 모식도 ---------- */
export function SphereMetricsDiagram() {
  const W = 360, H = 340;
  const cx = 180, cy = 170, r = 108, tau = 11, roi = r * 1.4;
  const deg = (a: number) => (a * Math.PI) / 180;
  const pt = (a: number, rad: number) => [cx + rad * Math.cos(deg(a)), cy - rad * Math.sin(deg(a))];
  // 결정적인 작은 흔들림 (0 이상 1 미만)
  const jit = (i: number) => {
    const v = Math.sin(i * 12.9898) * 43758.5453;
    return v - Math.floor(v);
  };

  // 겉면: 정답 구 표면에서 τ 안 (구멍 구간 20°–62°는 비움)
  const good: number[][] = [];
  for (let a = -180; a < 180; a += 7) {
    if (a > 20 && a < 62) continue;
    good.push(pt(a, r + (jit(a + 200) - 0.5) * tau * 1.4));
  }
  // 안쪽 면: 겉면 아래에 겹쳐 생긴 면 + 겉면이 빠진 구간에서 안쪽으로 파인 면
  const inner: number[][] = [];
  for (let a = 100; a <= 196; a += 7) inner.push(pt(a, r - 32 + (jit(a + 3) - 0.5) * 6));
  for (let a = 25; a <= 58; a += 6) inner.push(pt(a, r - 22 - 10 * Math.sin(deg(((a - 22) / 38) * 180)) + (jit(a + 9) - 0.5) * 4));
  // 정답 구 표면보다 τ를 넘게 바깥쪽인 점 (드묾)
  const outside: number[][] = [pt(-96, r + 26)];
  // 구 둘레 밖 (계산에서 뺌)
  const excluded: number[][] = [pt(-62, roi + 10), pt(-50, roi + 14), pt(-38, roi + 9)];
  // 메시 점이 τ 안에 없는 정답 구 표면 점
  const missed: number[][] = [];
  for (let a = 28; a <= 56; a += 7) missed.push(pt(a, r));

  const ring = (rad: number) => `M${cx + rad},${cy} A${rad},${rad} 0 1,0 ${cx - rad},${cy} A${rad},${rad} 0 1,0 ${cx + rad},${cy}`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="정답 구 단면과 허용 거리 τ 띠, 메시 점의 분류" style={{ width: '100%', height: 'auto', fontFamily: FONT }}>
      <rect x="0" y="0" width={W} height={H} fill="#fff" />
      <circle cx={cx} cy={cy} r={roi} fill="none" stroke={MUTED} strokeDasharray="5 4" />
      <text x={cx} y={cy - roi - 6} fontSize="14" textAnchor="middle" fill={MUTED}>구 둘레 (중심에서 7 cm)</text>
      <path d={ring(r + tau) + ' ' + ring(r - tau)} fill={GREEN} fillOpacity="0.14" fillRule="evenodd" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={INK} strokeWidth="1.6" />
      <text x={cx + 8} y={cy + 4} fontSize="14" textAnchor="middle" fill={INK}>정답 구</text>

      {good.map(([x, y], i) => <circle key={'g' + i} cx={x} cy={y} r="3.8" fill={GREEN} />)}
      {inner.map(([x, y], i) => <circle key={'i' + i} cx={x} cy={y} r="3.8" fill={RED} />)}
      {outside.map(([x, y], i) => <circle key={'o' + i} cx={x} cy={y} r="3.8" fill={MUTED} />)}
      {excluded.map(([x, y], i) => <circle key={'e' + i} cx={x} cy={y} r="3.4" fill="none" stroke={MUTED} strokeWidth="1.3" />)}
      {missed.map(([x, y], i) => <rect key={'m' + i} x={x - 3.8} y={y - 3.8} width="7.6" height="7.6" fill="#fff" stroke={INK} strokeWidth="1.5" />)}

      {(() => {
        const [x1, y1] = pt(-118, r - tau), [x2, y2] = pt(-118, r + tau);
        const [tx, ty] = pt(-118, r + tau + 16);
        return (
          <g>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={GREEN} strokeWidth="1.8" />
            <text x={tx} y={ty + 5} fontSize="15" textAnchor="middle" fill={GREEN}>±τ</text>
          </g>
        );
      })()}
    </svg>
  );
}

/* 설명 그림 옆에 두는 범례 (HTML이라 좁은 화면에서도 글자 크기가 유지된다) */
export function SphereMetricsLegend() {
  return (
    <ul className={s.legend}>
      <li><i style={{ background: GREEN }} />정답 구 표면에서 τ 안의 메시 점</li>
      <li><i style={{ background: RED }} />정답 구 표면보다 τ를 넘게 안쪽인 메시 점</li>
      <li><i style={{ background: MUTED }} />정답 구 표면보다 τ를 넘게 바깥쪽인 메시 점</li>
      <li><i className={s.legendSquare} />τ 안에 메시 점이 하나도 없는 정답 구 표면 점</li>
      <li><i className={s.legendRing} />구 둘레 밖의 메시 점 (정확도·안쪽 면 비율에서 뺌)</li>
    </ul>
  );
}

/* 개선 방법의 다섯 단계 (팀 보고서). 단계 막대와 같은 화살표 모양의 정적 그림. */
const PIPE = [
  { name: '흰색 형상 입력', role: '메시 형상', shape: true },
  { name: 'visual hull', role: '색 계산용' },
  { name: '환경 3DGS', role: '색 계산용' },
  { name: '환경 맵과 굴절', role: '색 계산' },
  { name: '출력에 반영', role: '가우시안 색·텍스처' },
];
export function MethodPipeline() {
  return (
    <ol className={s.pipeline} aria-label="개선 방법의 다섯 단계">
      {PIPE.map((p) => (
        <li key={p.name} className={p.shape ? s.pipeShape : undefined}>
          <b>{p.name}</b>
          <span>{p.role}</span>
        </li>
      ))}
    </ol>
  );
}
