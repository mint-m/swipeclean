# SwipeClean 📸

> ⚠️ **This is a demo/prototype version.** Not production-ready. Features may be incomplete or unstable.

사진을 스와이프로 빠르게 정리하는 iOS 앱 — React Native + Expo + TypeScript

---

## 제스처

| 제스처 | 동작 |
|--------|------|
| ↑ 위 스와이프 | 휴지통으로 이동 |
| ↓ 아래 스와이프 | 보관 (다음 사진) |
| ← → 좌우 스와이프 | 이전 / 다음 사진 |
| 더블탭 | 즐겨찾기 토글 ⭐ |

---

## 실행 방법

> macOS + Xcode 환경 필요 (iOS 빌드)

```bash
npm install
npx expo run:ios
```

---

## 스택

- **React Native** + **Expo SDK 51**
- **expo-router** — 파일 기반 라우팅
- **react-native-gesture-handler** + **react-native-reanimated** — 스와이프 제스처
- **expo-media-library** — 포토 라이브러리 접근
- **zustand** — 전역 상태 관리
- **TypeScript**

---

## 화면 구성

```
홈          즐겨찾는 앨범 (2×2) + 년/월 사진 묶음
스와이프    사진 정리 핵심 화면
휴지통      복구 / 영구 삭제 (개별 · 전체)
완료        정리 통계 (보관 수 · 삭제 수 · 절약 용량)
설정        스와이프 민감도 등
```

---

## 데모 한계 / 알려진 미구현

- [ ] 핀드 앨범 추가/재정렬 UI
- [ ] 설정 → 스와이프 민감도 실제 연동
- [ ] 앱 아이콘 / 스플래시 이미지
- [ ] AI 기능 (블러 감지, 중복 사진)
- [ ] 캡쳐/다운로드 사진 자동 분류

---

## License

MIT — 개인 프로젝트 데모용
