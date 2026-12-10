// =============================================================
//  treasures.js — 마을마다 숨은 보물 5개 (그림: 제미나이)
//  view: 몇 번째 칸(0부터) · x, y: 그림 위 가운데 자리(%)
//  뒤 마을일수록 보물이 작고 흐려져서 찾기 어려움 (main.js의 TREASURE_SIZE)
// =============================================================
export const TREASURES = {
  cloud: [
    { n: 1, name: '구름 솜사탕', view: 0, x: 25, y: 22 },
    { n: 2, name: '별 브로치', view: 0, x: 94, y: 61 },
    { n: 3, name: '무지개 깃털', view: 0, x: 64, y: 92 },
    { n: 4, name: '꿈 구슬', view: 0, x: 19, y: 55 },
    { n: 5, name: '달 쿠키', view: 0, x: 60, y: 30 },
  ],
  clock: [
    { n: 1, name: '황금 회중시계', view: 0, x: 24, y: 49 },
    { n: 2, name: '모래시계', view: 0, x: 82, y: 92 },
    { n: 3, name: '톱니 반지', view: 0, x: 9, y: 90 },
    { n: 4, name: '은빛 태엽', view: 0, x: 66, y: 24 },
    { n: 5, name: '작은 금종', view: 0, x: 38, y: 8 },
  ],
  candy: [
    { n: 1, name: '무지개 막대사탕', view: 0, x: 24, y: 12 },
    { n: 2, name: '황금 초콜릿 동전', view: 0, x: 65, y: 29 },
    { n: 3, name: '보석 컵케이크', view: 0, x: 63, y: 88 },
    { n: 4, name: '마카롱 탑', view: 1, x: 94, y: 70 },
    { n: 5, name: '왕관 젤리', view: 1, x: 73, y: 31 },
  ],
  library: [
    { n: 1, name: '별 책갈피', view: 0, x: 63, y: 63 },
    { n: 2, name: '깃털 펜', view: 0, x: 14, y: 8 },
    { n: 3, name: '마법 두루마리', view: 0, x: 42, y: 92 },
    { n: 4, name: '별자리 나침반', view: 1, x: 88, y: 92 },
    { n: 5, name: '은 돋보기', view: 1, x: 22, y: 38 },
  ],
  castle: [
    { n: 1, name: '루비 반지', view: 0, x: 60, y: 88 },
    { n: 2, name: '진주 목걸이', view: 0, x: 4, y: 66 },
    { n: 3, name: '황금 성배', view: 0, x: 52, y: 58 },
    { n: 4, name: '기사 메달', view: 1, x: 22, y: 90 },
    { n: 5, name: '유리 구두', view: 1, x: 60, y: 70 },
  ],
  airport: [
    { n: 1, name: '날개 배지', view: 0, x: 22, y: 14 },
    { n: 2, name: '미니 비행기', view: 0, x: 80, y: 88 },
    { n: 3, name: '여행 스탬프', view: 0, x: 16, y: 70 },
    { n: 4, name: '지구본 열쇠고리', view: 1, x: 66, y: 63 },
    { n: 5, name: '무지개 캐리어', view: 1, x: 25, y: 86 },
  ],
  museum: [
    { n: 1, name: '공룡 이빨', view: 0, x: 22, y: 12 },
    { n: 2, name: '황금 가면', view: 0, x: 68, y: 88 },
    { n: 3, name: '고대 동전', view: 0, x: 6, y: 62 },
    { n: 4, name: '보석 풍뎅이', view: 1, x: 28, y: 85 },
    { n: 5, name: '작은 도자기', view: 1, x: 62, y: 22 },
  ],
  zoo: [
    { n: 1, name: '황금 바나나', view: 0, x: 5, y: 92 },
    { n: 2, name: '공작 깃털', view: 0, x: 30, y: 42 },
    { n: 3, name: '아기 펭귄 인형', view: 0, x: 93, y: 92 },
    { n: 4, name: '별무늬 조개', view: 1, x: 12, y: 40 },
    { n: 5, name: '사자 발자국 메달', view: 1, x: 59, y: 70 },
  ],
  ghostschool: [
    { n: 1, name: '유령 사탕', view: 0, x: 31, y: 9 },
    { n: 2, name: '은 호루라기', view: 0, x: 60, y: 89 },
    { n: 3, name: '마법 분필', view: 0, x: 91, y: 93 },
    { n: 4, name: '반짝 지우개', view: 1, x: 71, y: 76 },
    { n: 5, name: '박쥐 브로치', view: 1, x: 50, y: 33 },
  ],
  market: [
    { n: 1, name: '황금 붕어빵', view: 0, x: 35, y: 88 },
    { n: 2, name: '행운 복주머니', view: 0, x: 47, y: 20 },
    { n: 3, name: '별 등불', view: 0, x: 72, y: 86 },
    { n: 4, name: '보석 팽이', view: 1, x: 10, y: 93 },
    { n: 5, name: '마녀의 작은 열쇠', view: 1, x: 88, y: 82 },
  ],
};
// 제미나이 보물 그림이 들어오면 true (그 전엔 보물 숨김)
export const TREASURE_ON = false;
export const TREASURE_PER = 5;
