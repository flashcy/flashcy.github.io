import type { ReactNode } from 'react';
import s from './spa-int.module.css';

export default function MathText({ children }: { children: ReactNode }) {
  return <span className={s.math}>{children}</span>;
}
