import type { Metadata } from 'next';

/* 나무늘보 탭 아이콘.
   app/layout.tsx 의 기본 아이콘(Cy)은 /spa-int 가 그대로 쓰므로 바꾸지 않고,
   홈·프로젝트·/bk-conf 의 metadata 에서 이 값으로 덮어쓴다.
   icons 는 통째로 교체되므로 휴대폰 홈 화면용 apple 아이콘도 함께 적어 둔다. */
export const siteIcons: Metadata['icons'] = {
  icon: { url: '/assets/favicon-sloth-64.png', type: 'image/png', sizes: '64x64' },
  apple: { url: '/assets/apple-touch-icon.png', sizes: '180x180' },
};
