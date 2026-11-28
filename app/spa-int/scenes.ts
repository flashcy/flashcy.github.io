import type { CompareScene } from '@/components/spa-int/CompareViewer';

/* 개선 전·후 비교 뷰어의 장면 목록. F-score는 정답 구와 비교한 값(3 mm 기준, 이 페이지를 만들며 잰 값). 2·5 mm 값은 형상 측정 표에 있다. */
const A = '/assets/spa-int';
const synthCam = { target: [0, 0, 0.8], dist: 0.5, pitchDeg: 24, yawDeg: -90, minDist: 0.22, maxDist: 1.4 };

export const COMPARE_SCENES: CompareScene[] = [
  {
    id: 'wine',
    tab: 'Wineglass',
    title: '실제 장면 · NeRFBK 와인잔',
    video: `${A}/video/wine.mp4`,
    poster: `${A}/video/wine.jpg`,
    videoNote: '와인잔 사진 100장을 파일 번호 순서로 이은 영상입니다. 촬영한 카메라가 잔 둘레를 도는 경로를 그대로 보여 줍니다.',
    base: `${A}/compare/wine`,
    camera: { target: [0, 0, 0.1], dist: 0.42, pitchDeg: 14, yawDeg: -90, minDist: 0.18, maxDist: 1.2 },
    stats: '형상 수치는 재지 않았습니다(정답 형상 없이 눈으로만 비교)',
  },
  {
    id: 'garden',
    tab: 'Syn · Garden',
    title: '합성 장면 · 정원',
    video: `${A}/video/garden.mp4`,
    poster: `${A}/video/garden.jpg`,
    videoNote: '학습에 쓴 Blender 장면(조건 B, 유리 구슬)을, 테이블 중심을 도는 카메라로 다시 렌더링한 영상입니다.',
    base: `${A}/compare/garden`,
    camera: synthCam,
    stats: '구 F-score(3 mm 기준): 유리 구슬 79.0%, 개선 후 99.8%, 불투명 구 97.9%',
  },
  {
    id: 'indoor',
    tab: 'Syn · Indoor',
    title: '합성 장면 · 실내',
    video: `${A}/video/indoor.mp4`,
    poster: `${A}/video/indoor.jpg`,
    videoNote: '학습에 쓴 Blender 장면(조건 B, 유리 구슬)을, 테이블 중심을 도는 카메라로 다시 렌더링한 영상입니다.',
    base: `${A}/compare/indoor`,
    camera: synthCam,
    stats: '구 F-score(3 mm 기준): 유리 구슬 90.5%, 개선 후 98.4%, 불투명 구 95.0%',
  },
  {
    id: 'urban',
    tab: 'Syn · Urban',
    title: '합성 장면 · 도심',
    video: `${A}/video/urban.mp4`,
    poster: `${A}/video/urban.jpg`,
    videoNote: '학습에 쓴 Blender 장면(조건 B, 유리 구슬)을, 테이블 중심을 도는 카메라로 다시 렌더링한 영상입니다.',
    base: `${A}/compare/urban`,
    camera: synthCam,
    stats: '구 F-score(3 mm 기준): 유리 구슬 87.8%, 개선 후 89.9%, 불투명 구 99.3%',
  },
  {
    id: 'checker',
    tab: 'Syn · Checker',
    title: '합성 장면 · 체크무늬 방',
    video: `${A}/video/checker.mp4`,
    poster: `${A}/video/checker.jpg`,
    videoNote: '학습에 쓴 Blender 장면(조건 B, 유리 구슬)을, 테이블 중심을 도는 카메라로 다시 렌더링한 영상입니다.',
    base: `${A}/compare/checker`,
    camera: synthCam,
    stats: '구 F-score(3 mm 기준): 유리 구슬 14.8%, 개선 후 64.2%, 불투명 구 50.0% (유리 구슬 메시의 정합이 불확실)',
  },
];
