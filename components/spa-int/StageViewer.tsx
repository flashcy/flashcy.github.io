'use client';

import { useEffect, useRef, useState } from 'react';
import s from './spa-int.module.css';

/* 점 → 가우시안 → 회색 메시 → 색 입힌 메시를 서서히 바꿔 보여 주는 WebGL 뷰어.
   렌더러는 lib/spa-int/viewer.js 에 있고, 마운트 후에 동적 import 한다. */

type Tab = { label: string; note: string };

export default function StageViewer({ base, tabs }: { base: string; tabs: Tab[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const apiRef = useRef<{ setStage: (i: number) => void; setPlaying: (p: boolean) => void; destroy: () => void } | null>(null);
  const [stage, setStage] = useState(0);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    let cancelled = false;
    import('@/lib/spa-int/viewer').then((mod) => {
      if (cancelled || !canvasRef.current) return;
      apiRef.current = mod.createStageViewer(canvasRef.current, {
        base,
        onStage: (i: number) => setStage(i),
        onReady: () => setState('ready'),
        onError: (e: Error) => {
          setState('error');
          setError(e.message);
        },
      });
    });
    return () => {
      cancelled = true;
      apiRef.current?.destroy();
      apiRef.current = null;
    };
  }, [base]);

  return (
    <div className={s.stageViewer}>
      <div className="mv-stage">
        <canvas ref={canvasRef} className="mv-canvas" aria-label="SuGaR 결과를 네 가지 모습으로 바꿔 보여 주는 3D 뷰어" />
        <span className="mv-badge">{tabs[stage]?.label}</span>
        <div className="mv-loading" hidden={state === 'ready'}>
          {state === 'error' ? `뷰어를 불러오지 못했습니다: ${error}` : '장면을 불러오는 중…'}
        </div>
      </div>

      <div className={s.stageBar}>
        <ol className={s.stageTabs} role="tablist" aria-label="보기 단계">
          {tabs.map((t, i) => (
            <li key={t.label}>
              <button
                type="button"
                role="tab"
                aria-selected={i === stage}
                className={i === stage ? s.isOn : undefined}
                onClick={() => apiRef.current?.setStage(i)}
              >
                {t.label}
              </button>
              {i < tabs.length - 1 && <span className={s.stageArrow} aria-hidden="true">›</span>}
            </li>
          ))}
        </ol>
        <button
          type="button"
          className="mv-btn"
          aria-label={playing ? '자동 진행 멈추기' : '자동 진행 다시 시작'}
          title={playing ? '자동 진행 멈추기' : '자동 진행 다시 시작'}
          onClick={() => {
            const p = !playing;
            setPlaying(p);
            apiRef.current?.setPlaying(p);
          }}
        >
          {playing ? (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 5h3v14H7zM14 5h3v14h-3z" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z" /></svg>
          )}
        </button>
      </div>
      <p className={s.stageNote} aria-live="polite">{tabs[stage]?.note}</p>
    </div>
  );
}
