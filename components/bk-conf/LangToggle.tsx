'use client';

import { useEffect, useRef, useState } from 'react';
import { LANGS, type Lang } from '@/lib/bk-conf/i18n';
import s from './bk-conf.module.css';

/* 밝게/어둡게 버튼 바로 위에 같은 모양으로 놓는 언어 버튼. 누르면 세 언어가 펼쳐진다. */
export default function LangToggle({ lang, label, onChange }: { lang: Lang; label: string; onChange: (l: Lang) => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const cur = LANGS.find((l) => l.id === lang)!;

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  return (
    <div className={s.lang} ref={box}>
      {open && (
        <div className={s.langMenu} role="group" aria-label={label}>
          {LANGS.map((l) => (
            <button
              key={l.id}
              type="button"
              lang={l.tag}
              aria-pressed={l.id === lang}
              onClick={() => { onChange(l.id); setOpen(false); button.current?.focus(); }}
            >
              {l.name}
            </button>
          ))}
        </div>
      )}
      <button
        ref={button}
        type="button"
        className={s.langBtn}
        lang={cur.tag}
        aria-expanded={open}
        aria-label={`${label}: ${cur.name}`}
        title={label}
        onClick={() => setOpen((o) => !o)}
      >
        {cur.short}
      </button>
    </div>
  );
}
