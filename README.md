# flashcy.github.io

Chanyoung Kim — AI Researcher 개인 포트폴리오.
Next.js(App Router) 정적 사이트이며 GitHub Pages 로 배포된다.

> 2025-06 까지 이 저장소는 Jekyll 블로그였다.
> 그때 상태는 `blog-archive` 브랜치와 `blog-final` 태그에 남아 있다.

## 개발

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # 정적 사이트를 out/ 으로 내보낸다
```

Node 20.9 이상이 필요하다 (Next 16).

## 구조

```
app/
  layout.tsx      공통 head · nav · 테마 · 폰트
  globals.css     전체 스타일 (구 assets/style.css)
  page.tsx        홈
  projects/{capstone,ekc2024,paper-1,paper-2}/page.tsx
  bk-conf/page.tsx  BK 인정 학회 제출 일정 (단독 페이지, 다른 페이지에서 링크하지 않음)
components/       Nav · Footer · ThemeToggle · SiteEffects · Img
                  PieShare · ModeShare · ScreenSlider · MotionViewer · BibTeX
lib/
  motion-viewer.js    three.js 모션 뷰어 (paper-1 에서만 사용)
  image-sizes.json    이미지 크기표 — scripts/optimize-images.py 가 생성
  bk-conf/schedule.json  학회 일정 — scripts/bk-conf/build.py 가 엑셀에서 생성
  bk-conf/i18n.ts     학회 일정 페이지의 한국어·영어·중국어 표기
public/assets/    이미지 · 영상 · 모션 데이터 · CV
scripts/
  optimize-images.py  PNG/JPG → WebP 변환
  bk-conf/            학회 일정 엑셀 → 페이지 데이터 + A1 포스터 PDF
```

## 이미지 추가할 때

GitHub Pages 는 정적 파일만 서빙하므로 `next/image` 의 런타임 최적화를 쓸 수 없다.
대신 커밋 전에 한 번 변환해 둔다.

```bash
python scripts/optimize-images.py --dry   # 무엇이 바뀌는지 확인
python scripts/optimize-images.py         # 변환 + 참조 수정 + 크기표 갱신
```

`public/assets` 의 PNG/JPG 를 WebP 로 바꾸고, 페이지·CSS 의 경로와
`lib/image-sizes.json` 을 함께 고친다. 파비콘 3종은 PNG 로 남긴다.

## BK 학회 일정 고칠 때

내용은 모두 `public/assets/bk-conf/` 의 엑셀에 있다. 파일 이름 끝의 날짜(`_YYYYMMDD`)가 가장 늦은
엑셀을 쓴다. 엑셀을 고치거나 새 날짜로 저장한 뒤 한 번 돌리면 페이지 데이터와 포스터가 함께 바뀐다.

```bash
python scripts/bk-conf/build.py --check   # 엑셀 형식 검사만
python scripts/bk-conf/build.py           # schedule.json + A1 포스터 PDF 생성
```

- 엑셀만 바꾸고 스크립트를 돌리지 않으면 `npm run build` 가 멈추고 이유를 알려 준다.
- `schedule.json` 은 직접 고치지 않는다.
- `CCF 등급` 칸에는 A, B, C 또는 `-`(중국컴퓨터학회 추천 목록에 없음)만 쓴다. 어느 판을 썼는지와 근거는 `scripts/bk-conf/targets.json` 에 있다.
- 영어·중국어 표기는 `lib/bk-conf/i18n.ts` 의 사전에서 나온다. 사전에 없는 도시나 분야는 한국어로 보이고, `npm run build` 가 `번역 없음` 으로 알려 준다.
- 추정 날짜는 셀 표시 형식의 `(예상일)` 로 구분한다. 기존 셀의 서식을 복사해 쓰면 된다.
- 처음 받은 엑셀·포스터·BK 인정 목록은 `public/assets/bk-conf/original/` 에 그대로 있다.
- Python 패키지 `openpyxl` 과 Chrome(또는 Edge)이 필요하다. 포스터 글꼴 Pretendard(OFL)는 저장소에 들어 있다.

## 배포

`main` 에 push 하면 `.github/workflows/deploy.yml` 이 빌드해서 Pages 에 올린다.

저장소 **Settings → Pages → Source** 가 `GitHub Actions` 여야 한다
(`Deploy from a branch` 면 워크플로 결과가 반영되지 않는다).

## 알아둘 것

- `public/.nojekyll` 은 지우면 안 된다. 없으면 Pages 가 Jekyll 을 거치면서
  `_next/` 디렉터리를 무시해 CSS·JS 가 전부 404 가 된다.
- `_source/`, `build/`, `tools/` 는 작업용 원본이라 추적하지 않는다.
- `public/assets/figures/project_iccas/demo.mp4` 가 19MB 로 사이트에서 가장 무겁다.
  방문자 체감을 줄이려면 외부 호스팅으로 빼는 편이 낫다.
