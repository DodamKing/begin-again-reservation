# 스.피.커(SPCC) 연습실 예약 시스템

청주 예술원 24시 연습실 3층 2호실용 예약 SPA. Netlify 호스팅.

## 스택
Vue 3 (Composition API) + Vite + Firebase Firestore (실시간 동기화) + Pinia + vue-router + flatpickr + Tailwind CSS

- **Tailwind는 v3.4를 빌드에 포함** (`tailwind.config.js`, `postcss.config.js`, devDependencies). 예전엔 CDN 스크립트였음
  - ⛔ **v4로 올리지 말 것** — `bg-opacity-*` 제거, `shadow-sm`/`rounded` 스케일 변경 등으로 화면이 깨짐
  - `future.hoverOnlyWhenSupported` 켜져 있음 → 터치 기기에서 탭한 칸에 hover 색이 남지 않음
  - 클래스는 소스에 **문자열 그대로** 적을 것. 문자열을 조립해 만든 클래스는 빌드에서 빠짐
- **폰트: Pretendard** (jsDelivr CDN, dynamic subset — `index.html`). CDN 실패 시 시스템 폰트로 대체됨

## 화면 구조
첫 화면(헤더 제외)을 **달력 + 선택한 날 예약 목록**이 채움. 푸터(이용 안내)는 스크롤해야 보임.
- 날짜 탭 → 팝업 없이 아래 목록만 바뀜. 처음엔 오늘 선택. 달 이동 시 오늘(그 달이면) 또는 1일 선택
- 목록 항목 탭 → 예약 상세 모달 → 수정/삭제
- 높이는 `svh` 기준 (카톡 인앱 브라우저 툴바 고려). 헤더 높이(56px)를 바꾸면 `App.vue`의 `.first-screen` 계산도 같이 바꿀 것

## 핵심 파일
- `src/App.vue` — 메인 컨테이너. 모달/예약/달력 상태와 비즈니스 로직이 모두 여기에 있음
- `src/components/`
  - `BookingCalendar.vue` — 월별 달력. 칸에 예약 건수 표시(1건=파랑, 2~3건=노랑, 4건+=빨강)
  - `DayBookings.vue` — 선택한 날짜의 예약 목록 + 그 날 예약하기 버튼 (지난 날짜는 버튼 숨김)
  - `BookingForm.vue` — 등록/수정 폼 + 30분 단위 시간 선택 모달 (이미 예약된 시간은 비활성화)
  - `BookingModals.vue` — 상세보기, 삭제 확인 모달
  - `ToastNotification.vue` — 알림
- `src/services/firebaseService.js` — CRUD + `onSnapshot` 실시간 구독
- `src/services/devMockService.js` — 로컬 개발용 가짜 데이터 (아래 참고)
- `src/firebase/config.js` — Firestore 초기화. env 없으면 `db = null` 개발 모드

## 겹침 검사 주의
실시간 구독은 **달력에 보이는 범위만** 받는다. 폼에서 그 밖의 날짜(다른 달)를 고르면 `App.vue`가 그 날 예약을
`getBookings`로 따로 불러와 겹침 검사·시간 비활성화에 쓰고, 저장 직전에 한 번 더 불러와 재검사한다.
(이게 없으면 다른 달 날짜에 중복 예약이 들어감 — 2026-12 수정)

## 개발 규칙
- **모바일 퍼스트**: 모든 UI 결정은 모바일 화면 기준. 좁은 폰 화면(~375px)에서 잘 보이는 게 1순위
- **사용자 대부분이 카카오톡 인앱 브라우저로 들어옴** — 화면 높이(툴바), 뒤로가기(모달 닫기) 동작을 이 기준으로 확인
- 터치 영역은 최소 44px, 본문 글자 16px 기준
- 환경변수는 Netlify에 등록되어 있음. 로컬에는 `.env` 없음
- Firestore 컬렉션 `begin-again-reservations`는 **다른 앱과 공유 중** — 데이터 형식·보안 규칙 변경 시 영향 고려

## 로컬 개발 (가짜 데이터)
로컬엔 `.env`가 없어서 `npm run dev`로 띄우면 `devMockService`가 Firestore 대신 동작한다.
- 오늘 기준 -10일 ~ +45일에 가짜 예약이 들어 있음. 등록·수정·삭제도 동작 (메모리 저장, 새로고침하면 초기화)
- 조건: `import.meta.env.DEV && !db` — **배포 빌드에서는 통째로 제거됨** (2026-12 확인: `dist`에 가짜 데이터 없음)
- ⛔ 이 조건을 변수(`const useMock = ...`)로 빼면 빌드에서 제거되지 않아 배포 번들에 가짜 데이터가 섞인다. 각 메서드에 직접 쓸 것
- 폰에서 확인: `npx vite --host` 후 같은 와이파이에서 `http://<PC IP>:5173` (카톡으로 보내 열면 인앱 브라우저로 확인 가능)

## 명령어
- `npm run dev` — 개발 서버
- `npm run build` — 프로덕션 빌드
- `npm run lint` — ESLint --fix
- `npm run format` — Prettier

## 향후 개선 (시간 될 때)
첫 진입 번들 사이즈가 약 500KB(gzip 143KB). 빌드 시 Vite가 500KB 초과 청크 경고. 동작엔 문제 없음. 줄이려면:

- **Firebase 동적 import** (효과 큼) — `firebaseService` import를 `onMounted` 안의 `await import()`로 옮기면 초기 번들에서 ~300KB 빠지고 Vue 코어만 받으면 화면이 먼저 뜸. 모바일 첫 진입 체감 큰 개선
- **manualChunks로 vendor 분리** (캐시 효율) — `vite.config.js`에 Firebase/Vue 등 vendor 청크 분리. 우리 코드 배포해도 vendor 캐시 유지되어 재방문 시 효과
- **flatpickr 동적 import** (가성비 작음) — ~40KB 빠짐. 위 두 가지 대비 미미함

크기 더 줄이긴 어려움: Firebase는 이미 modular import, `firestore/lite`는 `onSnapshot` 미지원이라 사용 불가.

추가로 두 번째 방문 즉시 표시까지 원하면 Firestore `persistentLocalCache` 활성화 ([firebase/config.js](src/firebase/config.js)에서 `initializeFirestore` + `persistentLocalCache()`로 교체). 클라이언트 IndexedDB 캐시라 다른 앱·Firestore 서버에 영향 없음.

**백엔드 이전 (보류)** — Firebase 대신 Neon(Postgres) + Netlify Functions로 옮기는 안을 논의함(2026-12).
옮기면 실시간 동기화는 폴링(15초 + 탭 복귀 시 즉시)으로 대체하고, 겹침 검사를 서버에서 해서 동시 예약을 막을 수 있음.
비밀번호는 두지 않기로 함. 데이터는 지난달·이번 달만 옮기면 됨. 시간 날 때 진행.
