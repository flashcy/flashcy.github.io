import type { Metadata } from 'next';
import { siteIcons } from '@/lib/site-icons';

/* 프로젝트 페이지 공통 탭 아이콘 */
export const metadata: Metadata = { icons: siteIcons };

export default function ProjectsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
