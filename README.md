# Metro Architect Online

도시 철도망을 설계하고 운영하는 경쟁형 시뮬레이션 게임.

---

## 📋 목차

1. [프로젝트 개요](#프로젝트-개요)
2. [챕터별 기능 정리](#챕터별-기능-정리)
3. [프로젝트 구조](#프로젝트-구조)
4. [게임 시스템](#게임-시스템)
5. [기술 스택](#기술-스택)
6. [실행 방법](#실행-방법)

---

## 프로젝트 개요

**Metro Architect Online**은 Turborepo 기반 모노레포 구조의 멀티플레이어 지원 메트로 노선 건설/운영 시뮬레이션 게임입니다.

- **시뮬레이션 엔진**: 결정론적 틱 기반 시뮬레이터 (packages/sim)
- **프론트엔드**: Next.js 15 + PixiJS 8 렌더링
- **백엔드**: NestJS + Prisma + PostgreSQL + Redis
- **안티치트**: 서버 측 리플레이 검증 시스템

---

## 챕터별 기능 정리

### Chapter 1: 게임 루프 (Game Loop)

**핵심 파일**: `packages/sim/src/engine/game-loop.ts`

- **주기**: 100ms = 1 tick, `ticksPerTurn` tick마다 1턴
- **처리 순서**:
  1. 플레이어 액션 적용 (건설/삭제)
  2. 승객 수요 생성 (OD 행렬 기반)
  3. 열차 이동 + 승객 승하차
  4. 혼잡도/정시성 계산
  5. 경제/신뢰도 처리 (턴 경계)
  6. 도시 확장 (1행/열 무작위)
  7. 게임오버 확인

**주요 타입**:
```typescript
interface SimulationState {
  tick: number;
  city: Cell[][];
  cityMap: Record<string, Cell>;
  stations: Record<string, Station>;
  tracks: Record<string, Track>;
  lines: Record<string, Line>;
  trains: Record<string, Train>;
  economy: EconomyState;
  trust: number;
}
```

---

### Chapter 2: 도시 시스템 (City System)

**핵심 파일**: `packages/sim/src/city/city-generator.ts`

- **초기 생성**: 3x3 시드 기반 결정론적 생성
- **확장**: 매 턴 상/하/좌/우 중 무작위 방향으로 1행/열 추가
- **구역 타입** (R/C/I/empty 비율 50:30:20:0):

| 구역 | 색상 | 역할 |
|------|------|------|
| **R (주거지)** | 청록 `#2d5a6b` | 승객 출발지 |
| **C (상업지)** | 보라 `#4a3a6b` | 승객 목적지 |
| **I (산업지)** | 갈색 `#5a4a3b` | 승객 목적지 |
| **empty** | 어두운 배경 | 빈 공간 |

**수요 흐름**:
```
R (주거지) → C (상업지)
R (주거지) → I (산업지)
```

**확장 로직**:
- cell.pos는 확장 방향에 따라 자동 이동
- `cityMap`은 "x,y" 키로 O(1) 룩업 지원

---

### Chapter 3: 철도 시스템 (Railway System)

#### 3.1 역 (Station)

**핵심 파일**: `packages/sim/src/railway/station.ts`

```typescript
interface Station {
  id: string;
  pos: GridPos;
  name: string;
  capacity: number;           // 최대 대기 승객
  waitingPassengers: number;
}
```

- **건설 비용**: $15,000
- **이름**: 자동 생성 (Oakwood Stn, Riverside Stn 등)
- **용량**: 기본 200명 (초과 시 혼잡 페널티)

#### 3.2 선로 (Track)

**핵심 파일**: `packages/sim/src/railway/track.ts`

```typescript
interface Track {
  id: string;
  from: GridPos;
  to: GridPos;
  length: number;  // 맨해튼 거리 × 100
}
```

- **건설 비용**: 거리 × $1,000/unit
- **유지비**: 거리 × $50/unit/턴
- **제약**: 수직/수평만 가능 (대각선 불가)

#### 3.3 노선 (Line)

**핵심 파일**: `packages/sim/src/railway/line.ts`

```typescript
interface Line {
  id: string;
  name: string;
  color: string;
  stationIds: string[];  // 순서대로 정차역
  trackIds: string[];    // 사용 선로 목록
  trainCount: number;
  turnProcessedPassengers: number;
  turnRevenue: number;
}
```

**기능**:
- ✅ CREATE_LINE: 2개 이상 역 연결
- ✅ MODIFY_LINE: 역 순서/이름/색상 변경
- ✅ DELETE_LINE: 열차 없을 때만 삭제 가능
- 자동 선로 건설: 역 사이에 선로 없으면 자동 생성 + 비용 차감

---

### Chapter 4: 열차 시스템 (Train System)

**핵심 파일**: `packages/sim/src/railway/train.ts`

#### 4.1 열차 등급 (Tier)

| 등급 | 비용 | 유지비 | 용량 | 최고속도 | 가속 | 감속 | 용도 |
|------|------|--------|------|----------|------|------|------|
| **Local** | $25k | $2k | 120 | 60 | 5 | 8 | 단거리 고용량 |
| **Express** | $45k | $3.5k | 80 | 120 | 10 | 12 | 중거리 균형 |
| **Bullet** | $80k | $6k | 60 | 200 | 15 | 20 | 장거리 초고속 |

#### 4.2 가속도 시스템

```typescript
interface Train {
  tier: 'local' | 'express' | 'bullet';
  currentSpeed: number;      // 현재 속도
  maxSpeed: number;          // 최대 속도
  acceleration: number;      // 가속도
  deceleration: number;      // 감속도
  dwellTicksRemaining: number;  // 역 정차 시간
}
```

**이동 알고리즘**:
1. 제동 거리 계산: `currentSpeed² / (2 × deceleration)`
2. 역 접근 시 감속, 아니면 가속
3. `progress += currentSpeed`
4. 역 도착 시 승하차 + 정차 시간 = `max(2, passengers × 0.05)`

**승하차 로직**:
- 중간역: 30% 하차 → 대기 승객 탑승 (용량까지)
- 종점: 100% 하차 → 빈 열차로 반대 방향 출발

---

### Chapter 5: 경제 시스템 (Economy System)

**핵심 파일**: `packages/sim/src/economy/economy-manager.ts`

#### 5.1 턴별 수익/지출

```typescript
interface EconomyState {
  funds: number;
  revenue: number;       // 운임 수입
  maintenance: number;   // 유지비
  profit: number;        // = revenue - maintenance
  consecutiveDeficitTurns: number;
  consecutiveSurplusTurns: number;
}
```

**수익**: `처리 승객 수 × $200`
**유지비**:
- 선로: `총 길이 × $50/unit`
- 열차: `열차별 유지비 × 대수`

#### 5.2 신뢰도 시스템

**핵심 파일**: `packages/sim/src/economy/trust.ts`

- **초기**: 500/1000
- **흑자**: 신뢰도 +10 (최대 1000)
- **적자**: 신뢰도 -20
- **게임오버 조건**:
  1. 자금 < 0 (파산)
  2. 신뢰도 = 0
  3. 연속 적자 5턴

---

### Chapter 6: 수요 시스템 (Demand System)

**핵심 파일**:
- `packages/sim/src/demand/demand-model.ts`
- `packages/sim/src/demand/od-matrix.ts`

#### 6.1 OD 행렬 (Origin-Destination Matrix)

```typescript
interface ODPair {
  originStationId: string;
  destStationId: string;
  count: number;  // 수요량
}
```

**수요 계산**:
1. R 구역 → C/I 구역 쌍 생성
2. 거리 역비례: `demand = population / (distance + 1)`
3. 가장 가까운 역에 승객 배정

#### 6.2 승객 생성

- **주기**: 매 tick
- **배정**: 출발역 `waitingPassengers` 증가
- **소멸**: 역 용량 초과 시 일부 사라짐 (혼잡 페널티)

---

### Chapter 7: 렌더링 시스템 (Rendering System)

**핵심 파일**: `apps/web/src/game/renderer/`

#### 7.1 PixiJS 레이어 구조

```
Stage
├── worldContainer (스크롤/확대 가능)
│   ├── CityRenderer      (도시 격자)
│   ├── HeatmapRenderer   (수요/혼잡 히트맵)
│   ├── RailRenderer      (선로/역/열차)
│   ├── GhostRenderer     (건설 미리보기)
│   └── AnimationManager  (애니메이션 효과)
└── uiContainer (고정)
    └── React 오버레이 컴포넌트
```

#### 7.2 좌표 시스템

**문제**: 도시 확장 시 cell.pos 변경 → 렌더링 오프셋 불일치
**해결**:
```typescript
// CityRenderer: minX/minY 오프셋 계산
const renderX = (cell.pos.x - minX) * CELL_SIZE;

// screenToGrid: 역방향 변환
const gx = Math.floor(localX / CELL_SIZE) + minX;
```

#### 7.3 열차 렌더링

- **색상**: Local=노랑, Express=빨강, Bullet=보라
- **크기**: 속도에 비례한 glow 효과
- **탑승률**: 내부 원으로 `passengers/capacity` 시각화

---

### Chapter 8: UI 시스템 (UI System)

**핵심 파일**: `apps/web/src/ui/components/`

#### 8.1 주요 컴포넌트

| 컴포넌트 | 역할 |
|---------|------|
| `GameHud.tsx` | 자금/수익/신뢰도/턴 표시 |
| `BuildPanel.tsx` | 건설 모드 선택 (1/2/3/4 키) |
| `LineManager.tsx` | 노선 목록 + 열차 추가/삭제 |
| `LineCreatorPanel.tsx` | 노선 생성/편집 UI |
| `StationTooltip.tsx` | 역 호버 시 툴팁 |
| `HeatmapToggle.tsx` | 수요/혼잡 히트맵 토글 |
| `TurnEndNotification.tsx` | 턴 종료 알림 |

#### 8.2 빌드 모드

- **move (1)**: 선택/이동, 카메라 드래그
- **track (2)**: 선로 건설
- **station (3)**: 역 건설
- **line (4)**: 노선 생성 (역 클릭으로 선택)

---

### Chapter 9: 리플레이 & 검증 시스템

**핵심 파일**: `packages/sim/src/replay/`

#### 9.1 안티치트 구조

```
Client                        Server
  ↓                             ↓
ReplayRecorder          ReplayRunner
  ↓ (기록)                     ↓ (재실행)
{ seed, actions[] }  →  동일 seed로 시뮬
  ↓                             ↓
점수 계산               점수 재계산 + 비교
  ↓                             ↓
HMAC 서명  ──────→      서명 검증
```

#### 9.2 결정론 보장

- **PRNG**: 시드 기반 Mulberry32
- **정수 연산**: 부동소수점 금지 (permille 단위 사용)
- **tick 동기화**: 액션은 특정 tick에 적용

---

## 프로젝트 구조

```
metro_architect_online/
├── packages/
│   ├── sim/                 # 시뮬레이션 엔진 (순수 TS)
│   │   ├── src/
│   │   │   ├── core/        # 타입, PRNG, Ruleset
│   │   │   ├── city/        # 도시 생성/확장
│   │   │   ├── demand/      # 수요 모델
│   │   │   ├── railway/     # 역/선로/노선/열차
│   │   │   ├── economy/     # 경제/신뢰도
│   │   │   ├── scoring/     # 점수 계산
│   │   │   ├── engine/      # 게임 루프/액션 핸들러
│   │   │   └── replay/      # 리플레이 시스템
│   │   └── __tests__/       # 단위 테스트
│   └── database/            # Prisma 스키마
└── apps/
    ├── web/                 # Next.js 15 프론트엔드
    │   ├── src/
    │   │   ├── app/         # Next.js 라우트
    │   │   ├── game/        # GameManager + 렌더러
    │   │   └── ui/          # React 컴포넌트
    │   └── public/          # 정적 파일
    └── api/                 # NestJS 백엔드
        └── src/
            ├── auth/        # 인증 (JWT)
            ├── replay/      # 리플레이 검증
            └── leaderboard/ # 리더보드
```

---

## 게임 시스템

### 구역(Zone) 역할

| 색상 | 구역 | 코드 | 역할 |
|------|------|------|------|
| 청록 | **주거지 (Residential)** | `R` | 승객 출발지 |
| 보라 | **상업지 (Commercial)** | `C` | 승객 목적지 |
| 갈색 | **산업지 (Industrial)** | `I` | 승객 목적지 |
| 어두운 배경 | **빈 구역 (Empty)** | `empty` | 수요 없음 |

### 경제 테이블

| 항목 | 비용/수익 |
|------|-----------|
| 선로 건설 | 거리 × $1,000/unit |
| 역 건설 | $15,000 |
| Local 열차 | $25,000 |
| Express 열차 | $45,000 |
| Bullet 열차 | $80,000 |
| 선로 유지비 | 거리 × $50/unit/턴 |
| Local 유지비 | $2,000/턴 |
| Express 유지비 | $3,500/턴 |
| Bullet 유지비 | $6,000/턴 |
| 승객 요금 | $200/명 |

### 조작법

| 키 | 동작 |
|----|------|
| `1` | 선택 모드 |
| `2` | 선로 건설 모드 |
| `3` | 역 건설 모드 |
| `4` | 노선 관리 모드 |
| `Space` | 일시정지/재개 |
| `Esc` | 설정 |
| `마우스 휠` | 줌 인/아웃 |

---

## 기술 스택

### Frontend
- **Framework**: Next.js 15 (App Router)
- **Rendering**: PixiJS 8.5 (WebGL)
- **Language**: TypeScript 5.7
- **Styling**: Inline styles (monospace UI)

### Backend
- **Framework**: NestJS
- **Database**: PostgreSQL + Prisma ORM
- **Cache**: Redis
- **Auth**: JWT

### Simulation
- **Engine**: 순수 TypeScript (결정론적)
- **Build**: tsup (CJS + ESM)
- **Test**: 단위 테스트 7개

### DevOps
- **Monorepo**: pnpm workspace + Turborepo
- **Container**: Docker Compose
- **Ports**: Web(2700), API(2701), DB(5432), Redis(6379)

---

## 실행 방법

### 1. 의존성 설치
```bash
pnpm install
```

### 2. 데이터베이스 실행
```bash
docker compose up -d
```

### 3. 데이터베이스 마이그레이션
```bash
pnpm --filter @metro/database db:push
```

### 4. 개발 서버 실행
```bash
pnpm dev
```

- Web: http://localhost:2700
- API: http://localhost:2701

### 5. 프로덕션 빌드
```bash
pnpm build
pnpm start
```

---

## 개발 가이드

### 빌드 테스트
```bash
# 시뮬레이션 엔진 빌드
cd packages/sim && pnpm build

# 전체 빌드
pnpm build
```

### 단위 테스트
```bash
cd packages/sim && pnpm test
```

### 리플레이 검증
```bash
# 클라이언트에서 리플레이 업로드
# 서버에서 자동 검증 후 리더보드 등록
```

---

## 라이선스

MIT

---

## 버전 히스토리

- **v1.1.0**: 열차 등급 시스템 (Local/Express/Bullet) + 가속도 물리
- **v1.0.0**: 초기 릴리즈 - 기본 게임 시스템

---

**제작**: kak06-thebldgs
**Contact**: kak06@thebldgs.com
