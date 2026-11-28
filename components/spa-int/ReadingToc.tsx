'use client';

import { useEffect, useRef, useState } from 'react';
import s from './spa-int.module.css';

export default function ReadingToc({
  entries,
  topNavId,
}: {
  entries: readonly (readonly [id: string, label: string])[];
  topNavId: string;
}) {
  const [visible, setVisible] = useState(false);
  const panel = useRef<HTMLDetailsElement>(null);
  const toggle = useRef<HTMLElement>(null);

  useEffect(() => {
    const topNav = document.getElementById(topNavId);
    if (!topNav) return;

    let frame = 0;
    let previous: boolean | undefined;

    const updateVisibility = () => {
      frame = 0;
      const passed = topNav.getBoundingClientRect().bottom <= 0;
      if (passed === previous) return;
      previous = passed;
      setVisible(passed);
      if (!passed && panel.current) panel.current.open = false;
    };

    function scheduleUpdate() {
      if (!frame) frame = window.requestAnimationFrame(updateVisibility);
    }

    updateVisibility();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      window.cancelAnimationFrame(frame);
    };
  }, [topNavId]);

  return (
    <details
      ref={panel}
      className={s.readingToc}
      hidden={!visible}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && event.currentTarget.open) {
          event.currentTarget.open = false;
          toggle.current?.focus();
        }
      }}
    >
      <summary ref={toggle}>
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
          <path d="M7 5h9M7 10h9M7 15h9M4 5h.01M4 10h.01M4 15h.01" />
        </svg>
        목차
      </summary>
      <nav aria-label="이동 목차">
        {entries.map(([id, label]) => (
          <a
            key={id}
            href={`#${id}`}
            onClick={() => {
              if (panel.current) panel.current.open = false;
            }}
          >
            {label}
          </a>
        ))}
      </nav>
    </details>
  );
}
