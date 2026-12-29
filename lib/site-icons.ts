import type { Metadata } from 'next';

/* 나무늘보 아이콘. icon 은 브라우저 탭, apple 은 휴대폰 홈 화면에 쓰인다.
   app/layout.tsx 의 기본 아이콘(Cy)은 /spa-int 가 그대로 쓰므로 바꾸지 않고,
   홈·프로젝트·/bk-conf 의 metadata 에서 이 값으로 덮어쓴다.
   홈 화면 아이콘은 투명한 곳이 검게 채워질 수 있어 흰 바탕으로 만들었다. */
export const siteIcons: Metadata['icons'] = {
  icon: { url: '/assets/favicon-sloth-64.png', type: 'image/png', sizes: '64x64' },
  apple: { url: '/assets/apple-touch-icon-sloth.png', sizes: '180x180' },
};
