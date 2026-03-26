# Plan: 2D Metaverse Social Space

## Executive Summary

| Perspective | Description |
|-------------|-------------|
| **Problem** | 실시간으로 다른 사용자와 소통할 수 있는 가상 공간이 없어 온라인 커뮤니케이션이 텍스트 채팅에 한정됨 |
| **Solution** | 게더타운 스타일의 2D 맵에서 아바타로 이동하며 실시간 채팅하는 웹 기반 소셜 플랫폼 |
| **Function UX Effect** | 브라우저에서 바로 접속, 방향키로 아바타 이동, 근접 시 자동 채팅 활성화로 직관적 소통 |
| **Core Value** | 공간감 있는 온라인 소셜 경험을 별도 설치 없이 웹 브라우저만으로 제공 |

---

## 1. Feature Overview

- **Feature Name**: 2D Metaverse Social Space
- **Level**: Dynamic (백엔드 필요 - WebSocket 멀티플레이어)
- **Description**: 게더타운(Gather.town) 스타일의 2D 타일맵 기반 가상 공간. 사용자는 아바타를 조작하여 맵을 탐험하고, 다른 사용자와 실시간으로 만나 채팅할 수 있음.

## 2. Requirements

### 2.1 Functional Requirements

| ID | Requirement | Priority |
|----|------------|----------|
| FR-01 | 2D 타일맵 렌더링 (Canvas 기반) | Must |
| FR-02 | 키보드 방향키로 아바타 이동 | Must |
| FR-03 | 실시간 멀티플레이어 동기화 (WebSocket) | Must |
| FR-04 | 다른 유저 아바타 실시간 표시 | Must |
| FR-05 | 근접 채팅 (가까운 유저끼리 채팅) | Must |
| FR-06 | 닉네임 설정 및 표시 | Must |
| FR-07 | 간단한 맵 디자인 (타일 기반 장애물) | Should |
| FR-08 | 접속/퇴장 알림 | Should |
| FR-09 | 이모지 리액션 | Could |

### 2.2 Non-Functional Requirements

| ID | Requirement | Target |
|----|------------|--------|
| NFR-01 | 동시 접속 | 최소 10명 지원 |
| NFR-02 | 지연 시간 | 아바타 이동 100ms 이내 |
| NFR-03 | 브라우저 호환 | Chrome, Firefox, Edge |
| NFR-04 | 반응형 | 데스크톱 우선, 모바일 기본 지원 |

## 3. Tech Stack

| Layer | Technology | Reason |
|-------|-----------|--------|
| **Frontend** | HTML5 Canvas + Vanilla JS | 입문자 친화적, 프레임워크 의존 없음 |
| **Backend** | Node.js + Express | JavaScript 통일, 쉬운 학습 곡선 |
| **WebSocket** | Socket.IO | 실시간 양방향 통신, 자동 재연결 |
| **Map Data** | JSON 타일맵 | 간단한 2D 맵 정의 |

## 4. Project Structure

```
metaverse/
├── server/
│   ├── server.js          # Express + Socket.IO 서버
│   └── gameState.js       # 게임 상태 관리 (플레이어 위치 등)
├── public/
│   ├── index.html          # 메인 HTML
│   ├── css/
│   │   └── style.css       # 스타일시트
│   ├── js/
│   │   ├── main.js         # 진입점 (초기화)
│   │   ├── game.js         # 게임 루프 & Canvas 렌더링
│   │   ├── player.js       # 플레이어(아바타) 클래스
│   │   ├── map.js          # 타일맵 로딩 & 렌더링
│   │   ├── network.js      # Socket.IO 클라이언트 통신
│   │   └── chat.js         # 채팅 UI & 로직
│   └── assets/
│       └── map.json        # 타일맵 데이터
├── package.json
└── README.md
```

## 5. Implementation Order

| Phase | Task | Files | Dependency |
|-------|------|-------|------------|
| 1 | 프로젝트 초기화 & 서버 셋업 | package.json, server.js | - |
| 2 | 타일맵 렌더링 | map.js, map.json, index.html, style.css | Phase 1 |
| 3 | 로컬 플레이어 이동 | player.js, game.js, main.js | Phase 2 |
| 4 | WebSocket 멀티플레이어 | network.js, gameState.js, server.js | Phase 3 |
| 5 | 근접 채팅 | chat.js | Phase 4 |
| 6 | 닉네임 & UI 마무리 | index.html, style.css | Phase 5 |

## 6. Key Design Decisions

### 6.1 Canvas vs DOM 렌더링
- **선택**: HTML5 Canvas
- **이유**: 많은 오브젝트를 효율적으로 렌더링, 게임 루프에 적합

### 6.2 Socket.IO vs 순수 WebSocket
- **선택**: Socket.IO
- **이유**: 자동 재연결, room 기능, 이벤트 기반 API로 입문자에게 적합

### 6.3 프레임워크 미사용
- **선택**: Vanilla JS
- **이유**: 입문자가 기본 개념을 이해하기 쉽고, 빌드 도구 불필요

## 7. Risk & Mitigation

| Risk | Impact | Mitigation |
|------|--------|------------|
| WebSocket 연결 끊김 | 높음 | Socket.IO 자동 재연결 + 상태 복구 |
| 동시 접속 시 성능 저하 | 중간 | 위치 업데이트 주기 제한 (60ms) |
| 맵 충돌 감지 복잡도 | 낮음 | 타일 기반 단순 충돌 (격자 단위) |

## 8. Success Criteria

- [ ] 2D 맵이 Canvas에 렌더링됨
- [ ] 방향키로 아바타가 부드럽게 이동
- [ ] 2명 이상 동시 접속 시 서로의 아바타가 보임
- [ ] 근접 시 채팅 메시지가 상대방에게 전달됨
- [ ] 닉네임이 아바타 위에 표시됨
