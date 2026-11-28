import type { CompareScene } from '@/components/spa-int/CompareViewer';

const A = '/assets/spa-int';
const synthCam = { target: [0, 0, 0.8], dist: 0.5, pitchDeg: 24, yawDeg: -90, minDist: 0.22, maxDist: 1.4 };

export const COMPARE_SCENES: CompareScene[] = [
  {
    id: 'wine',
    tab: '와인잔',
    title: '실제 장면 · NeRFBK 와인잔',
    video: `${A}/video/wine.mp4`,
    poster: `${A}/video/wine.jpg`,
    base: `${A}/compare/wine`,
    camera: { target: [0, 0, 0.1], dist: 0.42, pitchDeg: 14, yawDeg: -90, minDist: 0.18, maxDist: 1.2 },
  },
  {
    id: 'garden',
    tab: '정원',
    title: '합성 장면 · 정원',
    video: `${A}/video/garden.mp4`,
    poster: `${A}/video/garden.jpg`,
    base: `${A}/compare/garden`,
    camera: synthCam,
  },
  {
    id: 'indoor',
    tab: '실내',
    title: '합성 장면 · 실내',
    video: `${A}/video/indoor.mp4`,
    poster: `${A}/video/indoor.jpg`,
    base: `${A}/compare/indoor`,
    camera: synthCam,
  },
  {
    id: 'urban',
    tab: '도심',
    title: '합성 장면 · 도심',
    video: `${A}/video/urban.mp4`,
    poster: `${A}/video/urban.jpg`,
    base: `${A}/compare/urban`,
    camera: synthCam,
  },
  {
    id: 'checker',
    tab: '체크무늬 방',
    title: '합성 장면 · 체크무늬 방',
    video: `${A}/video/checker.mp4`,
    poster: `${A}/video/checker.jpg`,
    base: `${A}/compare/checker`,
    camera: synthCam,
  },
];
