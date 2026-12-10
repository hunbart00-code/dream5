// =============================================================
//  rooms.js — 방탈출 방 데이터
//  rect: [왼쪽 %, 위 %, 너비 %, 높이 %] — 방 그림 기준 위치
//  g: 게임 도우미 (main.js의 roomApi 참고)
// =============================================================


// 어두운 방: 불이 켜지기 전에는 잘 안 보임
const lit = (g) => {
  if (g.flag('lamp')) return true;
  g.locked('너무 어두워서 잘 안 보인다.');
  return false;
};

// 5마을 물건 자리 (그림 기준 %)
const R5A = {
  painting: [4, 22.5, 11.5, 37], knight: [20.5, 32, 12, 51], glass: [40, 16, 19, 37], chest: [5.5, 70, 15, 25],
  vase: [34, 54, 9, 28], torchL: [32.5, 30, 3.5, 21], torchR: [64, 30, 3.5, 21], arch: [81, 18, 15, 72],
};
const R5B = {
  boss: [43, 39, 14, 42], curtain: [81, 12, 15, 78], clock: [25, 28, 9, 54], portal: [42, 21, 16, 18], carpet: [36, 85, 28, 15], arch: [3, 18, 15, 72],
};

// 마을마다 퀴즈 쪽지가 알려 주는 것 (숫자 대신 화살표·그림·점·음)
const R2_TOK = ['↑', '→', '↑', '←'];
const CANDY = ['🍭', '🍩', '🍪', '🧁', '🍬', '🍫'];
const R3_TOK = ['🍩', '🍭', '🧁', '🍪'];
const R4_TOK = [7, 5, 3, 6, 9];
const R5_TOK = ['솔', '미', '도', '미'];
const R6_TOK = ['BR', 'CA', 'KR', 'FR'];
const FLAGS = ['KR', 'CN', 'JP', 'US', 'CA', 'BR', 'FR', 'IT'];
// 7·8마을 물건 자리 (그림 기준 %, 그림을 받은 뒤 맞춤)
const R7A = { umbrella: [2, 68, 8, 22], dino: [10, 38, 20, 46], painting: [28.5, 35, 8.5, 20], pedestals: [35, 68, 30, 17], shadow: [39.5, 40, 21, 26], armor: [65, 45, 8, 32], desk: [74, 61, 11.5, 18], door: [86.5, 35, 11.5, 51] };
const R7B = { door: [5, 35, 9.5, 51], mummy: [23.5, 36, 10.5, 42], laser: [41.5, 38, 17, 36], vault: [61.5, 40, 18.5, 33], crown: [83, 50, 11.5, 37], window: [46, 12, 8, 13] };
const R8A = { booth: [4.5, 36, 17.5, 46], fountain: [23, 50, 17, 25], board: [42.5, 42, 14.5, 28], bench: [39, 75, 22, 20], shop: [61, 43, 15.5, 32], gate: [79, 30, 19, 50], moon: [29.5, 9, 8.5, 15] };
const R8B = { gate: [9, 62, 9, 21], cave: [18, 39, 26, 40], photo: [44.5, 69, 10.5, 27], hut: [62.5, 39, 27, 40], tree: [76, 2, 22, 36], bucket: [73, 81, 9.5, 15] };
const R7_TOK = ['R', 'B', 'Y', 'P'];
const R8_TOK = ['🦁', '🐘', '🦒', '🐧', '🐼'];
const ANIMALS = ['🦁', '🐘', '🦒', '🐧', '🐒', '🦓', '🐻', '🐼'];
const R9A = { window: [5, 10, 9.5, 40], piano: [3, 52, 19, 38], board: [24, 30, 24, 26], desk: [29.5, 58, 18.5, 27], box: [51, 54, 16, 28], shelf: [68.5, 34, 15, 44], door: [86.5, 28, 9.5, 58] };
const R9B = { door: [4, 27, 10, 55], mirror: [23, 34, 12, 38], lockers: [39.5, 38, 21, 42], trash: [62, 64, 6, 15], portrait: [70, 35, 8, 18], stairs: [79, 16, 16.5, 72] };
const R10A = { snack: [2, 40, 22, 45], hats: [26, 42, 19, 38], gacha: [46, 51, 8, 28], lantern: [52.5, 81, 8.5, 15], shoes: [57, 41, 19, 40], gate: [79.5, 37, 17.5, 45] };
const R10B = { stairs: [2, 30, 16, 55], cauldron: [23.5, 50, 14, 30], witch: [40, 34, 20, 54], shelf: [63.5, 34, 15.5, 44], window: [84, 31, 11.5, 34] };
const SPOOKY = ['👻', '🦇', '🕯️', '🎃', '🕸️', '🌙', '⭐', '🔔'];
const R9_TOK = ['🦇', '🎃', '🌙', '🔔', '⭐'];
const FOODS = ['🍡', '🌭', '🍙', '🧃', '🍢', '🍩', '🍦', '🍿'];
const R10_TOK = ['🍡', '🌭', '🍙', '🧃', '🍿'];



export const JOKE_TOTAL = [65, 56]; // 부마다 숨은 장난({ e: … }) 개수 — 고치면 같이 바꾸기

export const ROOMS = [
  /* ---------------- 1마을 · 구름 다락방 ---------------- */
  {
    id: 'cloud',
    village: 1,
    name: '구름 다락방',
    img: 'assets/rooms/room1.jpg',
    code: '416', // 쪽지 세 장의 숫자 → 금고 비밀번호
    items: {
      flashlight: { icon: '🔦', name: '손전등' },
      q1: { icon: '📜', name: '쪽지 1', quiz: 0 },
      q2: { icon: '📜', name: '쪽지 2', quiz: 1 },
      q3: { icon: '📜', name: '쪽지 3', quiz: 2 },
      rainbow: { icon: '🌈', name: '무지개 쪽지', note: 'rainbow' },
      key: { icon: '🗝️', name: '황금 열쇠' },
    },
    darks: [{ id: 'underbed', rect: [62, 75, 24.5, 13], lit: 'lit' }],
    spots: [
      {
        id: 'pillow', rect: [79.5, 55, 10.5, 12],
        click: (g) => g.once('pillow', () => { g.sound('pop'); g.give('flashlight', '베개 밑에서 손전등을 찾았다!'); }, ['폭신한 베개다.', '베개를 껴안으니 잠이 솔솔…', { e: '💤', t: '베개 싸움 한 판! 퍽퍽! …혼자 하니까 재미없다.' }]),
      },
      {
        id: 'underbed', rect: [62, 75, 24.5, 13],
        click: (g) => {
          if (!g.flag('lit')) {
            if (!g.has('flashlight')) return g.locked('침대 밑이 너무 어둡다.');
            g.set('lit');
            g.say('손전등으로 비추니 무언가 보인다!');
          }
          g.once('underbed', () => g.give('q1', '침대 밑에서 쪽지를 찾았다!'), ['먼지뿐이다.', '에취! 먼지가 코에 들어갔다.', { e: '🧦', t: '침대 밑에서 3년 묵은 양말이 나왔다! 으웩!' }]);
        },
      },
      {
        id: 'frame', rect: [25, 33.5, 12.5, 16.5],
        click: (g) => g.once('frame', () => g.give('q2', '액자 뒤에 쪽지가 붙어 있다!'), ['무지개 그림이다.', '그림 속 무지개가 살짝 웃은 것 같다…?', { e: '👀', t: '그림 속 구름이 눈을 깜빡였다! 헉!' }]),
      },
      {
        id: 'shelf', rect: [2.5, 59.5, 18.5, 33],
        click: (g) => g.once('shelf', () => g.give('q3', '두루마리 속에 쪽지가 있다!'), ['동화책이 꽂혀 있다.', '「잠자는 숲속의 공주」… 여기 딱 맞는 책이다.', { e: '📚', t: '책 한 권을 뽑았더니 우르르 쏟아졌다! 다시 꽂자…' }]),
      },
      {
        id: 'safe', rect: [6.5, 47.5, 9.5, 12],
        click: (g) => {
          if (g.flag('safe')) return g.fun(['텅 빈 금고다.', '금고에 대고 야호~ 메아리가 울린다.', { e: '🪙', t: '금고 구석에서 10원을 주웠다! …꿈속 돈이라 못 쓴다.' }]);
          g.openLock({
            title: '금고',
            onOpen: () => { g.set('safe'); g.give('rainbow', '금고 안에 무지개 쪽지가 있다!'); },
          });
        },
      },
      {
        id: 'window', rect: [63, 28, 14.5, 24.5],
        click: (g) => {
          if (g.flag('rainbowDone')) return g.fun(['구름이 반짝반짝 빛난다.', '구름이 솜사탕 같다. 배고프다…', { e: '💖', t: '구름 하나가 하트 모양으로 변했다!' }]);
          if (!g.flag('safe')) return g.locked('창문이 꽉 닫혀 있다.');
          g.openOrder('clouds', () => { g.set('rainbowDone'); g.say('철컥! 어디선가 자물쇠 풀리는 소리가 났다.', 'unlock'); });
        },
      },
      {
        id: 'drawer', rect: [87, 69, 11.5, 24],
        click: (g) => {
          if (!g.flag('rainbowDone')) return g.locked('서랍이 꽉 잠겨 있다.');
          g.once('drawer', () => { g.sound('drawer'); g.give('key', '서랍 속에서 황금 열쇠를 찾았다!'); }, ['빈 서랍이다.', '서랍을 열었다 닫았다… 덜컥덜컥.', { e: '🍬', t: '서랍 안쪽에 녹은 사탕이 붙어 있다. 끈적끈적!' }]);
        },
      },
      {
        id: 'door', rect: [42.5, 26, 15.5, 52],
        click: (g) => {
          if (!g.has('key')) return g.locked('문이 잠겨 있다. 금색 열쇠 구멍이 있다.');
          g.take('key');
          g.escape();
        },
      },
      {
        id: 'mobile', rect: [58.5, 9, 7.5, 19],
        click: (g) => g.star('모빌 속에 황금 별이 숨어 있었다!', ['별 모빌이 빙글빙글 돈다.', '모빌을 툭 치니 더 빨리 돈다!', { e: '💫', t: '너무 빨리 돌려서 내 눈도 빙글빙글…' }]),
      },
      { id: 'rug', rect: [36, 83, 25, 13], fun: ['폭신폭신한 러그다.', '러그 위에서 데굴데굴 굴렀다.', { e: '🐞', t: '러그 밑에서 무당벌레가 손을 흔든다! 안녕~' }] },
      { id: 'sky', rect: [78, 16, 7, 12], fun: ['천창으로 하늘이 보인다.', '구름이 엄청 빨리 지나간다. 슝슝!', { e: '🐦', t: '새 한 마리가 천창에 부딪혔다. 콩! …괜찮아 보인다.' }] },
    ],
    notes: {
      rainbow: { kind: 'dots', colors: ['#6bd96b', '#ff5d73', '#4fa8ff', '#ffd93d', '#ff9f43'] },
    },
    puzzles: {
      clouds: {
        title: '창밖 구름',
        kind: 'window',
        // 창문 그림 속 위치(%)와 색 — answer는 누를 순서
        buttons: [
          { color: '#ff6b6b', x: 26, y: 26 },
          { color: '#ffa94d', x: 72, y: 26 },
          { color: '#ffd84d', x: 50, y: 48 },
          { color: '#69db7c', x: 28, y: 72 },
          { color: '#4dabf7', x: 72, y: 72 },
        ],
        answer: [3, 0, 4, 2, 1],
      },
    },
    hints: (g) => {
      if (!g.has('flashlight') && !g.flag('lit')) return '폭신한 곳 밑을 들춰 봐!';
      if (!g.got('q1')) return '어두운 곳은 빛으로 비춰 봐.';
      if (!g.got('q2') || !g.got('q3')) return '벽에 걸린 그림이랑 책장도 수상해.';
      if (!g.quizDone(3)) return '가방 속 쪽지를 눌러 봐!';
      if (!g.flag('safe')) return '쪽지 숫자를 차례대로 금고에!';
      if (!g.flag('rainbowDone')) return '무지개 쪽지 색 순서대로 창밖 구름을!';
      if (!g.got('key')) return '철컥 소리는 침대 옆에서 났어!';
      return '황금 열쇠로 문을 열자!';
    },
  },

  /* ---------------- 2마을 · 시계탑 기계실 ----------------
     새로 나오는 것: 영어 시각 읽기(시계 맞추기), 물건 합치기, 전기 켜기 순서 */
  {
    id: 'clock',
    village: 2,
    name: '시계탑 기계실',
    img: 'assets/rooms/room2.jpg',
    code: '↑→↑←',
    codeType: 'arrow',
    tokens: R2_TOK,
    dim: 'power',
    glows: [{ rect: [40, 0, 20, 26], on: 'power' }],
    items: {
      q1: { icon: '📜', name: '쪽지 1', quiz: 0 },
      q2: { icon: '📜', name: '쪽지 2', quiz: 1 },
      q3: { icon: '📜', name: '쪽지 3', quiz: 2 },
      q4: { icon: '📜', name: '쪽지 4', quiz: 3 },
      smallkey: { icon: '🔑', name: '작은 열쇠' },
      gear: { icon: '⚙️', name: '녹슨 톱니' },
      oil: { icon: '🛢️', name: '기름통' },
      shiny: { icon: '✨', name: '반짝 톱니' },
    },
    combine: [{ a: 'gear', b: 'oil', result: 'shiny', text: '기름을 바르니 톱니가 반짝반짝해졌다!' }],
    spots: [
      {
        id: 'board', rect: [84.5, 28, 11, 29],
        click: (g) => { g.set('board'); g.note('board', '칠판'); },
      },
      {
        id: 'clock', rect: [42, 19, 16, 27],
        click: (g) => {
          if (g.flag('clock')) return g.fun(['째깍째깍 잘 간다.', '시계 소리에 맞춰 고개를 까딱까딱.', { e: '🐦', t: '뻐꾹! 시계에서 뻐꾸기가 튀어나왔다 들어갔다!' }]);
          g.puzzle('clock', () => { g.set('clock'); g.sound('bong'); g.give('smallkey', '댕~! 시계 아래에서 작은 열쇠가 떨어졌다!'); });
        },
      },
      {
        id: 'chest', rect: [20, 71, 14, 18],
        click: (g) => {
          if (g.flag('chest')) return g.fun(['텅 빈 상자다.', '상자 속에 들어가 앉아 봤다. 딱 맞는다.', { e: '📦', t: '상자 뚜껑을 덮고 숨바꼭질! …찾아 줄 사람이 없다.' }]);
          if (!g.has('smallkey')) return g.locked('작은 자물쇠로 잠겨 있다.');
          g.take('smallkey');
          g.sound('creak');
          g.set('chest');
          g.gives(['gear', 'q3'], '상자 안에 톱니와 쪽지가 들어 있다!');
        },
      },
      {
        id: 'can', rect: [34.5, 74, 8, 13.5],
        click: (g) => g.once('can', () => g.give('oil', '주전자 속에 기름이 들어 있다!'), ['빈 주전자다.', '주전자 뚜껑이 달그락달그락.', { e: '💦', t: '주전자를 흔들었더니 마지막 한 방울이 신발에 똑!' }]),
      },
      {
        id: 'gears', rect: [68.5, 55, 15.5, 37],
        click: (g) => {
          if (g.flag('gears')) return g.fun(['톱니바퀴가 힘차게 돈다.', '철컥철컥 소리가 리듬 같다. 쿵짝쿵짝!', { e: '🤖', t: '톱니 박자에 맞춰 로봇 춤을 췄다! 삐리삐리~' }]);
          const fix = () => g.puzzle('gears', () => { g.set('gears'); g.sound('machine'); g.say('철컥철컥! 톱니바퀴가 돌아가기 시작했다!'); });
          if (g.flag('geared')) return fix();
          if (g.has('shiny')) {
            g.take('shiny');
            g.set('geared');
            g.say('딱 맞는다! 그런데 톱니 방향이 엉망이다.', 'clunk');
            return setTimeout(fix, 900);
          }
          if (g.has('gear')) return g.locked('녹이 슬어서 끼워지지 않는다.');
          g.locked('톱니 하나가 빠져 있다.');
        },
      },
      {
        id: 'lever', rect: [62.5, 68, 5.5, 23],
        click: (g) => {
          if (g.flag('power')) return g.fun(['손잡이가 내려가 있다.', '손잡이에 매달려 봤다. 대롱대롱~', { e: '⚡', t: '손잡이를 만졌더니 찌릿! 머리카락이 쭈뼛 섰다!', s: 'zap' }]);
          if (!g.flag('gears')) return g.locked('꿈쩍도 하지 않는다.');
          g.set('power');
          g.say('덜컹! 기계실에 불이 들어왔다!', 'power');
          g.glowAt(50, 10);
        },
      },
      {
        id: 'bulb', rect: [46.5, 5, 7, 13],
        click: (g) => {
          if (!g.flag('power')) return g.say('불이 꺼진 전구다.');
          g.once('bulb', () => g.give('q4', '전구 불빛에 천장의 쪽지가 보인다!'), ['전구가 환하게 빛난다.', '전구를 오래 봤더니 눈앞에 점이 둥둥…', { e: '💡', t: '번뜩! 좋은 생각이 났다… 까먹었다.' }]);
        },
      },
      {
        id: 'keypad', rect: [57.5, 61.5, 4.5, 9.5],
        click: (g) => {
          if (!g.flag('power')) return g.locked('화면이 꺼져 있다.');
          if (g.flag('open')) return g.fun(['초록불이 켜져 있다.', '버튼을 아무렇게나 눌렀다. 삑삑빅빅!', { e: '🎵', t: '버튼으로 학교종이 땡땡땡을 연주했다!' }]);
          g.openArrowLock({ title: '화살표 판', code: R2_TOK, onOpen: () => { g.set('open'); g.say('삐빅! 철문 잠금이 풀렸다!', 'unlock'); } });
        },
      },
      {
        id: 'vault', rect: [43.5, 50, 13, 35],
        click: (g) => {
          if (!g.flag('open')) return g.locked('꿈쩍도 않는 철문이다.');
          g.escape();
        },
      },
      {
        id: 'hammer', rect: [24.5, 53, 6, 14],
        click: (g) => g.once('hammer', () => g.give('q1', '망치 손잡이에 쪽지가 감겨 있다!'), ['튼튼한 망치다.', '망치로 바닥을 톡톡. 통통 소리가 난다.', { e: '🔨', t: '다시 보니 뿅망치였다! 뿅! 뿅!' }]),
      },
      { id: 'wrench', rect: [31, 53.5, 4, 13], fun: ['스패너가 걸려 있다.', '스패너를 들어 보니 엄청 무겁다. 끙!', { e: '🎸', t: '스패너로 기타 치는 흉내! 띠리링~' }] },
      {
        id: 'window', rect: [4, 16, 13, 52],
        click: (g) => g.once('window', () => g.give('q2', '창틀에 쪽지가 끼워져 있다!'), ['노을빛 하늘이 보인다.', '창밖으로 새들이 시계탑을 빙빙 돈다.', { e: '🕊️', t: '비둘기가 창틀에 앉아 나를 빤히 본다. 구구?' }]),
      },
      {
        id: 'toolbox', rect: [31, 41.5, 8.5, 9.5],
        click: (g) => g.star('공구 상자 안에 황금 별이 숨어 있었다!', ['공구가 가득하다.', '드라이버, 펜치, 줄자… 없는 게 없다.', { e: '📏', t: '줄자를 쭉 뽑았다가 놓쳤다! 촤르륵 탁! 손가락 아야!' }]),
      },
    ],
    notes: {
      board: { kind: 'chalk', text: 'half past three', size: 54 },
    },
    puzzles: {
      clock: { title: '벽시계', kind: 'clock', start: [10, 10], answer: [3, 30] },
      gears: { title: '톱니바퀴', kind: 'gears', start: [1, 3, 2] },
    },
    hints: (g) => {
      if (!g.flag('clock')) return g.flag('board') ? 'half past three = 3시 반! 벽시계를 맞춰 봐.' : '칠판에 뭔가 적혀 있어!';
      if (!g.flag('chest')) return '작은 열쇠가 맞는 자물쇠가 있어!';
      if (!g.flag('gears')) {
        if (!g.got('oil')) return '녹슨 톱니엔 기름이 필요해!';
        if (!g.got('shiny')) return '가방에서 톱니랑 기름통을 차례로 눌러 봐!';
        if (!g.flag('geared')) return '반짝 톱니를 기계에 끼워 봐!';
        return '톱니를 누르면 옆 톱니도 같이 돌아! 빨간 화살표를 모두 위로!';
      }
      if (!g.flag('power')) return '기계 옆 손잡이를 당겨 봐!';
      if (!g.got('q1') || !g.got('q2') || !g.got('q4')) return '선반, 창가, 전구… 쪽지가 더 있어!';
      if (!g.quizDone(4)) return '가방 속 쪽지를 눌러 봐!';
      if (!g.flag('open')) return '쪽지 화살표를 차례대로 화살표 판에!';
      return '철문을 열고 나가자!';
    },
  },

  /* ---------------- 3마을 · 과자 가게 ----------------
     새로 나오는 것: 방 두 칸(가게·부엌), 영어 글자 자물쇠, 영어 레시피 순서, 여러 물건이 함께 필요 */
  {
    id: 'candy',
    village: 3,
    name: '과자 가게',
    code: '🍩🍭🧁🍪',
    codeType: 'symbol',
    tokens: R3_TOK,
    items: {
      q1: { icon: '📜', name: '쪽지 1', quiz: 0 },
      q2: { icon: '📜', name: '쪽지 2', quiz: 1 },
      q3: { icon: '📜', name: '쪽지 3', quiz: 2 },
      q4: { icon: '📜', name: '쪽지 4', quiz: 3 },
      coin: { icon: '🪙', name: '동전' },
      cutter: { icon: '💝', name: '하트 틀' },
      recipe: { icon: '📖', name: '레시피', note: 'recipe' },
      basket: { icon: '🧺', name: '재료 바구니' },
      heartkey: { icon: '💗', name: '하트 열쇠' },
    },
    views: [
      {
        img: 'assets/rooms/room3a.jpg',
        spots: [
          {
            id: 'register', rect: [9, 64, 13, 18],
            click: (g) => g.once('register', () => { g.sound('register'); g.give('coin', '띵! 계산대 서랍에서 동전이 나왔다!'); }, ['텅 빈 계산대다.', '계산대를 두드리니 띵띵 소리가 난다.', { e: '🧾', t: '어서 오세요~ 가게 주인 놀이를 했다!' }]),
          },
          {
            id: 'gumball', rect: [72, 37, 8.5, 46],
            click: (g) => {
              if (g.got('q1')) return g.fun(['알록달록 사탕이 가득하다.', '사탕 기계 유리에 얼굴을 대니 얼굴이 동그랗게 보인다.', { e: '🍬', t: '아까 나온 사탕을 몰래 먹었다. 쉿! 비밀이다.' }]);
              if (!g.has('coin')) return g.locked('동전을 넣는 구멍이 있다.');
              g.take('coin');
              g.sound('gumball');
              setTimeout(() => g.give('q1', '드르륵! 사탕과 함께 쪽지가 굴러 나왔다!'), 600);
            },
          },
          {
            id: 'display', rect: [22.5, 52, 17.5, 28],
            click: (g) => {
              if (g.flag('display')) return g.fun(['맛있어 보이지만 먹으면 안 된다.', '침이 꼴깍…', { e: '🍰', t: '케이크 크림을 손가락으로 콕! …아무도 못 봤겠지?' }]);
              g.puzzle('cake', () => { g.set('display'); g.sound('ding'); g.give('q2', '진열장이 열리고 케이크 받침 밑에서 쪽지가 나왔다!'); });
            },
          },
          {
            id: 'jars', rect: [20.5, 41, 18, 10.5],
            click: (g) => g.once('jars', () => g.give('cutter', '쿠키 병 속에 하트 틀이 들어 있다!'), ['쿠키가 가득하다.', '쿠키 냄새가 솔솔… 배에서 꼬르륵.', { e: '🍪', t: '쿠키 하나 와앙! 바삭바삭~ 꿈속 쿠키는 살 안 찐다!' }]),
          },
          { id: 'board', rect: [61, 32, 9.5, 23], click: (g) => { g.set('menu'); g.note('menu', '칠판'); } },
          {
            id: 'door', rect: [43, 29, 14, 50],
            click: (g) => {
              if (!g.has('heartkey')) return g.locked('하트 모양 열쇠 구멍이 있다.');
              g.take('heartkey');
              g.escape();
            },
          },
          { id: 'jelly', rect: [82, 70, 11, 27], click: (g) => g.star('젤리 사이에 황금 별이 섞여 있었다!', ['곰돌이 젤리가 가득하다.', '젤리 곰들이 나를 쳐다본다…', { e: '🐻', t: '젤리 곰 하나가 윙크했다! 찡긋!' }]) },
          { id: 'arch', rect: [85, 20, 10, 46], click: (g) => g.view(1) },
          { id: 'window', rect: [5, 9, 10, 56], fun: ['사탕 나무가 보인다.', '사탕 나무에 막대사탕이 주렁주렁!', { e: '☁️', t: '창밖으로 솜사탕 구름이 둥둥 떠간다. 한 입만…' }] },
          { id: 'lamp', rect: [45.5, 4, 9, 14], fun: ['사탕 무늬 전등이다.', '전등을 핥아 볼까…? 아니다, 참자.', { e: '🍭', t: '전등을 톡 치니 막대사탕처럼 빙글빙글 돈다!' }] },
        ],
      },
      {
        img: 'assets/rooms/room3b.jpg',
        spots: [
          {
            id: 'cupboard', rect: [65.5, 35, 14, 16],
            click: (g) => {
              if (g.flag('cupboard')) return g.fun(['텅 빈 찬장이다.', '찬장 안에서 계피 냄새가 난다.', { e: '🐭', t: '찬장 구석에서 생쥐가 찍찍! 치즈를 들고 도망갔다!' }]);
              g.openLock({
                title: '찬장', code: 'CAKE', chars: 'letters',
                onOpen: () => { g.set('cupboard'); g.sound('creak'); g.gives(['recipe', 'q3'], '찬장 안에 레시피와 쪽지가 있다!'); },
              });
            },
          },
          {
            id: 'fridge', rect: [20, 39, 14, 43],
            click: (g) => {
              if (g.flag('fridge')) return g.fun(['시원한 냉장고다.', '냉장고 문을 열고 얼굴을 넣었다. 시원하다~', { e: '🥶', t: '너무 오래 열었더니 콧물이 얼었다! 덜덜…' }]);
              g.openLock({ title: '냉장고', chars: CANDY, code: R3_TOK, onOpen: () => { g.set('fridge'); g.sound('creak'); g.give('basket', '냉장고에서 재료 바구니를 꺼냈다!'); } });
            },
          },
          {
            id: 'oven', rect: [41.5, 58, 17, 25],
            click: (g) => {
              if (g.flag('baked')) return g.fun(['따끈따끈한 오븐이다.', '오븐 유리에 비친 내 얼굴이 빵처럼 보인다.', { e: '🍞', t: '오븐에서 빵 하나가 톡 튀어나왔다! 앗 뜨거!' }]);
              if (g.flag('dough')) {
                if (!g.has('cutter')) return g.locked('반죽 완성! 모양 틀이 있으면 좋을 텐데…');
                g.take('cutter');
                g.set('baked');
                g.sound('oven');
                return g.give('heartkey', '띵! 하트 모양 쿠키 열쇠가 구워졌다!');
              }
              if (!g.has('recipe')) return g.locked('무엇을 넣어야 할지 모르겠다.');
              if (!g.has('basket')) return g.locked('재료가 하나도 없다.');
              g.puzzle('recipe', () => {
                g.take('basket');
                g.take('recipe');
                g.set('dough');
                if (g.has('cutter')) {
                  g.take('cutter');
                  g.set('baked');
                  g.sound('oven');
                  g.give('heartkey', '띵! 하트 모양 쿠키 열쇠가 구워졌다!');
                } else g.say('반죽 완성! 모양 틀이 있으면 좋을 텐데…', 'unlock');
              });
            },
          },
          {
            id: 'book', rect: [81.5, 69.5, 9, 6],
            click: (g) => g.once('book', () => g.give('q4', '요리책 사이에 쪽지가 끼워져 있다!'), ['요리책이다.', '「세상에서 제일 쉬운 라면 끓이기」… 이것만 알면 된다.', { e: '🍜', t: '요리책을 펼쳤더니 라면 냄새가 났다! 꿀꺽.' }]),
          },
          { id: 'table', rect: [76, 76, 22, 16], fun: ['작은 나무 탁자다.', '탁자 위에 쿠키 부스러기가 떨어져 있다.', { e: '🐜', t: '개미 세 마리가 부스러기를 영차영차 나른다!' }] },
          { id: 'counter', rect: [4, 72, 15.5, 12], fun: ['밀대와 그릇이 놓여 있다.', '밀대를 굴려 보았다. 데굴데굴~', { e: '☁️', t: '밀가루 봉지를 건드렸다! 푸핫, 얼굴이 하얘졌다!' }] },
          { id: 'sink', rect: [39, 84, 22, 16], fun: ['물이 똑똑 떨어진다.', '수도꼭지를 꽉 잠갔다. …또 똑똑.', { e: '🥛', t: '수도꼭지를 틀었더니 딸기우유가 나온다!?' }] },
          { id: 'shelf', rect: [67, 61, 12, 19], fun: ['접시가 가득하다.', '접시를 하나 꺼내 손가락 위에서 돌려 봤다.', { e: '🍽️', t: '접시 돌리기 성공! …아슬아슬했다.' }] },
          { id: 'window2', rect: [37.5, 25, 25, 33], fun: ['막대 사탕 나무가 보인다.', '창문에 입김을 불고 하트를 그렸다.', { e: '🐿️', t: '다람쥐가 막대사탕을 들고 창밖을 지나갔다!' }] },
          { id: 'arch', rect: [5, 17, 11, 54], click: (g) => g.view(0) },
        ],
      },
    ],
    notes: {
      menu: { kind: 'chalk', text: '🎂 = c _ _ e', size: 56 },
      recipe: {
        kind: 'words',
        lines: [{ t: '1. egg' }, { t: '2. milk' }],
        back: { lines: [{ t: '3. chocolate' }, { t: '4. banana' }] },
      },
    },
    puzzles: {
      cake: {
        title: '진열장', kind: 'tiles', n: 3, img: 'assets/rooms/room3a.jpg',
        crop: [23, 50, 16, 28.4], start: [1, 0, 3, 2, 0, 1, 3, 0, 2],
      },
      recipe: {
        title: '오븐', kind: 'board', style: 'candy',
        buttons: [
          { icon: '🍌', color: '#ffe680', x: 20, y: 30, size: 92 },
          { icon: '🥚', color: '#fff4dc', x: 50, y: 30, size: 92 },
          { icon: '🍎', color: '#ffb3b3', x: 80, y: 30, size: 92 },
          { icon: '🥛', color: '#e6f4ff', x: 20, y: 72, size: 92 },
          { icon: '🧀', color: '#ffe9a8', x: 50, y: 72, size: 92 },
          { icon: '🍫', color: '#d9b08c', x: 80, y: 72, size: 92 },
        ],
        answer: [1, 3, 5, 0],
      },
    },
    hints: (g) => {
      if (!g.got('recipe')) return g.flag('menu') ? '찬장 자물쇠에 케이크를 영어로!' : '가게 칠판을 봐!';
      if (!g.got('q1')) return g.got('coin') ? '동전으로 사탕 기계를 돌려 봐!' : '계산대 서랍을 열어 봐!';
      if (!g.got('q2')) return '진열장 그림 조각을 눌러 돌려서 맞춰 봐!';
      if (!g.got('q4')) return '부엌 탁자 위 책도 살펴봐!';
      if (!g.quizDone(4)) return '가방 속 쪽지를 눌러 봐!';
      if (!g.got('basket')) return '쪽지 그림 순서대로 냉장고 자물쇠를!';
      if (!g.flag('dough')) return '레시피 뒷면도 봐! 순서대로 오븐에 넣어.';
      if (!g.got('heartkey')) return g.got('cutter') ? '하트 틀을 들고 오븐을 눌러 봐!' : '쿠키 병 속을 살펴봐!';
      return '하트 열쇠로 가게 문을 열자!';
    },
  },

  /* ---------------- 4마을 · 별빛 도서관 ----------------
     새로 나오는 것: 불을 켜야 보이는 어두운 방, 돋보기로 읽기(합치기), 별 지도 따라 별 고르기, 다섯 자리 금고 */
  {
    id: 'library',
    village: 4,
    name: '별빛 도서관',
    code: '75369',
    codeType: 'dot',
    tokens: R4_TOK,
    items: {
      q1: { icon: '📜', name: '쪽지 1', quiz: 0 },
      q2: { icon: '📜', name: '쪽지 2', quiz: 1 },
      q3: { icon: '📜', name: '쪽지 3', quiz: 2 },
      q4: { icon: '📜', name: '쪽지 4', quiz: 3 },
      q5: { icon: '📜', name: '쪽지 5', quiz: 4 },
      bulb: { icon: '💡', name: '별빛 전구' },
      magnifier: { icon: '🔍', name: '돋보기' },
      oldnote: { icon: '📃', name: '낡은 쪽지', desc: '글씨가 너무 작아서 안 보인다.' },
      moonnote: { icon: '🌙', name: '달 쪽지', note: 'moon' },
      starbook: { icon: '📘', name: '별자리 책' },
      starmap: { icon: '🗺️', name: '별 지도', note: 'starmap' },
      colornote: { icon: '🎨', name: '색깔 쪽지', note: 'colors' },
    },
    combine: [{ a: 'oldnote', b: 'magnifier', result: 'moonnote', text: '돋보기로 보니 글씨가 보인다!' }],
    views: [
      {
        img: 'assets/rooms/room4a.jpg',
        dim: 'lamp',
        glows: [{ rect: [36, 44, 16, 22], on: 'lamp' }],
        spots: [
          {
            id: 'globe', rect: [32, 71, 5.5, 21],
            click: (g) => g.once('globe', () => { g.sound('globe'); g.give('bulb', '지구본을 돌리자 별빛 전구가 굴러 나왔다!'); }, ['빙글빙글 지구본이다.', '지구본을 엄청 세게 돌렸다! 휘이잉~', { e: '🌏', t: '손가락으로 딱 멈췄더니… 우리나라! 대박!' }]),
          },
          {
            id: 'lamp', rect: [40, 50, 6.5, 15],
            click: (g) => {
              if (g.flag('lamp')) return g.fun(['스탠드가 환하게 켜져 있다.', '스탠드를 껐다 켰다… 딸깍딸깍.', { e: '🐰', t: '스탠드 불빛에 손 그림자로 토끼를 만들었다! 깡충~' }]);
              if (!g.has('bulb')) return g.locked('스탠드에 전구가 없다.');
              g.take('bulb');
              g.set('lamp');
              g.say('탁! 스탠드를 켜니 방이 환해졌다!', 'lamp');
              g.glowAt(43, 55);
            },
          },
          {
            id: 'magnifier', rect: [46, 64, 6, 4],
            click: (g) => { if (lit(g)) g.once('magnifier', () => g.give('magnifier', '돋보기를 챙겼다!'), ['책상이 깨끗하다.', '책상에 낙서가 있다. 「도서관 너무 조용해…」', { e: '🐛', t: '책상 틈에서 책벌레가 꼬물꼬물 나왔다!' }]); },
          },
          {
            id: 'drawer', rect: [37.5, 68, 7, 18],
            click: (g) => { if (lit(g)) g.once('drawer', () => { g.sound('drawer'); g.give('oldnote', '서랍 속에 낡은 쪽지가 있다!'); }, ['빈 서랍이다.', '서랍에서 오래된 연필 냄새가 난다.', { e: '✏️', t: '서랍 구석에서 몽당연필 100자루가 나왔다!' }]); },
          },
          {
            id: 'deskbook', rect: [54.5, 63, 6, 4.5],
            click: (g) => { if (lit(g)) g.once('deskbook', () => g.give('q3', '책갈피 대신 쪽지가 꽂혀 있다!'), ['두꺼운 책이다.', '책을 펴니 글씨가 개미만 하다…', { e: '😴', t: '책을 베개 삼아 잠깐… 쿨쿨. 앗, 여긴 이미 꿈속이지!' }]); },
          },
          {
            id: 'chest', rect: [58, 75, 13, 19],
            click: (g) => {
              if (!lit(g)) return;
              if (g.flag('chest')) return g.fun(['텅 빈 별 상자다.', '상자 안쪽에 별 스티커가 붙어 있다.', { e: '✨', t: '상자를 닫았다 열었더니 반짝이 가루가 펑!' }]);
              g.openLock({
                title: '별 상자', code: 'MOON', chars: 'letters',
                onOpen: () => { g.set('chest'); g.take('moonnote'); g.sound('creak'); g.give('starbook', '상자 안에 별자리 책이 들어 있다!'); },
              });
            },
          },
          {
            id: 'gap', rect: [9.5, 46, 13, 10],
            click: (g) => {
              if (!lit(g)) return;
              if (g.flag('shelf')) return g.fun(['책이 가지런히 꽂혀 있다.', '책 제목을 읽어 봤다. 「별을 세는 법」, 「달에서 라면 먹기」…', { e: '📖', t: '책 한 권이 혼자 펄럭펄럭 넘어간다! …바람인가?' }]);
              if (!g.has('starbook')) return g.locked('책 한 권이 빠진 자리가 있다.');
              g.take('starbook');
              g.sound('clunk');
              g.set('shelf');
              g.gives(['starmap', 'q2'], '책을 꽂자 철컥! 별 지도와 쪽지가 나왔다!');
            },
          },
          {
            id: 'topshelf', rect: [9, 14, 13, 18],
            click: (g) => {
              if (!lit(g)) return;
              if (!g.flag('ladder')) return g.locked('너무 높아서 손이 닿지 않는다.');
              g.once('topshelf', () => g.give('q1', '책장 꼭대기에서 쪽지를 찾았다!'), ['먼지만 쌓여 있다.', '꼭대기에서 내려다보니 아찔하다!', { e: '🦉', t: '책장 꼭대기에서 부엉이가 부엉! 깜짝이야!' }]);
            },
          },
          { id: 'shelf', rect: [3, 58, 19.5, 36], click: (g) => { if (lit(g)) g.fun(['오래된 책이 가득하다.', '책 냄새를 킁킁… 할머니 집 냄새가 난다.', { e: '🤫', t: '책장 사이에서 「쉿! 도서관에선 조용히!」 소리가 들렸다!' }]); } },
          {
            id: 'ladder', rect: [23, 34, 8, 49],
            click: (g) => {
              if (!lit(g)) return;
              if (g.flag('ladder')) return g.fun(['사다리가 책장 꼭대기에 걸쳐 있다.', '사다리를 한 칸씩 세어 봤다. 하나, 둘… 열둘!', { e: '🐒', t: '사다리에 거꾸로 매달려 원숭이 흉내! 우끼끼!' }]);
              g.set('ladder');
              g.say('끼익~ 사다리를 책장 꼭대기에 걸쳤다.', 'ladder');
            },
          },
          { id: 'stairs', rect: [72, 18, 25, 74], click: (g) => g.view(1) },
          { id: 'starlamp', rect: [46.5, 9, 7, 18], fun: ['별 모양 전등이 흔들린다.', '전등을 톡 치니 별 그림자가 방을 빙 돈다.', { e: '⭐', t: '별 전등에서 작은 별똥별이 톡 떨어졌다!' }] },
          { id: 'window', rect: [32, 28, 13, 21], fun: ['별이 총총 빛난다.', '별을 세어 볼까? 하나, 둘, 셋… 졸리다.', { e: '🌠', t: '별똥별이다! 소원을 빌자… 숙제 없어지게 해 주세요!' }] },
        ],
      },
      {
        img: 'assets/rooms/room4b.jpg',
        need: { flag: 'lamp', text: '계단이 너무 어둡다.' },
        spots: [
          {
            id: 'starboard', rect: [30.5, 41, 14, 25],
            click: (g) => {
              if (g.flag('stars')) return g.fun(['별 판이 반짝반짝 빛난다.', '별을 손가락으로 이어 내 이름을 써 봤다.', { e: '🌟', t: '별 판에서 반짝이가 튀어 코에 붙었다! 에취!' }]);
              if (!g.has('starmap')) return g.locked('별이 열두 개… 어떤 별을 눌러야 할지 모르겠다.');
              g.puzzle('stars', () => { g.set('stars'); g.sound('shimmer'); g.take('starmap'); g.give('q4', '별 판 가운데가 열리며 쪽지가 나왔다!'); });
            },
          },
          {
            id: 'telescope', rect: [46, 28, 26, 52],
            click: (g) => {
              if (g.flag('scope')) return g.fun(['반짝이는 별이 가득 보인다.', '망원경으로 달을 보니 토끼가 떡을 찧고 있다!', { e: '👽', t: '망원경 너머에서 외계인이 손을 흔들었다!? 안녕~' }]);
              g.puzzle('mirror', () => { g.set('scope'); g.sound('shimmer'); g.give('colornote', '별빛이 망원경에 닿자 렌즈 뚜껑이 열리며 쪽지가 나왔다!'); });
            },
          },
          {
            id: 'planets', rect: [6.5, 44, 19, 26],
            click: (g) => {
              if (g.flag('planets')) return g.fun(['행성들이 천천히 돈다.', '토성 고리에 손가락을 걸어 봤다. 훌라후프 같다.', { e: '🪐', t: '행성 하나가 데굴데굴 굴러가서 다시 붙였다. 휴!' }]);
              if (!g.has('colornote')) return g.locked('행성을 어떤 순서로 놓아야 할지 모르겠다.');
              g.puzzle('planets', () => { g.set('planets'); g.sound('shimmer'); g.take('colornote'); g.give('q5', '해 모형이 열리며 쪽지가 나왔다!'); });
            },
          },
          {
            id: 'vault', rect: [78, 40, 17, 43],
            click: (g) => {
              if (g.flag('vault')) return g.escape();
              g.openPatternLock({ title: '둥근 금고문', code: R4_TOK, onOpen: () => { g.set('vault'); g.escape(); } });
            },
          },
          { id: 'moon', rect: [64, 9, 6, 9], click: (g) => g.star('초승달에 황금 별이 걸려 있었다!', ['초승달이 웃고 있다.', '초승달한테 손을 흔들었다. 달도 웃는다.', { e: '🌙', t: '초승달에 걸터앉아 그네를 탔다! 쓩~' }]) },
          { id: 'rug', rect: [34, 80, 48, 18], fun: ['별자리 무늬 깔개다.', '깔개 위 별자리를 따라 걸어 봤다. 콩콩콩.', { e: '🐻', t: '큰곰자리 위에서 곰 흉내! 크아앙!' }] },
          { id: 'lantern', rect: [72.5, 42, 3.5, 7.5], fun: ['등불이 흔들린다.', '등불에 손 그림자로 강아지를 만들었다. 멍멍!', { e: '🦋', t: '등불 속에서 반딧불이 나비가 팔랑팔랑 날아갔다!' }] },
          { id: 'stairs', rect: [0, 72, 28, 28], click: (g) => g.view(0) },
        ],
      },
    ],
    notes: {
      moon: { kind: 'text', text: '🌙 = m _ _ n', size: 60 },
      starmap: { kind: 'stars', on: [1, 4, 6, 9, 11] },
      colors: { kind: 'words', lines: [{ t: '1. red' }, { t: '2. blue' }, { t: '3. yellow' }, { t: '4. green' }, { t: '5. purple' }] },
    },
    puzzles: {
      stars: { title: '별 판', kind: 'pick', lines: true, buttons: [{ x: 50.0, y: 11.8 }, { x: 66.2, y: 16.9 }, { x: 78.1, y: 30.9 }, { x: 82.5, y: 50.0 }, { x: 78.1, y: 69.1 }, { x: 66.2, y: 83.1 }, { x: 50.0, y: 88.2 }, { x: 33.8, y: 83.1 }, { x: 21.9, y: 69.1 }, { x: 17.5, y: 50.0 }, { x: 21.9, y: 30.9 }, { x: 33.7, y: 16.9 }], answer: [1, 4, 6, 9, 11] },
      mirror: {
        title: '망원경 별빛', kind: 'mirror', w: 6, h: 4,
        source: { x: 0, y: 0, dir: [1, 0] }, target: { x: 5, y: 3 }, srcIcon: '⭐', tgtIcon: '🔭',
        mirrors: [{ x: 3, y: 0, d: '/' }, { x: 3, y: 2, d: '/' }, { x: 5, y: 2, d: '/' }, { x: 1, y: 2, d: '\\' }, { x: 4, y: 1, d: '/' }, { x: 2, y: 3, d: '/' }],
        blocks: [{ x: 1, y: 1 }, { x: 4, y: 3 }, { x: 0, y: 3 }],
      },
      planets: {
        title: '행성 모형', kind: 'board', style: 'space', center: '☀️',
        buttons: [
          { color: '#6bd96b', x: 20, y: 28, size: 74 },
          { color: '#ff6b6b', x: 80, y: 30, size: 74 },
          { color: '#b48cff', x: 50, y: 13, size: 74 },
          { color: '#4dabf7', x: 22, y: 76, size: 74 },
          { color: '#ffd84d', x: 78, y: 76, size: 74 },
          { color: '#ffa94d', x: 50, y: 88, size: 60 },
        ],
        answer: [1, 3, 4, 0, 2],
      },
    },
    hints: (g) => {
      if (!g.flag('lamp')) return g.got('bulb') ? '전구를 책상 스탠드에 끼워 봐!' : '동그란 지구본을 돌려 봐!';
      if (!g.got('moonnote')) {
        if (!g.got('oldnote')) return '책상 서랍을 열어 봐!';
        if (!g.got('magnifier')) return '책상 위 돋보기를 챙겨!';
        return '가방에서 낡은 쪽지와 돋보기를 차례로 눌러 봐!';
      }
      if (!g.flag('chest')) return '별 상자 자물쇠에 달을 영어로!';
      if (!g.flag('shelf')) return '별자리 책을 책장 빈자리에 꽂아 봐!';
      if (!g.got('q1')) return '사다리를 옮겨서 책장 꼭대기를 봐!';
      if (!g.got('q3')) return '책상 위 책도 펼쳐 봐!';
      if (!g.flag('stars')) return '별 지도대로 위층 별 판을 눌러 봐!';
      if (!g.got('colornote')) return '거울을 눌러 기울여서 별빛을 망원경까지!';
      if (!g.flag('planets')) return '색깔 쪽지 순서대로 행성을 눌러!';
      if (!g.quizDone(5)) return '가방 속 쪽지를 눌러 봐!';
      return '쪽지 점 다섯 개를 차례대로 이어서 금고문을!';
    },
  },

  /* ---------------- 5마을 · 무지개 성 ----------------
     새로 나오는 것: 결계로 막힌 방, 일곱 색 순서, 영어 문장 자물쇠, 졸음 대마왕 연속 퀴즈 */
  {
    id: 'castle',
    village: 5,
    name: '무지개 성',
    bossNeed: 4,
    code: '솔미도미',
    codeType: 'note',
    tokens: R5_TOK,
    items: {
      q1: { icon: '📜', name: '쪽지 1', quiz: 0 },
      q2: { icon: '📜', name: '쪽지 2', quiz: 1 },
      q3: { icon: '📜', name: '쪽지 3', quiz: 2 },
      q4: { icon: '📜', name: '쪽지 4', quiz: 3 },
      alarm: { icon: '⏰', name: '멈춘 자명종', desc: '태엽이 풀려서 멈춰 있다.' },
      windkey: { icon: '🔧', name: '태엽 열쇠' },
      ringer: { icon: '⏰', name: '따르릉 자명종' },
    },
    combine: [{ a: 'alarm', b: 'windkey', result: 'ringer', text: '태엽을 감자 자명종이 째깍째깍 움직인다!' }],
    views: [
      {
        img: 'assets/rooms/room5a.jpg',
        spots: [
          { id: 'painting', rect: R5A.painting, click: (g) => { g.set('painting'); g.note('wake', '성 그림'); } },
          {
            id: 'knight', rect: R5A.knight,
            click: (g) => {
              if (g.flag('shield')) return g.fun(['기사가 방패를 내려놓았다.', '기사 투구를 똑똑 두드렸다. 텅텅 비었다.', { e: '⚔️', t: '기사에게 경례! …기사도 경례했다!?' }]);
              g.openLock({
                title: '기사의 방패', code: 'WAKE', chars: 'letters',
                onOpen: () => { g.set('shield'); g.sound('clunk'); g.give('alarm', '방패 속에 멈춘 자명종이 들어 있다!'); },
              });
            },
          },
          {
            id: 'glass', rect: R5A.glass,
            click: (g) => {
              if (g.flag('barrier')) return g.fun(['무지개 빛이 복도를 비춘다.', '무지개 빛 아래 서니 옷이 알록달록해졌다.', { e: '🌈', t: '무지개 빛에 손을 대니 손가락이 일곱 색깔이 됐다!' }]);
              g.puzzle('glass', () => { g.set('barrier'); g.sound('rainbow'); g.give('q3', '무지개 빛이 쏟아지며 결계가 사라졌다!'); });
            },
          },
          {
            id: 'chest', rect: R5A.chest,
            click: (g) => {
              if (g.flag('chest')) return g.fun(['텅 빈 보물 상자다.', '상자 안에서 종소리가 아직 울린다. 띵~', { e: '👑', t: '상자 바닥에서 종이 왕관을 찾았다! 써 보니 딱 맞다!' }]);
              g.openBellLock({ title: '보물 상자', code: R5_TOK, onOpen: () => { g.set('chest'); g.sound('creak'); g.give('windkey', '보물 상자 안에 태엽 열쇠가 있다!'); } });
            },
          },
          { id: 'vase', rect: R5A.vase, click: (g) => g.once('vase', () => g.give('q1', '꽃 사이에 쪽지가 꽂혀 있다!'), ['향기로운 꽃이다.', '꽃 향기를 킁킁… 에취!', { e: '🐝', t: '꽃 속에서 꿀벌이 윙~ 하고 날아갔다!' }]) },
          { id: 'torchL', rect: R5A.torchL, click: (g) => g.once('torch', () => g.give('q2', '횃불 받침에 쪽지가 끼워져 있다!'), ['횃불이 일렁인다.', '횃불에 손을 쬐니 따뜻하다.', { e: '🍡', t: '횃불에 마시멜로를 구웠다! 노릇노릇~' }]) },
          { id: 'torchR', rect: R5A.torchR, fun: ['횃불이 일렁인다.', '횃불 그림자가 괴물처럼 커졌다. 무섭다…', { e: '🐉', t: '그림자로 용을 만들었다! 크아앙~' }] },
          { id: 'arch', rect: R5A.arch, click: (g) => g.view(1) },
        ],
      },
      {
        img: 'assets/rooms/room5b.jpg',
        need: { flag: 'barrier', text: '무지개 결계가 길을 막고 있다.' },
        spots: [
          {
            id: 'boss', rect: R5B.boss,
            click: (g) => {
              if (g.flag('awake')) return g.boss(() => g.escape());
              if (!g.has('ringer')) {
                return g.fun([{ t: g.has('alarm') ? '드르렁… 멈춘 자명종으로는 안 깬다.' : '드르렁… 쿨쿨… 아무리 불러도 안 일어난다.', s: 'snore' }, { t: '대마왕 코를 간지럽혔다. 에… 에… 에… 안 일어난다.', s: 'snore' }, { e: '💨', t: '드르렁… 뿌웅~ 대마왕이 자면서 방귀를 뀌었다! 으악!', s: 'fart' }]);
              }
              g.take('ringer');
              g.set('awake');
              g.say('따르르르릉!!! 대마왕이 눈을 번쩍 떴다!', 'alarm');
              g.react('cheer');
              setTimeout(() => g.boss(() => g.escape()), 1200);
            },
          },
          { id: 'curtain', rect: R5B.curtain, click: (g) => { g.set('curtain'); g.note('seven', '커튼 뒤 쪽지'); } },
          {
            id: 'clock', rect: R5B.clock,
            click: (g) => {
              if (g.flag('clock')) return g.fun(['째깍째깍 시계가 다시 간다.', '시계추를 따라 고개를 좌우로… 졸리다.', { e: '🐭', t: '시계 속에서 생쥐가 쪼르르! 시계 위로 올라갔다!' }]);
              g.puzzle('clock', () => { g.set('clock'); g.sound('bong'); g.give('q4', '댕댕댕… 시계 속에서 쪽지가 나왔다!'); });
            },
          },
          { id: 'portal', rect: R5B.portal, fun: ['검은 무지개가 빙글빙글 소용돌이친다.', '소용돌이를 보니 어지럽다… 빙글빙글.', { e: '🌀', t: '소용돌이에 양말 한 짝을 던졌다! …사라졌다.' }] },
          { id: 'carpet', rect: R5B.carpet, click: (g) => g.star('카펫 끝에 황금 별이 떨어져 있었다!', ['푹신한 빨간 카펫이다.', '레드카펫을 걸으니 연예인이 된 기분!', { e: '📸', t: '찰칵찰칵! 레드카펫 포즈를 잡았다!' }]) },
          { id: 'arch', rect: R5B.arch, click: (g) => g.view(0) },
        ],
      },
    ],
    notes: {
      wake: { kind: 'text', text: '😴⏰ w _ _ e up!', size: 60 },
      seven: { kind: 'text', text: 'Get up at seven!', size: 48 },
    },
    puzzles: {
      glass: {
        title: '스테인드글라스', kind: 'board', style: 'glass',
        buttons: [
          { color: '#4dabf7', x: 50, y: 15, size: 72 },
          { color: '#ff6b6b', x: 80, y: 32, size: 72 },
          { color: '#9b6bff', x: 80, y: 68, size: 72 },
          { color: '#ffd84d', x: 50, y: 85, size: 72 },
          { color: '#3b4cc0', x: 20, y: 68, size: 72 },
          { color: '#69db7c', x: 20, y: 32, size: 72 },
          { color: '#ffa94d', x: 50, y: 50, size: 72 },
        ],
        // 빨 주 노 초 파 남 보
        answer: [1, 6, 3, 5, 0, 4, 2],
      },
      clock: { title: '괘종시계', kind: 'clock', start: [12, 45], answer: [7, 0] },
    },
    hints: (g) => {
      if (!g.got('alarm')) return g.flag('painting') ? '기사 방패에 w _ _ e up! 일어나!' : '벽에 걸린 그림을 봐!';
      if (!g.flag('barrier')) return '스테인드글라스를 빨주노초파남보 순서로!';
      if (!g.got('q4')) return g.flag('curtain') ? 'seven은 7! 괘종시계를 맞춰 봐.' : '왕좌의 방 커튼 뒤를 살펴봐!';
      if (!g.got('q1') || !g.got('q2')) return '꽃병이랑 횃불도 살펴봐!';
      if (!g.quizDone(4)) return '가방 속 쪽지를 눌러 봐!';
      if (!g.got('windkey')) return '쪽지 음을 차례대로 보물 상자 종으로 쳐 봐!';
      if (!g.got('ringer') && !g.flag('awake')) return '가방에서 자명종과 태엽 열쇠를 차례로 눌러!';
      return '따르릉 자명종으로 대마왕을 깨워!';
    },
  },

  /* ================= 2부 ================= */
  /* ---------------- 6마을 · 꿈나라 공항 (Lesson 1 Where Are You From?) ----------------
     새로 나오는 것: 선 잇기(동물 여행자 ↔ 국기), 움직이는 수하물 벨트, 가방에서 여는 국기 자물쇠, 영어 문장 만들기 */
  {
    id: 'airport',
    village: 6,
    name: '꿈나라 공항',
    code: 'BR-CA-KR-FR',
    codeType: 'flag',
    tokens: R6_TOK,
    items: {
      q1: { icon: '📜', name: '쪽지 1', quiz: 0 },
      q2: { icon: '📜', name: '쪽지 2', quiz: 1 },
      q3: { icon: '📜', name: '쪽지 3', quiz: 2 },
      q4: { icon: '📜', name: '쪽지 4', quiz: 3 },
      passport: { icon: '📘', name: '여권', desc: '빈 여권이다. 도장 칸이 비어 있다.' },
      stamped: { icon: '📗', name: '도장 여권', desc: '쾅! 꿈나라 도장이 찍힌 여권이다.' },
      claim: { icon: '🏷️', name: '수하물표', note: 'claim' },
      suitcase: { icon: '🧳', name: '내 가방', use: 'suitcase' },
      boarding: { icon: '🎫', name: '탑승권' },
    },
    uses: {
      suitcase: (g) => g.openLock({
        title: '국기 자물쇠', chars: FLAGS, code: R6_TOK, face: 'flag',
        onOpen: () => { g.take('suitcase'); g.sound('creak'); g.give('boarding', '찰칵! 가방 안에 탑승권이 들어 있다!'); },
      }),
    },
    views: [
      {
        img: 'assets/rooms/room6a.jpg',
        spots: [
          { id: 'window', rect: [5, 27, 10, 36], fun: ['창밖으로 비행기가 구름 사이를 날아간다.', '비행기 꼬리에 구름이 솜사탕처럼 붙었다.', { e: '✈️', t: '비행기가 날개를 흔들며 인사했다! 안녕~' }] },
          { id: 'plant', rect: [2, 64, 12, 27], click: (g) => g.once('plant', () => g.give('q1', '화분 잎 사이에 쪽지가 끼워져 있다!'), ['커다란 잎 화분이다.', '잎을 만지니 간질간질~', { e: '🐛', t: '잎 뒤에서 애벌레가 여권을 들고 있다!? 어디 가니?' }]) },
          { id: 'clocks', rect: [20.5, 36.5, 18, 9], click: (g) => g.once('clocks', () => g.give('q3', '세계 시계 뒤에 쪽지가 끼워져 있다!'), ['시계 네 개가 모두 다른 시각을 가리킨다.', '어떤 나라는 지금 밤, 어떤 나라는 지금 아침!', { e: '⏰', t: '시계 네 개가 한꺼번에 따르릉! 귀가 멍멍…', s: 'alarm' }]) },
          { id: 'seats', rect: [18, 62, 20.5, 15], click: (g) => g.once('seats', () => g.give('q2', '의자 밑에 쪽지가 떨어져 있다!'), ['푹신한 대기 의자다.', '의자에 앉아 다리를 흔들흔들.', { e: '🥜', t: '의자 틈에서 땅콩 과자가 나왔다! 비행기 간식인가?' }]) },
          { id: 'board', rect: [41, 31.5, 18, 17], fun: ['출발 안내판에 비행기 그림이 반짝인다.', '안내판 칸이 다르르륵 돌아간다!', { e: '🛸', t: '안내판에 UFO도 있다! 어디로 가는 걸까?' }] },
          {
            id: 'counter', rect: [40, 58, 20, 22],
            click: (g) => g.once('bell', () => { g.sound('ding'); g.give('claim', '띵~ 벨을 누르자 카운터 밑에서 수하물표가 툭 나왔다!'); },
              ['체크인 카운터다.', '띵띵띵띵! 벨을 막 눌렀다. …아무도 안 온다.', { e: '🔔', t: '벨을 누르니 벨이 "네, 손님~" 하고 대답했다!?' }]),
          },
          {
            id: 'belt', rect: [28.5, 81, 42.5, 12],
            click: (g) => {
              if (g.got('suitcase')) return g.fun(['텅 빈 컨베이어 벨트다.', '벨트 위에 올라가 볼까? 위잉~', { e: '🧸', t: '벨트 끝에서 곰 인형이 혼자 빙글빙글 돌고 있다!' }]);
              if (!g.has('claim')) return g.locked('벨트가 멈춰 있다. 수하물표가 있어야 짐이 나온다.');
              g.puzzle('belt', () => { g.take('claim'); g.sound('item'); g.give('suitcase', '내 가방을 찾았다! 그런데 국기 자물쇠가 달려 있다.'); });
            },
          },
          {
            id: 'booth', rect: [62.5, 44, 13.5, 34],
            click: (g) => {
              if (g.flag('stamped')) return g.fun(['여권 심사대다.', '도장을 내 손등에 쾅! 찍어 봤다.', { e: '💮', t: '도장을 이마에 찍었다! 참 잘했어요~' }]);
              if (!g.has('passport')) return g.locked('심사대 도장이 쾅쾅 찍을 준비를 하고 있다. 여권이 필요하다.');
              g.puzzle('match', () => { g.take('passport'); g.set('stamped'); g.sound('clunk'); g.gives(['stamped', 'q4'], '쾅! 여권에 도장이 찍혔다! 도장 밑에 쪽지가 붙어 있다!'); });
            },
          },
          { id: 'cart', rect: [76, 63, 9, 19], click: (g) => g.once('cart', () => g.give('passport', '카트 바구니에 여권이 놓여 있다!'), ['바퀴가 덜그럭거리는 카트다.', '카트를 밀고 공항을 한 바퀴! 씽씽~', { e: '🛒', t: '카트에 올라타서 쭉 미끄러졌다! 슈우웅~' }]) },
          { id: 'lamp', rect: [47, 3, 6, 18], fun: ['별 모양 전등이다.', '전등이 빙글 돌며 별 그림자를 뿌린다.', { e: '⭐', t: '별 전등에서 반짝이 가루가 머리 위로 솔솔~' }] },
          { id: 'arch', rect: [87, 33, 8.5, 55], click: (g) => g.view(1) },
        ],
      },
      {
        img: 'assets/rooms/room6b.jpg',
        need: { flag: 'stamped', text: '도장 찍힌 여권이 있어야 탑승구로 갈 수 있다.' },
        spots: [
          { id: 'arch', rect: [4.5, 33, 9.5, 55], click: (g) => g.view(0) },
          { id: 'shop', rect: [17.5, 45, 11, 32], click: (g) => g.star('스노볼 속에 황금 별이 숨어 있었다!', ['면세점 진열장이다. 스노볼이 반짝인다.', '스노볼을 흔들었더니 눈이 펑펑~', { e: '🧸', t: '곰 인형 세 마리가 나를 보고 손을 흔든다!' }]) },
          { id: 'globe', rect: [30.5, 50, 12.5, 38], fun: ['커다란 지구본 조형물이다.', '지구본을 빙글빙글 돌렸다. 우리나라는 어디 있지?', { e: '🌏', t: '손가락으로 딱 멈췄더니… 대한민국! 찾았다!' }] },
          { id: 'window', rect: [44, 33, 24, 23], fun: ['통유리창 밖에 큰 비행기가 기다린다.', '비행기 창문으로 누가 손을 흔든다…?', { e: '🦆', t: '비행기 날개 위에 오리 가족이 줄지어 앉아 있다! 꽥꽥!' }] },
          {
            id: 'desk', rect: [50, 57, 12, 23],
            click: (g) => {
              if (g.flag('board')) return g.fun(['탑승구 데스크다.', '마이크에 대고 "아아~ 마이크 시험 중!"', { e: '🎤', t: '마이크로 노래를 불렀다! 공항이 콘서트장이 됐다~' }]);
              if (!g.has('boarding')) return g.locked('탑승구 데스크다. 탑승권이 있어야 한다.');
              g.puzzle('words', () => { g.take('boarding'); g.set('board'); g.say('삐빅! 펭귄 승무원이 탑승교 문을 열어 주었다!', 'unlock'); });
            },
          },
          { id: 'seats', rect: [64.5, 69, 17, 24], fun: ['탑승구 앞 대기 의자다.', '의자에 누워 천장의 별 전등을 셌다. 하나, 둘, 셋…', { e: '😪', t: '깜빡 졸 뻔했다! 꿈속에서 또 잠들면 안 돼!' }] },
          { id: 'bags', rect: [76, 60, 8.5, 9], fun: ['여행 가방이 차곡차곡 쌓여 있다.', '가방 하나를 톡 쳤더니 탑이 흔들흔들…', { e: '💥', t: '와르르! 가방 탑이 무너졌다. …다시 쌓아 놓자.' }] },
          {
            id: 'door', rect: [87, 32, 9, 54],
            click: (g) => {
              if (!g.flag('board')) return g.locked('비행기로 가는 문이 꽉 닫혀 있다.');
              g.escape();
            },
          },
          { id: 'lamp', rect: [47, 3, 6, 18], fun: ['별 모양 전등이 흔들린다.', '전등 아래에서 빙글빙글 돌았다. 어지러워~', { e: '🌟', t: '전등 별 하나가 윙크했다!?' }] },
        ],
      },
    ],
    notes: {
      claim: { kind: 'tags', tags: [{ c: '#b197fc', t: '⚡' }, { c: '#ff8fab', t: '⭐' }, { c: '#63e6be', t: '🔔' }, { c: '#ffa94d', t: '🎈' }] },
    },
    puzzles: {
      match: {
        title: '여권 심사대', kind: 'match',
        left: [{ face: '🐼', say: "I'm from China." }, { face: '🦜', say: "I'm from Brazil." }, { face: '🐻', say: "I'm from Canada." }, { face: '🐓', say: "I'm from France." }, { face: '🦊', say: "I'm from Japan." }],
        right: [{ flag: 'FR' }, { flag: 'JP' }, { flag: 'CN' }, { flag: 'CA' }, { flag: 'BR' }],
        answer: [2, 4, 3, 0, 1],
      },
      belt: {
        title: '수하물 벨트', kind: 'belt',
        bags: [
          { c: '#ff8fab', t: '⭐' }, { c: '#7cc6fe', t: '🌙' }, { c: '#8ce99a', t: '❤️' }, { c: '#ffd43b', t: '🍀' },
          { c: '#b197fc', t: '⚡' }, { c: '#ffa94d', t: '🎈' }, { c: '#63e6be', t: '🔔' }, { c: '#ff6b6b', t: '🌸' },
        ],
        answer: [4, 0, 6, 5],
      },
      words: {
        title: '탑승구', kind: 'words', face: '🐧', ask: 'Where are you from?',
        words: ["I'm", 'from', 'Korea.', 'Where', 'are', 'you'],
        answer: "I'm from Korea.",
      },
    },
    hints: (g) => {
      if (!g.got('passport')) return '여행 카트를 살펴봐!';
      if (!g.flag('stamped')) return '여권 심사대에서 동물 친구와 나라 국기를 이어 봐!';
      if (!g.got('claim')) return '체크인 카운터의 벨을 눌러 봐!';
      if (!g.got('suitcase')) return '수하물표 그림 순서대로 벨트 위 가방을 집어!';
      if (!g.got('q1') || !g.got('q2') || !g.got('q3')) return '화분, 의자, 세계 시계도 살펴봐!';
      if (!g.quizDone(4)) return '가방 속 쪽지를 눌러 봐!';
      if (!g.got('boarding')) return '가방 속 내 가방을 눌러! 쪽지 국기 순서대로!';
      if (!g.flag('board')) return '탑승구 데스크에서 대답 문장을 만들어 봐!';
      return '탑승교 문으로 출발!';
    },
  },

  /* ---------------- 7마을 · 수상한 박물관 (Lesson 2 What Are These?) ----------------
     새로 나오는 것: 그림자 보고 영어 문장 고르기, 영어 이름표 끌어 붙이기, 레이저 복도(꺼질 때 지나가기), 보석 금고 */
  {
    id: 'museum',
    village: 7,
    name: '수상한 박물관',
    code: 'R-B-Y-P',
    codeType: 'gem',
    tokens: R7_TOK,
    items: {
      q1: { icon: '📜', name: '쪽지 1', quiz: 0 },
      q2: { icon: '📜', name: '쪽지 2', quiz: 1 },
      q3: { icon: '📜', name: '쪽지 3', quiz: 2 },
      q4: { icon: '📜', name: '쪽지 4', quiz: 3 },
      card: { icon: '💳', name: '관장 카드' },
    },
    views: [
      {
        img: 'assets/rooms/room7a.jpg',
        spots: [
          { id: 'umbrella', rect: R7A.umbrella, click: (g) => g.once('umbrella', () => g.give('q1', '우산 사이에 쪽지가 말려 있다!'), ['우산꽂이다.', '우산을 펼쳤더니 안에서 마른 꽃잎이 우수수~', { e: '☂️', t: '우산을 쓰고 빙글빙글 돌았다! 꿈속에선 실내에서도 괜찮아~' }]) },
          { id: 'dino', rect: R7A.dino, click: (g) => g.once('dino', () => g.give('q2', '공룡 머리뼈 입 속에 쪽지가 끼워져 있다!'), ['커다란 공룡 뼈 화석이다.', '공룡 이빨 개수를 세어 봤다. 하나, 둘… 너무 많다!', { e: '🦖', t: '공룡 뼈가 달그락! 꼬리를 살짝 흔들었다!?' }]) },
          { id: 'painting', rect: R7A.painting, fun: ['웃는 고양이 그림이다.', '어디서 봐도 고양이 눈이 나를 따라온다…', { e: '🐱', t: '그림 속 고양이가 "야옹~" 하고 하품을 했다!' }] },
          {
            id: 'pedestals', rect: R7A.pedestals,
            click: (g) => {
              if (g.flag('labels')) return g.fun(['이름표가 제자리를 찾았다.', '받침대를 톡톡 두드리니 통통 소리가 난다.', { e: '🧦', t: '전시된 양말에서 고린내가…! 박물관에 왜 이런 걸!' }]);
              g.puzzle('labels', () => { g.set('labels'); g.sound('ding'); g.give('card', '딩동! 받침대 밑 서랍이 열리며 관장 카드가 나왔다!'); });
            },
          },
          {
            id: 'shadow', rect: R7A.shadow,
            click: (g) => {
              if (g.flag('shadow')) return g.fun(['진열장 불이 환하게 켜져 있다.', '유리에 입김을 불고 하트를 그렸다.', { e: '👻', t: '진열장 그림자가 혼자 손을 흔들었다!? 깜짝이야!' }]);
              g.puzzle('shadow', () => { g.set('shadow'); g.sound('shimmer'); g.give('q3', '진열장 불이 켜지며 바닥에 쪽지가 떨어졌다!'); });
            },
          },
          { id: 'armor', rect: R7A.armor, fun: ['반짝이는 기사 갑옷이다.', '갑옷 투구를 똑똑. 안에서 "누구세요?"…는 아니고 메아리다.', { e: '🗡️', t: '갑옷 팔이 툭 떨어졌다! …얼른 다시 끼워 놓자.' }] },
          { id: 'desk', rect: R7A.desk, fun: ['안내 데스크에 종이 하나 있다.', '띵! 종을 눌렀다. 아무도 안 온다.', { e: '🔔', t: '띵띵띵띵띵! 종소리에 맞춰 춤을 췄다!' }] },
          {
            id: 'door', rect: R7A.door,
            click: (g) => {
              if (g.flag('gate')) return g.view(1);
              if (!g.has('card')) return g.locked('카드 기계가 달린 철문이다. 꿈쩍도 않는다.');
              g.take('card'); g.set('gate'); g.say('삐빅! 카드를 대자 철문이 열렸다!', 'unlock');
              setTimeout(() => g.view(1), 700);
            },
          },
        ],
      },
      {
        img: 'assets/rooms/room7b.jpg',
        need: { flag: 'gate', text: '철문이 닫혀 있다.' },
        spots: [
          { id: 'door', rect: R7B.door, click: (g) => g.view(0) },
          { id: 'mummy', rect: R7B.mummy, fun: ['금색 무늬 미라 관이다.', '관 뚜껑이 아주 조금… 열려 있다…?', { e: '🧻', t: '미라가 붕대를 풀더니 휴지처럼 돌돌 말아서 다시 감았다!' }] },
          {
            id: 'laser', rect: R7B.laser,
            click: (g) => {
              if (g.flag('laser')) return g.fun(['레이저가 꺼진 복도다.', '복도 끝까지 깨금발로 다녀왔다.', { e: '🕺', t: '레이저 사이를 춤추듯 피하는 연습! 나는 꿈나라 첩보원!' }]);
              g.puzzle('laser', () => { g.set('laser'); g.sound('item'); g.give('q4', '레이저 복도를 통과해서 받침대 위 쪽지를 집었다!'); });
            },
          },
          {
            id: 'vault', rect: R7B.vault,
            click: (g) => g.openGemLock({ title: '보석 금고', code: R7_TOK, onOpen: () => { g.sound('creak'); g.escape(); } }),
          },
          { id: 'crown', rect: R7B.crown, click: (g) => g.star('왕관 보석 사이에 황금 별이 박혀 있었다!', ['유리 상자 속 왕관이다.', '왕관을 쓴 내 모습을 상상해 봤다. 에헴!', { e: '👑', t: '유리에 비친 내 머리 위에 왕관이 딱 맞게 겹쳐 보인다! 임금님 등장!' }]) },
          { id: 'window', rect: R7B.window, fun: ['동그란 창으로 밤하늘이 보인다.', '별이 반짝반짝, 박물관 밖은 벌써 밤이다.', { e: '🌙', t: '달이 창문에 얼굴을 바짝 대고 안을 들여다본다!' }] },
        ],
      },
    ],
    puzzles: {
      labels: { title: '전시실', kind: 'labels', items: [{ e: '🧦', w: 'socks' }, { e: '👓', w: 'glasses' }, { e: '✂️', w: 'scissors' }, { e: '🧤', w: 'gloves' }, { e: '👖', w: 'pants' }] },
      shadow: {
        title: '그림자 진열장', kind: 'shadow', ask: 'What are these?',
        rounds: [
          { e: '🧤', opts: ["They're gloves.", "They're socks.", "They're shoes.", "It's a cap."], a: 0 },
          { e: '👓', opts: ["They're glasses.", "They're pants.", "They're boots.", "It's a pen."], a: 0 },
          { e: '🥢', opts: ["They're chopsticks.", "They're scissors.", "They're socks.", "It's a spoon."], a: 0 },
          { e: '👟', opts: ["They're shoes.", "They're gloves.", "They're glasses.", "It's a hat."], a: 0 },
          { e: '🧦', opts: ["They're socks.", "They're shoes.", "They're scissors.", "It's a bag."], a: 0 },
        ],
      },
      laser: { title: '레이저 복도', kind: 'laser', beams: [{ p: 1600, on: 800, o: 0 }, { p: 1300, on: 700, o: 400 }, { p: 1800, on: 1000, o: 900 }, { p: 1100, on: 550, o: 200 }, { p: 1500, on: 850, o: 600 }] },
    },
    hints: (g) => {
      if (!g.flag('labels')) return '받침대 물건에 영어 이름표를 붙여 줘!';
      if (!g.flag('gate')) return '관장 카드로 오른쪽 철문을!';
      if (!g.flag('shadow')) return '뿌연 진열장 그림자를 보고 영어로 맞혀 봐!';
      if (!g.got('q1') || !g.got('q2')) return '우산꽂이랑 공룡 뼈도 살펴봐!';
      if (!g.flag('laser')) return '레이저가 꺼질 때만 한 칸씩!';
      if (!g.quizDone(4)) return '가방 속 쪽지를 눌러 봐!';
      return '쪽지 보석 순서대로 금고 구멍에!';
    },
  },

  /* ---------------- 8마을 · 한밤의 동물원 (Lesson 3 Can I Take Pictures?) ----------------
     새로 나오는 것: 표지판 보고 Yes/No 대답, 손전등으로 어둠 속 동물 찾기, 찍어도 되는 동물만 사진 찍기, 동물 자물쇠 */
  {
    id: 'zoo',
    village: 8,
    name: '한밤의 동물원',
    code: '🦁🐘🦒🐧🐼',
    codeType: 'symbol',
    tokens: R8_TOK,
    items: {
      q1: { icon: '📜', name: '쪽지 1', quiz: 0 },
      q2: { icon: '📜', name: '쪽지 2', quiz: 1 },
      q3: { icon: '📜', name: '쪽지 3', quiz: 2 },
      q4: { icon: '📜', name: '쪽지 4', quiz: 3 },
      q5: { icon: '🧩', name: '쪽지 조각', reveal: 4 },
      ticket: { icon: '🎟️', name: '입장권' },
      torch: { icon: '🔦', name: '손전등' },
      camera: { icon: '📷', name: '사진기' },
    },
    views: [
      {
        img: 'assets/rooms/room8a.jpg',
        spots: [
          { id: 'booth', rect: R8A.booth, click: (g) => g.once('booth', () => g.give('ticket', '매표소 창구에 입장권 한 장이 놓여 있다!'), ['매표소다. 창구가 비어 있다.', '창구에 대고 "어른 하나, 어린이 하나요!"', { e: '🎫', t: '창구 안에서 표 뽑는 기계가 혼자 표를 줄줄이 뱉는다!' }]) },
          { id: 'fountain', rect: R8A.fountain, click: (g) => g.once('fountain', () => g.give('q2', '분수대 바닥에 쪽지가 반짝인다! 건져 올렸다.'), ['달빛에 반짝이는 분수대다.', '분수에 동전 대신 소원을 빌었다. 숙제 없는 날!', { e: '🐸', t: '분수대 위로 개구리가 폴짝! 개굴개굴~' }]) },
          {
            id: 'board', rect: R8A.board,
            click: (g) => {
              if (g.flag('signs')) return g.fun(['동물원 안내판이다.', '안내판 그림을 따라 해 봤다. 쉿! 조용히!', { e: '🐒', t: '안내판 뒤에서 원숭이 그림자가 메롱 했다!' }]);
              g.puzzle('signs', () => { g.set('signs'); g.sound('ding'); g.give('q1', '딩동댕! 안내판 아래 칸이 열리며 쪽지가 나왔다!'); });
            },
          },
          { id: 'bench', rect: R8A.bench, click: (g) => g.once('bench', () => g.give('torch', '벤치 위에 손전등이 놓여 있다!'), ['나무 벤치다.', '벤치에 누워 보름달을 봤다. 달이 엄청 크다.', { e: '💤', t: '깜빡 졸 뻔했다! 꿈속에서 또 자면 꿈속의 꿈이야!' }]) },
          { id: 'shop', rect: R8A.shop, click: (g) => g.once('shop', () => g.give('camera', '기념품 가게 진열대에 사진기가 있다! "가져가세요" 쪽지와 함께.'), ['기념품 가게다. 동물 인형이 가득하다.', '사자 머리띠를 써 봤다. 어흥!', { e: '🧸', t: '판다 인형이 몰래 대나무를 냠냠 먹고 있다!' }]) },
          { id: 'moon', rect: R8A.moon, fun: ['커다란 보름달이다.', '달 속에 토끼가 있나 찾아봤다.', { e: '🐇', t: '달에서 토끼가 손을 흔들었다! 진짜였어!' }] },
          {
            id: 'gate', rect: R8A.gate,
            click: (g) => {
              if (g.flag('in')) return g.view(1);
              if (!g.has('ticket')) return g.locked('회전문이 잠겨 있다. 입장권을 넣는 구멍이 있다.');
              g.take('ticket'); g.set('in'); g.say('딸깍! 입장권을 넣자 회전문이 돌아갔다!', 'unlock');
              setTimeout(() => g.view(1), 700);
            },
          },
        ],
      },
      {
        img: 'assets/rooms/room8b.jpg',
        need: { flag: 'in', text: '회전문이 잠겨 있다.' },
        spots: [
          { id: 'gate', rect: R8B.gate, click: (g) => g.view(0) },
          {
            id: 'cave', rect: R8B.cave,
            click: (g) => {
              if (g.flag('torchok')) return g.fun(['어두운 우리 속 동물들이 꾸벅꾸벅 존다.', '손전등을 끄고 "안녕히 주무세요~"', { e: '🦔', t: '고슴도치가 공처럼 데굴데굴 굴러 나왔다!' }]);
              if (!g.has('torch')) return g.locked('깜깜해서 아무것도 안 보인다.');
              g.puzzle('torch', () => { g.set('torchok'); g.sound('item'); g.give('q3', '동물 친구들을 다 찾았다! 부엉이가 쪽지를 물어다 주었다.'); });
            },
          },
          {
            id: 'photo', rect: R8B.photo,
            click: (g) => {
              if (g.flag('snap') && !g.flag('saw')) { g.set('saw'); return g.say('찍은 사진을 다시 보니… 큰 나무 둥지에서 뭔가 반짝인다!', 'click'); }
              if (g.flag('snap')) return g.fun(['사진 찍는 곳이다.', '삼각대 앞에서 브이! 찰칵!', { e: '🦒', t: '사진 뒤로 기린이 목을 쭉 빼고 같이 찍혔다!' }]);
              if (!g.has('camera')) return g.locked('삼각대만 있고 사진기가 없다.');
              g.puzzle('snap', () => { g.take('camera'); g.set('snap'); g.sound('ding'); g.give('q4', '사진을 다 찍었다! 사진기 필름 칸에서 쪽지가 나왔다.'); });
            },
          },
          {
            id: 'hut', rect: R8B.hut,
            click: (g) => g.openLock({ title: '사육사 오두막', chars: ANIMALS, code: R8_TOK, onOpen: () => { g.sound('creak'); g.escape(); } }),
          },
          { id: 'tree', rect: R8B.tree, click: (g) => (g.flag('saw') && !g.got('q5') ? g.give('q5', '둥지 속에 찢어진 쪽지 조각이 있다!') : g.star('나뭇가지 부엉이 둥지에 황금 별이 있었다!', ['커다란 나무다.', '나뭇가지가 바람에 흔들흔들.', { e: '🦉', t: '부엉이가 고개를 360도 빙글! 나도 해 볼까… 아야.' }])) },
          { id: 'bucket', rect: R8B.bucket, fun: ['먹이 양동이다.', '바나나, 사과, 당근이 가득하다. 먹이 주면 안 되는데…', { e: '🍌', t: '양동이에서 바나나가 혼자 껍질을 벗었다!?' }] },
        ],
      },
    ],
    puzzles: {
      signs: {
        title: '동물원 안내판', kind: 'signs',
        items: [{ e: '📷', q: 'Can I take pictures?', ok: true }, { e: '🍌', q: 'Can I feed the animals?', ok: false }, { e: '✋', q: 'Can I touch the animals?', ok: false }, { e: '🪑', q: 'Can I sit here?', ok: true }, { e: '🍦', q: 'Can I eat ice cream?', ok: true }, { e: '📢', q: 'Can I shout?', ok: false }],
      },
      torch: {
        title: '어두운 우리', kind: 'torch',
        props: [{ e: '🌳', x: 4, y: 20, s: 110 }, { e: '🌿', x: 30, y: 58, s: 80 }, { e: '🪨', x: 55, y: 62, s: 70 }, { e: '🌳', x: 78, y: 14, s: 120 }, { e: '🌿', x: 86, y: 64, s: 80 }],
        animals: [{ e: '🦉', x: 12, y: 16 }, { e: '🦔', x: 36, y: 68 }, { e: '🦇', x: 60, y: 10 }, { e: '🐿️', x: 84, y: 46 }, { e: '🐍', x: 46, y: 34 }],
      },
      snap: { title: '사진 찍는 곳', kind: 'snap', need: ['🦒', '🐘', '🦓', '🦁'], no: ['🦉', '🦔'], sign: '🦉🦔🚫📷' },
    },
    hints: (g) => {
      if (!g.flag('signs')) return '안내판 그림을 보고 Yes, No로 대답해 봐!';
      if (!g.got('ticket')) return '매표소 창구를 살펴봐!';
      if (!g.flag('in')) return '입장권으로 회전문을!';
      if (!g.got('torch') || !g.got('camera')) return '벤치랑 기념품 가게에 쓸 만한 게 있어!';
      if (!g.got('q2')) return '분수대 바닥을 봐!';
      if (!g.flag('torchok')) return '손전등으로 깜깜한 우리를 비춰 봐!';
      if (!g.flag('snap')) return '자는 부엉이는 찍으면 안 돼!';
      if (!g.quizDone(4)) return '가방 속 쪽지를 눌러 봐!';
      if (!g.got('q5')) return '찍은 사진을 다시 봐!';
      return '쪽지 동물 순서대로 오두막 자물쇠를!';
    },
  },

  /* ---------------- 9마을 · 유령 학교 (Lesson 4 Whose Pen Is This?) ----------------
     새로 나오는 것: 영어 단서로 주인 찾기, 둥둥 떠다니는 유령 글자 잡아 철자 맞추기, 돌리는 다이얼 자물쇠 */
  {
    id: 'ghostschool',
    village: 9,
    name: '유령 학교',
    code: '🦇🎃🌙🔔⭐',
    codeType: 'symbol',
    tokens: R9_TOK,
    items: {
      q1: { icon: '📜', name: '쪽지 1', quiz: 0 },
      q2: { icon: '📜', name: '쪽지 2', quiz: 1 },
      q3: { icon: '📜', name: '쪽지 3', quiz: 2 },
      q4: { icon: '📜', name: '쪽지 4', quiz: 3 },
      q5: { icon: '🧩', name: '쪽지 조각', reveal: 4 },
      hallkey: { icon: '🗝️', name: '복도 열쇠' },
      bellkey: { icon: '🔑', name: '종탑 열쇠' },
    },
    views: [
      {
        img: 'assets/rooms/room9a.jpg',
        spots: [
          { id: 'window', rect: R9A.window, fun: ['창밖에 커다란 보름달이 떠 있다.', '창문에 입김을 불었더니 유령 얼굴 모양이 됐다!', { e: '🦇', t: '박쥐가 창문에 거꾸로 매달려 손을 흔들었다!' }] },
          { id: 'piano', rect: R9A.piano, click: (g) => g.star('피아노 건반 사이에 황금 별이 끼어 있었다!', ['낡은 피아노다.', '도~ 건반을 눌렀더니 솔~ 소리가 났다!? 뒤죽박죽!', { e: '🎹', t: '아무도 안 쳤는데 피아노가 혼자 "학교종이 땡땡땡"을 연주했다!' }]) },
          { id: 'board', rect: R9A.board, fun: ['초록 칠판이다.', '분필로 유령을 그렸더니 유령이 칠판에서 빠져나왔다…!?', { e: '👻', t: '칠판 지우개가 혼자 날아다니며 낙서를 지운다! 슥슥~' }] },
          { id: 'desk', rect: R9A.desk, click: (g) => g.once('desk', () => g.give('q2', '선생님 책상 서랍에 쪽지가 있다!'), ['낡은 선생님 책상이다.', '촛불이 일렁이며 책상 위 그림자가 춤을 춘다.', { e: '🍎', t: '책상 위 사과를 한 입… 사과가 "아야!" 했다!' }]) },
          {
            id: 'box', rect: R9A.box,
            click: (g) => {
              if (g.flag('owner')) return g.fun(['분실물 상자다.', '상자 속에서 짝 잃은 양말이 엄청 많이 나왔다.', { e: '🧦', t: '양말 한 짝이 "내 짝 어디 있어~" 하고 울었다!' }]);
              g.puzzle('owner', () => { g.set('owner'); g.sound('ding'); g.gives(['hallkey', 'q1'], '유령들이 기뻐하며 복도 열쇠와 쪽지를 주었다!'); });
            },
          },
          { id: 'shelf', rect: R9A.shelf, fun: ['잃어버린 물건이 가득한 선반이다.', '선반 위 줄넘기가 뱀처럼 꿈틀…', { e: '⚽', t: '축구공이 혼자 통통 튀어 내 머리에 콩!' }] },
          {
            id: 'door', rect: R9A.door,
            click: (g) => {
              if (g.flag('hall')) return g.view(1);
              if (!g.has('hallkey')) return g.locked('복도로 가는 문이 잠겨 있다.');
              g.take('hallkey'); g.set('hall'); g.say('철컥! 복도 문이 열렸다.', 'unlock');
              setTimeout(() => g.view(1), 700);
            },
          },
        ],
      },
      {
        img: 'assets/rooms/room9b.jpg',
        need: { flag: 'hall', text: '복도 문이 잠겨 있다.' },
        spots: [
          { id: 'door', rect: R9B.door, click: (g) => g.view(0) },
          {
            id: 'mirror', rect: R9B.mirror,
            click: (g) => {
              if (g.flag('spell')) return g.fun(['금테 거울이다.', '거울 속 내가 나보다 먼저 웃었다…?', { e: '😝', t: '거울 속 내가 메롱을 했다! 나는 안 했는데!' }]);
              g.puzzle('spell', () => { g.set('spell'); g.sound('shimmer'); g.give('q3', '거울 속 유령들이 글자를 돌려주고 쪽지를 내밀었다!'); });
            },
          },
          {
            id: 'lockers', rect: R9B.lockers,
            click: (g) => {
              if (g.flag('locker')) return g.fun(['열린 사물함이다.', '사물함 속에서 3년 된 우유가 나왔다… 냄새가!', { e: '🥛', t: '우유갑이 "마셔 줘~" 했다! 절대 안 돼!' }]);
              g.openDial({ title: '다이얼 사물함', chars: SPOOKY, code: R9_TOK, onOpen: () => { g.set('locker'); g.sound('creak'); g.give('bellkey', '사물함 안에 종탑 열쇠가 걸려 있다!'); } });
            },
          },
          { id: 'trash', rect: R9B.trash, click: (g) => g.once('trash', () => g.give('q4', '쓰레기통 속 구겨진 종이가 쪽지였다!'), ['복도 쓰레기통이다.', '종이 뭉치를 농구공처럼 던졌다. 골인!', { e: '🐀', t: '쓰레기통에서 생쥐가 고개를 쏙! "여긴 내 집이야!"' }]) },
          {
            id: 'portrait', rect: R9B.portrait,
            click: (g) => {
              if (g.flag('spell') && !g.got('q5')) return g.give('q5', '거울에 비쳤던 초상화 액자 뒤에 쪽지 조각이 끼어 있다!');
              g.fun(['콧수염 교장 선생님 초상화다.', '눈이 나를 따라오는 것 같다…', { e: '🥸', t: '초상화 콧수염이 꿈틀꿈틀 춤을 췄다!' }]);
            },
          },
          {
            id: 'stairs', rect: R9B.stairs,
            click: (g) => {
              if (!g.has('bellkey')) return g.locked('종탑 계단 문이 잠겨 있다.');
              g.take('bellkey');
              g.escape();
            },
          },
        ],
      },
    ],
    puzzles: {
      owner: {
        title: '분실물 상자', kind: 'owner',
        items: [{ e: '🖊️' }, { e: '🧢' }, { e: '🎒' }, { e: '📕' }],
        names: ['Tom', 'Amy', 'Mina', 'Jack'], faces: ['👻', '👻', '👻', '👻'],
        clues: ["The cap is Tom's.", "The pen isn't Amy's.", "The pen isn't Jack's.", "The bag isn't Jack's."],
        answer: [2, 0, 1, 3],
      },
      spell: {
        title: '거울 속 유령 글자', kind: 'spell',
        rounds: [{ pic: '🖊️', word: 'PEN', extra: 'TAO' }, { pic: '🧢', word: 'CAP', extra: 'OEB' }, { pic: '🎒', word: 'BAG', extra: 'DPE' }, { pic: '📕', word: 'BOOK', extra: 'ADLE' }],
      },
    },
    hints: (g) => {
      if (!g.flag('owner')) return '분실물 상자! 영어 단서를 읽고 주인을 찾아 줘.';
      if (!g.flag('hall')) return '복도 열쇠로 오른쪽 문을!';
      if (!g.flag('spell')) return '거울 속 유령 글자를 그림 이름 순서대로 잡아!';
      if (!g.got('q2') || !g.got('q4')) return '선생님 책상이랑 쓰레기통도 살펴봐!';
      if (!g.quizDone(4)) return '가방 속 쪽지를 눌러 봐!';
      if (!g.got('q5')) return '교장 선생님 초상화가 수상해!';
      if (!g.flag('locker')) return '다이얼을 돌려 쪽지 그림이 빨간 바늘에 올 때 딸깍!';
      return '종탑 열쇠로 계단 문을!';
    },
  },

  /* ---------------- 10마을 · 뒤죽박죽 야시장 (Lesson 5 Let's Go Shopping) ----------------
     새로 나오는 것: 영어로 말한 값만큼 동전 내기, 뒤죽박죽 마녀(퀴즈 + 카드 짝 맞추기) */
  {
    id: 'market',
    village: 10,
    name: '뒤죽박죽 야시장',
    code: '🍡🌭🍙🧃🍿',
    codeType: 'symbol',
    tokens: R10_TOK,
    music: 'v5',
    bossName: '뒤죽박죽 마녀',
    bossPic: 'witch',
    bossSfx: 'witch',
    bossFinale: 'memory',
    bossNeed: 5,
    bossPairs: [{ e: '🧢', w: 'cap' }, { e: '🧦', w: 'socks' }, { e: '👟', w: 'shoes' }, { e: '🎒', w: 'bag' }, { e: '🖊️', w: 'pen' }, { e: '👓', w: 'glasses' }, { e: '👖', w: 'pants' }, { e: '🧤', w: 'gloves' }],
    bossFinaleText: '"꺄하하! 이번엔 카드를 뒤죽박죽!"',
    bossWinText: '마녀가 국자를 툭 떨어뜨리고 털썩 주저앉았다!',
    items: {
      q1: { icon: '📜', name: '쪽지 1', quiz: 0 },
      q2: { icon: '📜', name: '쪽지 2', quiz: 1 },
      q3: { icon: '📜', name: '쪽지 3', quiz: 2 },
      q4: { icon: '📜', name: '쪽지 4', quiz: 3 },
      q5: { icon: '🧩', name: '쪽지 조각', reveal: 4 },
      wallet: { icon: '👛', name: '동전 지갑' },
    },
    views: [
      {
        img: 'assets/rooms/room10a.jpg',
        spots: [
          {
            id: 'snack', rect: R10A.snack,
            click: (g) => {
              if (g.flag('paid')) return g.fun(['간식 포장마차다.', '꼬치 냄새가 솔솔… 꼬르륵.', { e: '🍢', t: '꼬치가 혼자 빙글빙글 돌며 노릇노릇 익는다!' }]);
              if (!g.has('wallet')) return g.locked('너구리 사장님이 손을 내민다. 돈이 없다…');
              g.puzzle('coins', () => { g.set('paid'); g.give('q1', '"고마워요!" 너구리 사장님이 간식 봉투에 쪽지를 넣어 주었다!'); });
            },
          },
          { id: 'hats', rect: R10A.hats, click: (g) => g.once('hats', () => g.give('q2', '모자 가게 생선 모자 속에 쪽지가 있다!'), ['모자 가게인데 생선이 진열돼 있다…', '생선을 머리에 써 봤다. 비린내!', { e: '🐟', t: '생선 모자가 파닥파닥! 머리 위에서 춤을 춘다!' }]) },
          { id: 'gacha', rect: R10A.gacha, click: (g) => (g.got('q3') && g.flag('paid') && !g.got('q5') ? (g.sound('gumball'), g.give('q5', '남은 동전으로 한 번 더! 캡슐 속에 쪽지 조각이 들어 있다!')) : g.once('gacha', () => { g.sound('gumball'); g.give('q3', '드르륵! 뽑기 캡슐 속에 쪽지가 들어 있다!'); }, ['알록달록 뽑기 기계다.', '손잡이를 돌렸다. …빈 캡슐이다.', { e: '🦖', t: '캡슐에서 미니 공룡이 튀어나와 "어흥(작게)" 했다!' }])) },
          { id: 'lantern', rect: R10A.lantern, click: (g) => g.once('lantern', () => g.give('wallet', '등불 상자 밑에 동전 지갑이 떨어져 있다!'), ['나무 상자 위 등불이다.', '등불에 손을 대니 따뜻하다.', { e: '🏮', t: '등불이 둥실 떠오르더니 하늘로 날아갔다! 잘 가~' }]) },
          { id: 'shoes', rect: R10A.shoes, click: (g) => g.once('shoes', () => g.give('q4', '신발 가게 케이크 상자 밑에 쪽지가 있다!'), ['신발 가게인데 케이크가 진열돼 있다…', '케이크를 신어 볼까…? 아니다.', { e: '🎂', t: '케이크 신발을 신고 한 발짝! 크림이 철퍽!' }]) },
          {
            id: 'gate', rect: R10A.gate,
            click: (g) => {
              if (g.flag('gate')) return g.view(1);
              g.openLock({ title: '마녀의 탑 문', chars: FOODS, code: R10_TOK, onOpen: () => { g.set('gate'); g.sound('creak'); g.say('끼이익~ 마녀의 탑 문이 열렸다!', 'unlock'); setTimeout(() => g.view(1), 700); } });
            },
          },
        ],
      },
      {
        img: 'assets/rooms/room10b.jpg',
        need: { flag: 'gate', text: '마녀의 탑 문이 잠겨 있다.' },
        spots: [
          { id: 'stairs', rect: R10B.stairs, click: (g) => g.view(0) },
          { id: 'cauldron', rect: R10B.cauldron, fun: ['부글부글 끓는 가마솥이다.', '가마솥 냄새를 맡았다. 딸기 맛 수프…?', { e: '🫧', t: '가마솥에서 비눗방울이 퐁퐁퐁! 무지개색이다!' }] },
          {
            id: 'witch', rect: R10B.witch, pic: 'assets/ui/witch.webp',
            click: (g) => g.boss(() => g.escape()),
          },
          { id: 'shelf', rect: R10B.shelf, click: (g) => g.star('마녀의 책 사이에 황금 별이 있었다!', ['마녀의 책장이다. 『뒤죽박죽 마법 100가지』…', '책을 꺼냈더니 혼자 거꾸로 뒤집혀 다시 꽂혔다!', { e: '📕', t: '책이 날개처럼 펄럭이며 날아올랐다! 파닥파닥!' }]) },
          { id: 'window', rect: R10B.window, fun: ['둥근 창밖으로 밤하늘이 보인다.', '저 멀리 지나온 마을들이 반짝인다.', { e: '🌠', t: '별똥별이 창문을 똑똑 두드리고 지나갔다!' }] },
        ],
      },
    ],
    puzzles: {
      coins: {
        title: '간식 포장마차', kind: 'coins', who: '🦝',
        rounds: [{ e: '🍡', say: "It's seven hundred won.", price: 700 }, { e: '🧃', say: "It's five hundred fifty won.", price: 550 }, { e: '🌭', say: "It's nine hundred won.", price: 900 }, { e: '🍙', say: "It's eight hundred fifty won.", price: 850 }],
      },
    },
    hints: (g) => {
      if (!g.got('wallet')) return '나무 상자 위 등불 밑을 봐!';
      if (!g.flag('paid')) return '너구리 사장님이 말하는 값만큼 동전을!';
      if (!g.got('q2') || !g.got('q3') || !g.got('q4')) return '모자 가게, 뽑기 기계, 신발 가게도 살펴봐!';
      if (!g.quizDone(4)) return '가방 속 쪽지를 눌러 봐!';
      if (!g.got('q5')) return '남은 동전으로 뽑기를 한 번 더!';
      if (!g.flag('gate')) return '쪽지 간식 순서대로 탑 문 자물쇠를!';
      return '마녀를 눌러서 꿈나라를 되찾자!';
    },
  },
];
