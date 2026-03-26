# Design: 2D Metaverse Social Space

## 1. Architecture Overview

```
┌─────────────────────────────────────────────────┐
│                   Client (Browser)               │
│  ┌──────────┐ ┌──────────┐ ┌──────────────────┐ │
│  │  Canvas   │ │  Chat UI │ │  Login/Nickname  │ │
│  │ Renderer  │ │          │ │     Screen       │ │
│  └────┬─────┘ └────┬─────┘ └───────┬──────────┘ │
│       │             │               │            │
│  ┌────┴─────────────┴───────────────┴──────────┐ │
│  │              Game Engine (game.js)           │ │
│  │  - Game Loop (requestAnimationFrame)        │ │
│  │  - Input Handler (keyboard)                 │ │
│  │  - Collision Detection (tile-based)         │ │
│  └──────────────────┬──────────────────────────┘ │
│                     │                            │
│  ┌──────────────────┴──────────────────────────┐ │
│  │           Network Layer (network.js)         │ │
│  │           Socket.IO Client                   │ │
│  └──────────────────┬──────────────────────────┘ │
└─────────────────────┼───────────────────────────┘
                      │ WebSocket
┌─────────────────────┼───────────────────────────┐
│                Server (Node.js)                  │
│  ┌──────────────────┴──────────────────────────┐ │
│  │         Socket.IO Server (server.js)         │ │
│  └──────────────────┬──────────────────────────┘ │
│  ┌──────────────────┴──────────────────────────┐ │
│  │        Game State Manager (gameState.js)     │ │
│  │  - Players Map (id -> {x, y, nickname})     │ │
│  │  - Chat Message Relay                       │ │
│  │  - Connection Management                    │ │
│  └─────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────┘
```

## 2. Data Structures

### 2.1 Map Data (map.json)

```json
{
  "width": 30,
  "height": 20,
  "tileSize": 32,
  "tiles": [
    [1, 1, 1, 1, 1, "..."],
    [1, 0, 0, 0, 1, "..."],
    ["..."]
  ],
  "tileTypes": {
    "0": { "name": "floor", "walkable": true, "color": "#5a6e5a" },
    "1": { "name": "wall", "walkable": false, "color": "#3d3d5c" },
    "2": { "name": "grass", "walkable": true, "color": "#4a7c59" },
    "3": { "name": "water", "walkable": false, "color": "#2a4a7f" },
    "4": { "name": "wood", "walkable": true, "color": "#8b7355" },
    "5": { "name": "path", "walkable": true, "color": "#7a7a6e" }
  },
  "spawnPoint": { "x": 15, "y": 10 }
}
```

### 2.2 Player Object

```javascript
// Client-side
{
  id: "socket-id",
  nickname: "Player1",
  x: 160,           // pixel position
  y: 160,
  color: "#ff6b6b", // avatar color (random assigned)
  direction: "down", // facing direction
  size: 24,          // avatar size in pixels
  chatBubble: null   // { message, time } or null
}

// Server-side (gameState)
players = new Map()  // socketId -> { id, nickname, x, y, color, direction }
```

### 2.3 Chat Message

```javascript
{
  senderId: "socket-id",
  senderNickname: "Player1",
  senderColor: "#e94560",
  message: "Hello!",
  timestamp: 1711411200000
}
```

## 3. Socket.IO Events

### 3.1 Client -> Server

| Event | Payload | Description |
|-------|---------|-------------|
| `player:join` | `{ nickname }` | 닉네임 설정 후 입장 |
| `player:move` | `{ x, y, direction }` | 플레이어 위치 업데이트 |
| `chat:send` | `{ message }` | 채팅 메시지 전송 |

### 3.2 Server -> Client

| Event | Payload | Description |
|-------|---------|-------------|
| `player:init` | `{ id, player, players }` | 초기 상태 전달 (맵은 HTTP fetch) |
| `player:joined` | `{ id, nickname, x, y, color }` | 새 플레이어 입장 알림 |
| `player:moved` | `{ id, x, y, direction }` | 다른 플레이어 이동 |
| `player:left` | `{ id, nickname }` | 플레이어 퇴장 알림 |
| `player:count` | `count (number)` | 접속자 수 업데이트 |
| `chat:receive` | `{ senderId, senderNickname, senderColor, message, timestamp }` | 채팅 수신 |
| `chat:system` | `{ message }` | 시스템 메시지 (입장/퇴장) |

## 4. Component Design

### 4.1 server.js - Express + Socket.IO Server

```
Responsibilities:
- Static file serving (public/)
- Socket.IO connection handling
- Event routing to gameState

Endpoints:
- GET / -> public/index.html (static)
- WebSocket / -> Socket.IO namespace
```

### 4.2 gameState.js - Server Game State

```
class GameState {
  players: Map<socketId, PlayerData>

  addPlayer(socketId, nickname) -> PlayerData
  removePlayer(socketId) -> PlayerData
  updatePosition(socketId, x, y, direction) -> PlayerData
  getPlayer(socketId) -> PlayerData
  getAllPlayers() -> PlayerData[]
  getPlayerCount() -> number
  getNearbyPlayers(socketId, radius) -> PlayerData[]
}
```

- `getNearbyPlayers`: 근접 채팅에 사용 (반경 3타일 = 96px 이내)

### 4.3 game.js - Client Game Engine

```
Game Loop (60fps via requestAnimationFrame):
  1. processInput()   - 키보드 입력 + 위치 업데이트 + 충돌 감지 + 서버 동기화(50ms 쓰로틀)
  2. updateCamera()   - 부드러운 카메라 추적 (lerp 보간)
  3. render()         - Canvas 그리기 + 근접 영역 표시

Input Handling:
  - ArrowUp/W    -> move up
  - ArrowDown/S  -> move down
  - ArrowLeft/A  -> move left
  - ArrowRight/D -> move right

Collision Detection:
  - 이동 전 목표 타일의 walkable 확인
  - walkable=false이면 이동 차단
```

### 4.4 map.js - Tile Map Renderer

```
class TileMap {
  load(url)                                    - URL에서 맵 데이터 fetch
  render(ctx, cameraX, cameraY, canvasW, canvasH) - 맵 렌더링 (뷰포트 기준)
  isWalkable(tileX, tileY)                     - 타일 이동 가능 여부
  worldToTile(x, y)                            - 픽셀좌표 -> 타일좌표
  tileToWorld(tileX, tileY)                    - 타일좌표 -> 픽셀좌표
}

Camera System:
  - 플레이어 중심으로 뷰포트 이동
  - Canvas 크기에 맞춰 보이는 타일만 렌더링
```

### 4.5 player.js - Player Renderer

```
class Player {
  render(ctx, cameraX, cameraY)  - 아바타 + 닉네임 그리기

Avatar Design (simple shapes):
  - 24x24px colored circle (body)
  - 닉네임 텍스트 (아바타 위)
  - direction indicator (눈동자 위치 변화)
  - 그림자 (타원형)
}

class PlayerManager {
  localPlayer: Player
  remotePlayers: Map<id, Player>

  setLocalPlayer(data)
  addRemotePlayer(data)
  removeRemotePlayer(id)
  updateRemotePlayer(id, data)
  getPlayer(id)
  renderAll(ctx, cameraX, cameraY)
}
```

### 4.6 network.js - Socket.IO Client

```
class Network {
  socket: Socket

  connect()
  joinGame(nickname)
  sendMove(x, y, direction)
  sendChat(message)

  onInit(callback)
  onPlayerJoined(callback)
  onPlayerMoved(callback)
  onPlayerLeft(callback)
  onPlayerCount(callback)
  onChatReceive(callback)
  onSystemMessage(callback)
}
```

### 4.7 chat.js - Chat System

```
Proximity Chat Rules:
  - 반경 3타일(96px) 이내 플레이어에게만 메시지 표시
  - 서버에서 거리 계산 후 해당 플레이어에게만 전송

UI:
  - 화면 하단 채팅 입력창
  - 채팅 말풍선: 아바타 위에 3초간 표시 후 fade out
  - 채팅 로그: 우측 패널 (최근 20개)
```

## 5. UI Layout

```
┌──────────────────────────────────────────────────┐
│  2D Metaverse                      Online: 3    │
├──────────────────────────────────┬───────────────┤
│                                  │  Chat Log     │
│          ┌─────┐                 │  Msg1         │
│          │ P1  │    ┌─────┐      │  Msg2         │
│          └─────┘    │ P2  │      │  Msg3         │
│                     └─────┘      │               │
│     Canvas (Game World)          │               │
│                                  ├───────────────┤
│                                  │ [Input] [Send]│
├──────────────────────────────────┴───────────────┤
│  Position: (15, 10)    Move: Arrow/WASD | Enter  │
└──────────────────────────────────────────────────┘
```

## 6. Implementation Order (Detailed)

| Step | Task | Files | Output |
|------|------|-------|--------|
| 1 | npm init + Express + Socket.IO 설치 | package.json | 서버 실행 가능 |
| 2 | Express 서버 + static serving | server/server.js | localhost:3000 접속 |
| 3 | HTML/CSS 기본 레이아웃 | public/index.html, css/style.css | UI 프레임 |
| 4 | 맵 데이터 정의 | public/assets/map.json | 30x20 타일맵 |
| 5 | 타일맵 렌더링 | public/js/map.js | Canvas에 맵 표시 |
| 6 | 로컬 플레이어 이동 | public/js/player.js, game.js, main.js | 방향키로 이동 |
| 7 | 서버 게임 상태 관리 | server/gameState.js | 플레이어 접속/퇴장 |
| 8 | Socket.IO 연결 + 멀티플레이어 | public/js/network.js, server.js 수정 | 다중 접속 |
| 9 | 근접 채팅 | public/js/chat.js | 채팅 기능 |
| 10 | 닉네임 입력 + 접속 화면 | index.html 수정 | 닉네임 설정 |

## 7. Key Algorithms

### 7.1 Tile-based Collision

```
function canMoveTo(tileX, tileY):
  if tileX < 0 or tileX >= map.width: return false
  if tileY < 0 or tileY >= map.height: return false
  return map.tiles[tileY][tileX].walkable
```

### 7.2 Proximity Detection

```
function getNearbyPlayers(player, allPlayers, radius=96):
  nearby = []
  for other in allPlayers:
    if other.id == player.id: continue
    dx = player.x - other.x
    dy = player.y - other.y
    distance = sqrt(dx*dx + dy*dy)
    if distance <= radius:
      nearby.push(other)
  return nearby
```

### 7.3 Camera Follow

```
function updateCamera(player, canvas):
  targetX = player.x - canvas.width / 2
  targetY = player.y - canvas.height / 2
  // Smooth lerp interpolation
  cameraX += (targetX - cameraX) * 0.1
  cameraY += (targetY - cameraY) * 0.1
  // Clamp to map bounds
  cameraX = clamp(cameraX, 0, map.width * tileSize - canvas.width)
  cameraY = clamp(cameraY, 0, map.height * tileSize - canvas.height)
```
