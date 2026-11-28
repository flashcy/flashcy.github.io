'use client';

import { useEffect, useRef, useState } from 'react';
import s from './spa-int.module.css';

/* 개선 전·후 메시 비교 뷰어.
   - 왼쪽 위 폴더 탭과 좌우 화살표로 장면을 고른다.
   - 위: 원래 장면 영상, 아래: 한 캔버스를 반으로 나눠 개선 전·후 메시를 같은 카메라로 그린다.
   - 조작: 좌우 드래그 = 장면 위쪽 축 기준 회전, 상하 드래그 = 내려다보는 각도, 휠 = 확대·축소. */

export type CompareScene = {
  id: string;
  tab: string;
  title: string;
  video: string;
  poster: string;
  base: string;
  camera: { target: number[]; dist: number; pitchDeg: number; yawDeg: number; minDist: number; maxDist: number };
};

const DEG = Math.PI / 180;

export default function CompareViewer({ scenes }: { scenes: CompareScene[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const apiRef = useRef<{
    setScene: (cfg: unknown) => Promise<void>;
    setColor: (on: boolean) => void;
    resetView: () => void;
    destroy: () => void;
  } | null>(null);
  const [idx, setIdx] = useState(0);
  const [color, setColor] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);
  const sc = scenes[idx];

  useEffect(() => {
    let cancelled = false;
    import('@/lib/spa-int/viewer').then((mod) => {
      if (cancelled || !canvasRef.current) return;
      apiRef.current = mod.createCompareViewer(canvasRef.current, {
        onLoading: (b: boolean) => setLoading(b),
        onReady: () => setError(''),
        onError: (e: Error) => setError(e.message),
      });
      setReady(true);
    });
    return () => {
      cancelled = true;
      apiRef.current?.destroy();
      apiRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!ready || !apiRef.current) return;
    const c = sc.camera;
    apiRef.current.setScene({
      base: sc.base,
      camera: {
        target: c.target,
        dist: c.dist,
        pitch: c.pitchDeg * DEG,
        yaw: c.yawDeg * DEG,
        minDist: c.minDist,
        maxDist: c.maxDist,
      },
    });
    apiRef.current.setColor(color);
    videoRef.current?.load();
    videoRef.current?.play()?.catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, ready]);

  const go = (k: number) => setIdx((k + scenes.length) % scenes.length);

  return (
    <div
      className={s.compare}
      tabIndex={0}
      aria-label="개선 전·후 메시 비교"
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') { go(idx - 1); e.preventDefault(); }
        if (e.key === 'ArrowRight') { go(idx + 1); e.preventDefault(); }
      }}
    >
      <div className={s.folderTabs} role="tablist" aria-label="장면 고르기">
        {scenes.map((x, i) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            aria-selected={i === idx}
            className={i === idx ? s.isOn : undefined}
            onClick={() => setIdx(i)}
          >
            {x.tab}
          </button>
        ))}
      </div>

      <div className={s.folderBody}>
        <div className={s.videoRow}>
          <button type="button" className={`mv-arrow ${s.blockPrev}`} aria-label="이전 장면" onClick={() => go(idx - 1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M15.4 7.4 14 6l-6 6 6 6 1.4-1.4-4.6-4.6z" /></svg>
          </button>
          <button type="button" className={`mv-arrow ${s.blockNext}`} aria-label="다음 장면" onClick={() => go(idx + 1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8.6 16.6 10 18l6-6-6-6-1.4 1.4 4.6 4.6z" /></svg>
          </button>
          <div className={s.videoWrap}>
            <video
              ref={videoRef}
              className={s.sceneVideo}
              src={sc.video}
              poster={sc.poster}
              muted
              loop
              playsInline
              autoPlay
              preload="metadata"
              aria-label={`${sc.title} 원래 장면 영상`}
            />
            <span className="mv-badge">입력 장면</span>
          </div>
        </div>

        <div className={s.splitStage}>
          <canvas ref={canvasRef} className="mv-canvas" aria-label="왼쪽 개선 전, 오른쪽 개선 후 메시" />
          <span className={`mv-badge ${s.leftBadge}`}>개선 전 · SuGaR</span>
          <span className={`mv-badge ${s.rightBadge}`}>개선 후</span>
          <div className={s.splitLine} aria-hidden="true" />
          <div className="mv-loading" hidden={!loading && !error}>
            {error ? `메시를 불러오지 못했습니다: ${error}` : '메시를 불러오는 중…'}
          </div>
        </div>

        <div className={s.compareBar}>
          <div className={s.surfaceCtl}>
            <span id="spa-surface-label">메시 표면</span>
            <div className={s.seg} role="radiogroup" aria-labelledby="spa-surface-label">
              {[
                { on: true, label: '색 입힘' },
                { on: false, label: '회색' },
              ].map((o) => (
                <button
                  key={o.label}
                  type="button"
                  role="radio"
                  aria-checked={color === o.on}
                  className={color === o.on ? s.isOn : undefined}
                  onClick={() => {
                    setColor(o.on);
                    apiRef.current?.setColor(o.on);
                  }}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
          <div className="mv-dots" role="tablist" aria-label="장면">
            {scenes.map((x, i) => (
              <button
                key={x.id}
                type="button"
                role="tab"
                aria-selected={i === idx}
                aria-label={x.title}
                title={x.title}
                className={`mv-dot${i === idx ? ' is-on' : ''}`}
                onClick={() => setIdx(i)}
              />
            ))}
            <span className={s.count}>{idx + 1} / {scenes.length}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
