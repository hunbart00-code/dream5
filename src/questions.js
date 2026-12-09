/* =============================================================
   꿈속의 5마을 탈출왕 — 영어 퀴즈 데이터 (선생님 수정용)
   초등 4~5학년 수준, 마을을 넘어갈수록 조금씩 어려워짐
   -------------------------------------------------------------
   · q       : 문제 (묻는 말은 한국어로)
   · choices : 보기 (2~4개)
   · answer  : 정답 보기의 번호 (1부터 셉니다. 첫 번째 보기가 정답이면 1)
   · hint    : 요정 힌트 (없으면 이 줄을 지워도 됩니다)
   · 글자는 `  ` (키보드 숫자 1 왼쪽의 기호) 사이에 씁니다.
   · 마을마다 문제를 몇 개든 넣을 수 있고, 섞여서 나옵니다.
   · 보기 순서도 게임에서 자동으로 섞입니다. (2개짜리는 섞지 않음)
   ============================================================= */

export const QUIZ_SETTINGS = {
  bossNeed: 3,             // 졸음 대마왕을 물리치는 데 필요한 정답 수
  bossResetOnWrong: false, // true로 바꾸면 대마왕에게 틀릴 때 처음부터 다시
  shuffleChoices: true,    // 보기 순서 섞기
};

export const VILLAGES = [
  /* ---------------- 1마을: 날씨 · 색깔 · 숫자 (낱말) ---------------- */
  {
    village: 1,
    subject: '영어',
    questions: [
      { q: `"비가 와요."를 영어로 하면?`, choices: [`It's rainy.`, `It's sunny.`, `It's snowy.`, `It's windy.`], answer: 1, hint: `rain은 '비'예요.` },
      { q: `"sunny"의 뜻은?`, choices: [`맑은`, `흐린`, `비 오는`, `눈 오는`], answer: 1, hint: `sun은 '해'예요.` },
      { q: `"cloud"의 뜻은?`, choices: [`구름`, `비`, `바람`, `무지개`], answer: 1 },
      { q: `"rainbow"의 뜻은?`, choices: [`무지개`, `하늘`, `별`, `해`], answer: 1, hint: `rain(비) + bow(활) 모양!` },
      { q: `"빨간색"을 영어로 하면?`, choices: [`red`, `blue`, `green`, `pink`], answer: 1 },
      { q: `"yellow"는 무슨 색일까요?`, choices: [`노란색`, `초록색`, `보라색`, `주황색`], answer: 1 },
      { q: `"seven"은 숫자 몇일까요?`, choices: [`7`, `6`, `9`, `11`], answer: 1 },
      { q: `숫자 10을 영어로 하면?`, choices: [`ten`, `two`, `twelve`, `twenty`], answer: 1 },
      { q: `"How's the weather?"의 뜻은?`, choices: [`날씨가 어때?`, `몇 시니?`, `어디 가니?`, `이름이 뭐니?`], answer: 1, hint: `weather는 '날씨'예요.` },
      { q: `"It's snowy."의 뜻은?`, choices: [`눈이 와요.`, `비가 와요.`, `바람이 불어요.`, `더워요.`], answer: 1, hint: `snow는 '눈'이에요.` },
      { q: `"하늘"을 영어로 하면?`, choices: [`sky`, `sea`, `star`, `sun`], answer: 1 },
      { q: `"windy"의 뜻은?`, choices: [`바람이 부는`, `흐린`, `추운`, `따뜻한`], answer: 1, hint: `wind는 '바람'이에요.` },
      { q: `"fifteen"은 숫자 몇일까요?`, choices: [`15`, `50`, `5`, `14`], answer: 1 },
    ],
  },

  /* ---------------- 2마을: 시간 · 요일 · 하루 일과 (짧은 표현) ---------------- */
  {
    village: 2,
    subject: '영어',
    questions: [
      { q: `"What time is it?"의 뜻은?`, choices: [`몇 시니?`, `무슨 요일이니?`, `날씨가 어때?`, `어디 있니?`], answer: 1, hint: `time은 '시간'이에요.` },
      { q: `"It's 3 o'clock."의 뜻은?`, choices: [`3시야.`, `3월이야.`, `3살이야.`, `3개야.`], answer: 1 },
      { q: `"월요일"을 영어로 하면?`, choices: [`Monday`, `Sunday`, `Friday`, `Tuesday`], answer: 1, hint: `Moon(달)의 날이에요.` },
      { q: `"Saturday"는 무슨 요일일까요?`, choices: [`토요일`, `일요일`, `금요일`, `수요일`], answer: 1 },
      { q: `"I get up at seven."의 뜻은?`, choices: [`나는 7시에 일어나.`, `나는 7시에 자.`, `나는 7살이야.`, `나는 7시에 밥 먹어.`], answer: 1, hint: `get up은 '일어나다'예요.` },
      { q: `"What day is it today?"의 뜻은?`, choices: [`오늘은 무슨 요일이니?`, `오늘 날씨가 어때?`, `지금 몇 시니?`, `오늘 뭐 했니?`], answer: 1, hint: `day는 '날·요일'이에요.` },
      { q: `"It's time for lunch."의 뜻은?`, choices: [`점심 먹을 시간이야.`, `학교 갈 시간이야.`, `잘 시간이야.`, `공부할 시간이야.`], answer: 1 },
      { q: `"아침"을 영어로 하면?`, choices: [`morning`, `night`, `evening`, `afternoon`], answer: 1, hint: `Good ○○○○○○! 아침 인사예요.` },
      { q: `"go to bed"의 뜻은?`, choices: [`잠자리에 들다`, `학교에 가다`, `일어나다`, `밥을 먹다`], answer: 1, hint: `bed는 '침대'예요.` },
      { q: `"What ___ do you get up?" (몇 시에 일어나니?) 빈칸에 알맞은 말은?`, choices: [`time`, `day`, `color`, `name`], answer: 1 },
      { q: `"Wednesday" 다음 요일은?`, choices: [`Thursday`, `Tuesday`, `Friday`, `Monday`], answer: 1, hint: `수요일 다음은 목요일!` },
      { q: `"twelve"는 숫자 몇일까요?`, choices: [`12`, `20`, `2`, `11`], answer: 1 },
      { q: `"Hurry up!"의 뜻은?`, choices: [`서둘러!`, `천천히 해!`, `조심해!`, `잘 자!`], answer: 1 },
    ],
  },

  /* ---------------- 3마을: 음식 · 가게 · 물건 사기 ---------------- */
  {
    village: 3,
    subject: '영어',
    questions: [
      { q: `"쿠키"를 영어로 하면?`, choices: [`cookie`, `candy`, `cake`, `bread`], answer: 1 },
      { q: `"How much is it?"의 뜻은?`, choices: [`얼마예요?`, `몇 개예요?`, `무엇이에요?`, `어디예요?`], answer: 1, hint: `가게에서 값을 물을 때 써요.` },
      { q: `"I'm hungry."의 뜻은?`, choices: [`나는 배고파.`, `나는 졸려.`, `나는 목말라.`, `나는 피곤해.`], answer: 1 },
      { q: `"Can I have some candy?"의 뜻은?`, choices: [`사탕 좀 먹어도 돼요?`, `사탕 좋아하니?`, `사탕 얼마예요?`, `사탕 어디 있어요?`], answer: 1, hint: `Can I ~? 는 '~해도 돼요?'예요.` },
      { q: `"sweet"의 뜻은?`, choices: [`달콤한`, `짠`, `매운`, `신`], answer: 1 },
      { q: `"I like chocolate."에서 "like"의 뜻은?`, choices: [`좋아하다`, `먹다`, `만들다`, `사다`], answer: 1 },
      { q: `"우유"를 영어로 하면?`, choices: [`milk`, `water`, `juice`, `egg`], answer: 1 },
      { q: `"Help yourself."의 뜻은?`, choices: [`많이 드세요.`, `도와주세요.`, `조심하세요.`, `잘 가세요.`], answer: 1, hint: `음식을 권할 때 하는 말이에요.` },
      { q: `"It's 500 won."의 뜻은?`, choices: [`500원이에요.`, `5개예요.`, `50원이에요.`, `5시예요.`], answer: 1 },
      { q: `"Do you want some cake?"에 알맞은 대답은?`, choices: [`Yes, please.`, `I'm eleven.`, `It's sunny.`, `Nice to meet you.`], answer: 1 },
      { q: `"delicious"의 뜻은?`, choices: [`맛있는`, `뜨거운`, `차가운`, `작은`], answer: 1 },
      { q: `"달걀"을 영어로 하면?`, choices: [`egg`, `apple`, `rice`, `bread`], answer: 1 },
    ],
  },

  /* ---------------- 4마을: 학교 · 위치 · 부탁하기 (문장) ---------------- */
  {
    village: 4,
    subject: '영어',
    questions: [
      { q: `"Where is my book?"의 뜻은?`, choices: [`내 책은 어디 있니?`, `이건 누구 책이니?`, `책 좋아하니?`, `책 읽어도 되니?`], answer: 1, hint: `Where는 '어디'예요.` },
      { q: `"It's on the desk."의 뜻은?`, choices: [`책상 위에 있어.`, `책상 아래에 있어.`, `책상 옆에 있어.`, `책상 안에 있어.`], answer: 1, hint: `on은 '~ 위에'예요.` },
      { q: `"under"의 뜻은?`, choices: [`~ 아래에`, `~ 위에`, `~ 옆에`, `~ 안에`], answer: 1 },
      { q: `"library"의 뜻은?`, choices: [`도서관`, `교실`, `운동장`, `병원`], answer: 1 },
      { q: `"Whose book is this?"의 뜻은?`, choices: [`이건 누구 책이니?`, `이건 무슨 책이니?`, `책이 몇 권이니?`, `책이 어디 있니?`], answer: 1, hint: `Whose는 '누구의'예요.` },
      { q: `"It's mine."의 뜻은?`, choices: [`그건 내 거야.`, `그건 네 거야.`, `그건 그의 거야.`, `그건 새 거야.`], answer: 1 },
      { q: `"May I come in?"의 뜻은?`, choices: [`들어가도 될까요?`, `나가도 될까요?`, `앉아도 될까요?`, `물어봐도 될까요?`], answer: 1, hint: `come in은 '들어오다'예요.` },
      { q: `"별"을 영어로 하면?`, choices: [`star`, `moon`, `sun`, `sky`], answer: 1 },
      { q: `"Be quiet, please."의 뜻은?`, choices: [`조용히 해 주세요.`, `빨리 와 주세요.`, `앉아 주세요.`, `도와주세요.`], answer: 1 },
      { q: `"What grade are you in?"에 알맞은 대답은?`, choices: [`I'm in the fifth grade.`, `I'm from Korea.`, `I'm fine.`, `It's twelve o'clock.`], answer: 1, hint: `grade는 '학년'이에요.` },
      { q: `"next to"의 뜻은?`, choices: [`~ 옆에`, `~ 뒤에`, `~ 앞에`, `~ 위에`], answer: 1 },
      { q: `"Don't run in the library."의 뜻은?`, choices: [`도서관에서 뛰지 마.`, `도서관에 가자.`, `도서관이 어디니?`, `도서관에서 책을 읽어.`], answer: 1, hint: `Don't ~ 는 '~하지 마'예요.` },
    ],
  },

  /* ---------------- 5마을: 감정 · 꿈 · 길 묻기 · 지난 일 (종합) ---------------- */
  {
    village: 5,
    subject: '영어',
    questions: [
      { q: `"I'm sleepy."의 뜻은?`, choices: [`나는 졸려.`, `나는 배고파.`, `나는 행복해.`, `나는 화나.`], answer: 1, hint: `대마왕이 늘 하는 말이에요.` },
      { q: `"Wake up!"의 뜻은?`, choices: [`일어나!`, `잘 자!`, `앉아!`, `조용히 해!`], answer: 1 },
      { q: `"What's wrong?"의 뜻은?`, choices: [`무슨 일 있니?`, `뭐 하고 있니?`, `어디 가니?`, `몇 살이니?`], answer: 1 },
      { q: `"I have a cold."의 뜻은?`, choices: [`나는 감기에 걸렸어.`, `나는 추워.`, `나는 콜라가 있어.`, `나는 배가 아파.`], answer: 1, hint: `cold에는 '감기'라는 뜻도 있어요.` },
      { q: `"Where are you from?"에 알맞은 대답은?`, choices: [`I'm from Korea.`, `I'm ten years old.`, `I'm a student.`, `I'm happy.`], answer: 1, hint: `from은 '~에서'예요.` },
      { q: `"What do you want to be?"의 뜻은?`, choices: [`너는 무엇이 되고 싶니?`, `너는 무엇을 원하니?`, `너는 무엇을 좋아하니?`, `너는 무엇을 했니?`], answer: 1 },
      { q: `"I want to be a teacher."의 뜻은?`, choices: [`나는 선생님이 되고 싶어.`, `나는 선생님을 좋아해.`, `나는 선생님을 만났어.`, `나는 선생님께 갔어.`], answer: 1 },
      { q: `"Go straight and turn left."의 뜻은?`, choices: [`쭉 가서 왼쪽으로 돌아.`, `쭉 가서 오른쪽으로 돌아.`, `왼쪽으로 쭉 가.`, `뒤로 돌아서 가.`], answer: 1, hint: `left는 '왼쪽'이에요.` },
      { q: `"What did you do yesterday?"의 뜻은?`, choices: [`어제 뭐 했니?`, `내일 뭐 할 거니?`, `오늘 뭐 하니?`, `주말에 뭐 하니?`], answer: 1, hint: `yesterday는 '어제'예요.` },
      { q: `"I watched a movie."의 뜻은?`, choices: [`나는 영화를 봤어.`, `나는 영화를 볼 거야.`, `나는 영화를 좋아해.`, `나는 영화를 만들어.`], answer: 1 },
      { q: `"Can you help me?"에 알맞은 대답은?`, choices: [`Sure.`, `I'm eleven.`, `It's Monday.`, `Goodbye.`], answer: 1 },
      { q: `"Congratulations!"의 뜻은?`, choices: [`축하해!`, `미안해!`, `고마워!`, `잘 가!`], answer: 1 },
      { q: `"happy"의 반대말은?`, choices: [`sad`, `big`, `tall`, `hot`], answer: 1 },
      { q: `"See you tomorrow."의 뜻은?`, choices: [`내일 보자.`, `오늘 보자.`, `어제 봤어.`, `다음에 또 해.`], answer: 1 },
      { q: `"Thank you."에 알맞은 대답은?`, choices: [`You're welcome.`, `I'm sorry.`, `Good morning.`, `Me, too.`], answer: 1 },
      { q: `"Let's play soccer."의 뜻은?`, choices: [`축구하자.`, `축구 좋아해?`, `축구 잘해?`, `축구 봤어?`], answer: 1 },
    ],
  },

  /* =============== 2부: 천재(함순애) 영어 5 단원 순서 =============== */
  /* ---------------- 6마을: Lesson 1 Where Are You From? (나라 · 어디에서 왔니) ---------------- */
  {
    village: 6,
    subject: '영어',
    questions: [
      { q: `"Where are you from?"의 뜻은?`, choices: [`너는 어디에서 왔니?`, `너는 어디에 가니?`, `너는 몇 살이니?`, `너는 누구니?`], answer: 1, hint: `from은 '~에서'예요.` },
      { q: `"I'm from Korea."의 뜻은?`, choices: [`나는 한국에서 왔어.`, `나는 한국에 갈 거야.`, `나는 한국을 좋아해.`, `나는 한국에 없어.`], answer: 1, hint: `from은 '~에서'예요.` },
      { q: `"Where are you from?"에 알맞은 대답은?`, choices: [`I'm from Spain.`, `I'm eleven years old.`, `I'm fine, thank you.`, `It's sunny.`], answer: 1, hint: `나라 이름이 들어간 대답을 찾아요.` },
      { q: `"캐나다"를 영어로 하면?`, choices: [`Canada`, `China`, `Kenya`, `Brazil`], answer: 1, hint: `캐-나-다, 소리가 비슷해요.` },
      { q: `"China"는 어느 나라일까요?`, choices: [`중국`, `일본`, `캐나다`, `인도`], answer: 1, hint: `판다가 사는 나라예요.` },
      { q: `"Japan"은 어느 나라일까요?`, choices: [`일본`, `중국`, `미국`, `영국`], answer: 1 },
      { q: `"France"는 어느 나라일까요?`, choices: [`프랑스`, `스페인`, `독일`, `이탈리아`], answer: 1, hint: `에펠탑이 있는 나라예요.` },
      { q: `"Brazil"은 어느 나라일까요?`, choices: [`브라질`, `케냐`, `호주`, `이집트`], answer: 1, hint: `브-라-질, 소리 그대로예요.` },
      { q: `"미국"을 영어로 하면?`, choices: [`the USA`, `the UK`, `Italy`, `India`], answer: 1, hint: `U-S-A!` },
      { q: `"the UK"는 어느 나라일까요?`, choices: [`영국`, `미국`, `호주`, `캐나다`], answer: 1 },
      { q: `"Australia"는 어느 나라일까요?`, choices: [`호주`, `이집트`, `케냐`, `인도`], answer: 1, hint: `캥거루가 사는 나라예요.` },
      { q: `"Egypt"는 어느 나라일까요?`, choices: [`이집트`, `이탈리아`, `인도`, `케냐`], answer: 1, hint: `피라미드가 있는 나라예요.` },
      { q: `"Nice to meet you."의 뜻은?`, choices: [`만나서 반가워.`, `다음에 또 보자.`, `생일 축하해.`, `정말 고마워.`], answer: 1, hint: `meet은 '만나다'예요.` },
      { q: `빈칸에 알맞은 말은? "I'm ___ Canada."`, choices: [`from`, `to`, `at`, `on`], answer: 1, hint: `'~에서 왔다'의 '에서'예요.` },
      { q: `"Where is he from?"의 뜻은?`, choices: [`그는 어디에서 왔니?`, `그는 어디에 있니?`, `그는 누구니?`, `그는 몇 살이니?`], answer: 1, hint: `he는 '그'예요.` },
      { q: `"She is from India."의 뜻은?`, choices: [`그녀는 인도에서 왔어.`, `그녀는 인도에 가.`, `그녀는 인도를 좋아해.`, `그녀는 인도에 살았어.`], answer: 1, hint: `she는 '그녀'예요.` },
      { q: `"Italy"는 어느 나라일까요?`, choices: [`이탈리아`, `인도`, `이집트`, `일본`], answer: 1, hint: `피자와 스파게티의 나라예요.` },
      { q: `"Hello, I'm Mina. I'm from Korea."에서 미나는 어느 나라에서 왔나요?`, choices: [`한국`, `미국`, `중국`, `일본`], answer: 1 },
    ],
  },

  /* ---------------- 7마을: Lesson 2 What Are These? (이것들 · 저것들 · 여러 개인 물건) ---------------- */
  {
    village: 7,
    subject: '영어',
    questions: [
      { q: `"What are these?"의 뜻은?`, choices: [`이것들은 무엇이니?`, `이것은 무엇이니?`, `저것은 누구니?`, `이것들은 어디 있니?`], answer: 1, hint: `these는 '이것들'이에요.` },
      { q: `"They're socks."의 뜻은?`, choices: [`그것들은 양말이야.`, `그것은 양말 한 짝이야.`, `양말을 사자.`, `양말이 없어.`], answer: 1, hint: `They're는 '그것들은 ~이야'예요.` },
      { q: `"What are these?"에 알맞은 대답은?`, choices: [`They're gloves.`, `It's a glove.`, `I like gloves.`, `I'm from Canada.`], answer: 1, hint: `여러 개니까 They're로 대답해요.` },
      { q: `"What is this?"에 알맞은 대답은?`, choices: [`It's a cap.`, `They're shoes.`, `I'm fine.`, `Nice to meet you.`], answer: 1, hint: `하나니까 It's로 대답해요.` },
      { q: `"glasses"의 뜻은?`, choices: [`안경`, `장갑`, `양말`, `신발`], answer: 1, hint: `눈에 쓰는 거예요.` },
      { q: `"gloves"의 뜻은?`, choices: [`장갑`, `안경`, `바지`, `모자`], answer: 1, hint: `손에 끼는 거예요.` },
      { q: `"양말"을 영어로 하면?`, choices: [`socks`, `shoes`, `pants`, `boots`], answer: 1 },
      { q: `"chopsticks"의 뜻은?`, choices: [`젓가락`, `숟가락`, `포크`, `접시`], answer: 1, hint: `밥 먹을 때 두 개로 집어요.` },
      { q: `"scissors"의 뜻은?`, choices: [`가위`, `풀`, `자`, `지우개`], answer: 1, hint: `종이를 싹둑!` },
      { q: `"pants"의 뜻은?`, choices: [`바지`, `치마`, `양말`, `셔츠`], answer: 1 },
      { q: `"these"의 뜻은?`, choices: [`이것들`, `저것들`, `이것`, `저것`], answer: 1 },
      { q: `"those"의 뜻은?`, choices: [`저것들`, `이것들`, `이것`, `우리`], answer: 1 },
      { q: `"What are those?"의 뜻은?`, choices: [`저것들은 무엇이니?`, `이것들은 무엇이니?`, `저것은 누구니?`, `저기는 어디니?`], answer: 1, hint: `those는 '저것들'이에요.` },
      { q: `빈칸에 알맞은 말은? "What ___ these?"`, choices: [`are`, `is`, `am`, `do`], answer: 1, hint: `these는 여러 개예요.` },
      { q: `"신발"을 영어로 하면?`, choices: [`shoes`, `socks`, `shirts`, `ships`], answer: 1 },
      { q: `"They're my new shoes."의 뜻은?`, choices: [`그것들은 내 새 신발이야.`, `나는 새 신발을 샀어.`, `신발이 너무 작아.`, `그것은 내 신발이 아니야.`], answer: 1, hint: `new는 '새로운'이에요.` },
      { q: `"boots"의 뜻은?`, choices: [`부츠(장화)`, `장갑`, `우산`, `모자`], answer: 1 },
      { q: `"Wow, they're beautiful!"의 뜻은?`, choices: [`와, 그것들 정말 예쁘다!`, `와, 그것들 정말 크다!`, `와, 그것들 정말 맛있다!`, `와, 그것들 정말 빠르다!`], answer: 1, hint: `beautiful은 '아름다운'이에요.` },
    ],
  },
  /* ---------------- 8마을: Lesson 3 Can I Take Pictures? (허락 묻기 · 해도 돼 / 안 돼) ---------------- */
  {
    village: 8,
    subject: '영어',
    questions: [
      { q: `"Can I take pictures?"의 뜻은?`, choices: [`사진 찍어도 돼요?`, `사진 찍어 줄래요?`, `사진을 좋아하나요?`, `사진이 어디 있나요?`], answer: 1, hint: `Can I ~?는 '~해도 돼요?'예요.` },
      { q: `"Yes, you can."의 뜻은?`, choices: [`응, 해도 돼.`, `아니, 안 돼.`, `응, 나도 그래.`, `고마워.`], answer: 1 },
      { q: `"No, you can't."의 뜻은?`, choices: [`아니, 안 돼.`, `응, 해도 돼.`, `모르겠어.`, `미안해, 내 잘못이야.`], answer: 1, hint: `can't는 '할 수 없다'예요.` },
      { q: `"Can I take pictures?"에 '안 된다'는 대답은?`, choices: [`Sorry, you can't.`, `Yes, you can.`, `Sure.`, `Of course.`], answer: 1 },
      { q: `"Can I come in?"의 뜻은?`, choices: [`들어가도 돼요?`, `나가도 돼요?`, `와 줄래요?`, `여기 있어요?`], answer: 1, hint: `come in은 '들어오다'예요.` },
      { q: `"Can I sit here?"의 뜻은?`, choices: [`여기 앉아도 돼요?`, `여기서 기다려도 돼요?`, `여기 서 있어도 돼요?`, `여기가 어디예요?`], answer: 1, hint: `sit은 '앉다'예요.` },
      { q: `"Can I feed the animals?"의 뜻은?`, choices: [`동물에게 먹이를 줘도 돼요?`, `동물을 만져도 돼요?`, `동물을 좋아해요?`, `동물이 어디 있어요?`], answer: 1, hint: `feed는 '먹이를 주다'예요.` },
      { q: `"Sure."의 뜻은?`, choices: [`물론이지.`, `미안해.`, `아니야.`, `잘 가.`], answer: 1 },
      { q: `"take pictures"의 뜻은?`, choices: [`사진을 찍다`, `그림을 그리다`, `사진을 보다`, `사진을 사다`], answer: 1 },
      { q: `"touch"의 뜻은?`, choices: [`만지다`, `먹다`, `보다`, `듣다`], answer: 1 },
      { q: `빈칸에 알맞은 말은? "___ I use your pencil?"`, choices: [`Can`, `Am`, `Do`, `Is`], answer: 1, hint: `허락을 물을 때 쓰는 말이에요.` },
      { q: `"Can I use your eraser?"에 알맞은 대답은?`, choices: [`Sure, here you are.`, `I'm eleven.`, `It's sunny.`, `Nice to meet you.`], answer: 1 },
      { q: `"Don't run!"의 뜻은?`, choices: [`뛰지 마!`, `뛰어!`, `걸어!`, `멈추지 마!`], answer: 1, hint: `Don't는 '~하지 마'예요.` },
      { q: `"Be quiet."의 뜻은?`, choices: [`조용히 해.`, `크게 말해.`, `천천히 해.`, `서둘러.`], answer: 1 },
      { q: `"Can I drink water?"의 뜻은?`, choices: [`물 마셔도 돼요?`, `물 좀 줄래요?`, `물을 좋아해요?`, `물이 어디 있어요?`], answer: 1 },
      { q: `"Can I go to the bathroom?"의 뜻은?`, choices: [`화장실에 가도 돼요?`, `화장실이 어디예요?`, `화장실에 갔어요.`, `화장실이 깨끗해요.`], answer: 1 },
      { q: `"Sorry, you can't."의 뜻은?`, choices: [`미안하지만, 안 돼.`, `미안해, 내 잘못이야.`, `괜찮아, 해도 돼.`, `고마워, 잘했어.`], answer: 1 },
    ],
  },

  /* ---------------- 9마을: Lesson 4 Whose Pen Is This? (누구의 것 · 내 것 · 네 것) ---------------- */
  {
    village: 9,
    subject: '영어',
    questions: [
      { q: `"Whose pen is this?"의 뜻은?`, choices: [`이것은 누구의 펜이니?`, `이 펜은 얼마니?`, `이것은 무슨 펜이니?`, `펜이 어디 있니?`], answer: 1, hint: `whose는 '누구의'예요.` },
      { q: `"It's mine."의 뜻은?`, choices: [`그것은 내 거야.`, `그것은 네 거야.`, `그것은 그의 거야.`, `그것은 우리 거야.`], answer: 1, hint: `mine은 '나의 것'이에요.` },
      { q: `"It's yours."의 뜻은?`, choices: [`그것은 네 거야.`, `그것은 내 거야.`, `그것은 그녀의 거야.`, `그것은 아무 것도 아니야.`], answer: 1, hint: `yours는 '너의 것'이에요.` },
      { q: `"Whose cap is this?"에 알맞은 대답은?`, choices: [`It's Tom's.`, `It's blue.`, `It's on the desk.`, `It's ten.`], answer: 1, hint: `누구의 것인지 대답해요.` },
      { q: `"It's Mina's."의 뜻은?`, choices: [`그것은 미나의 것이야.`, `그것은 미나야.`, `미나가 찾고 있어.`, `미나에게 줘.`], answer: 1, hint: `이름 뒤 's는 '~의 것'이에요.` },
      { q: `"whose"의 뜻은?`, choices: [`누구의`, `누구`, `어디`, `언제`], answer: 1 },
      { q: `"mine"의 뜻은?`, choices: [`나의 것`, `너의 것`, `그의 것`, `그녀의 것`], answer: 1 },
      { q: `"yours"의 뜻은?`, choices: [`너의 것`, `나의 것`, `우리의 것`, `그들의 것`], answer: 1 },
      { q: `빈칸에 알맞은 말은? "___ bag is this?"`, choices: [`Whose`, `Who`, `What`, `Where`], answer: 1, hint: `'누구의' 가방인지 물어요.` },
      { q: `"Is this your eraser?"의 뜻은?`, choices: [`이것은 네 지우개니?`, `이것은 내 지우개야.`, `지우개 좀 빌려줄래?`, `지우개가 어디 있니?`], answer: 1, hint: `your는 '너의'예요.` },
      { q: `"Yes, it is."의 뜻은?`, choices: [`응, 그래.`, `아니, 그렇지 않아.`, `고마워.`, `괜찮아.`], answer: 1 },
      { q: `"No, it isn't."의 뜻은?`, choices: [`아니, 그렇지 않아.`, `응, 그래.`, `여기 있어.`, `잘 모르겠어.`], answer: 1 },
      { q: `"Here you are."의 뜻은?`, choices: [`여기 있어.`, `너 어디 있니?`, `어서 와.`, `잘 가.`], answer: 1 },
      { q: `"I lost my umbrella."의 뜻은?`, choices: [`나는 우산을 잃어버렸어.`, `나는 우산을 샀어.`, `나는 우산을 찾았어.`, `나는 우산이 좋아.`], answer: 1, hint: `lost는 '잃어버렸다'예요.` },
      { q: `"It's his ruler."의 뜻은?`, choices: [`그것은 그의 자야.`, `그것은 그녀의 자야.`, `그것은 내 자야.`, `그것은 네 자야.`], answer: 1, hint: `his는 '그의'예요.` },
      { q: `"her"의 뜻은?`, choices: [`그녀의`, `그의`, `나의`, `너의`], answer: 1 },
      { q: `"That's not mine."의 뜻은?`, choices: [`그건 내 것이 아니야.`, `그건 내 거야.`, `그건 네 것이 아니야.`, `그건 정말 좋아.`], answer: 1, hint: `not은 '아니다'예요.` },
    ],
  },
  /* ---------------- 10마을: Lesson 5 Let's Go Shopping (쇼핑 · 값 묻기) ---------------- */
  {
    village: 10,
    subject: '영어',
    questions: [
      { q: `"Let's go shopping."의 뜻은?`, choices: [`쇼핑하러 가자.`, `쇼핑을 좋아해.`, `쇼핑을 했어.`, `가게가 어디야?`], answer: 1, hint: `Let's는 '~하자'예요.` },
      { q: `"How much is it?"의 뜻은?`, choices: [`그것은 얼마예요?`, `그것은 몇 개예요?`, `그것은 몇 살이에요?`, `그것은 어디 있어요?`], answer: 1, hint: `값을 묻는 말이에요.` },
      { q: `"It's 500 won."에 알맞은 질문은?`, choices: [`How much is it?`, `What time is it?`, `How old are you?`, `Where is it?`], answer: 1 },
      { q: `"five hundred"는 숫자로?`, choices: [`500`, `50`, `5,000`, `15`], answer: 1, hint: `hundred는 '백'이에요.` },
      { q: `"seven hundred"는 숫자로?`, choices: [`700`, `70`, `7,000`, `170`], answer: 1 },
      { q: `"nine hundred"는 숫자로?`, choices: [`900`, `90`, `9,000`, `190`], answer: 1 },
      { q: `"천 원"을 영어로 하면?`, choices: [`one thousand won`, `one hundred won`, `ten won`, `ten thousand won`], answer: 1, hint: `thousand는 '천'이에요.` },
      { q: `"I want this cap."의 뜻은?`, choices: [`나는 이 모자를 원해.`, `나는 이 모자가 있어.`, `이 모자는 내 거야.`, `이 모자는 비싸.`], answer: 1, hint: `want는 '원하다'예요.` },
      { q: `가게에서 "Can I help you?"의 뜻은?`, choices: [`도와드릴까요?`, `도와줄래요?`, `도와줘서 고마워요.`, `저를 아세요?`], answer: 1 },
      { q: `"It's too big."의 뜻은?`, choices: [`그것은 너무 커요.`, `그것은 너무 작아요.`, `그것은 너무 비싸요.`, `그것은 너무 싸요.`], answer: 1 },
      { q: `"cheap"의 뜻은?`, choices: [`(값이) 싼`, `비싼`, `큰`, `예쁜`], answer: 1 },
      { q: `"expensive"의 뜻은?`, choices: [`비싼`, `싼`, `큰`, `작은`], answer: 1 },
      { q: `"I'll take it."의 뜻은?`, choices: [`그걸로 살게요.`, `그걸 줄게요.`, `그걸 가져가지 마세요.`, `그건 필요 없어요.`], answer: 1 },
      { q: `"How much are these shoes?"에 알맞은 대답은?`, choices: [`They're 9,000 won.`, `It's Tom's.`, `They're blue.`, `I'm fine.`], answer: 1, hint: `값을 대답해요.` },
      { q: `"money"의 뜻은?`, choices: [`돈`, `가게`, `지갑`, `시장`], answer: 1 },
      { q: `"shop"의 뜻은?`, choices: [`가게`, `시장`, `돈`, `가방`], answer: 1 },
      { q: `"Do you have a cap?"의 뜻은?`, choices: [`모자 있어요?`, `모자 살래요?`, `모자가 예뻐요?`, `모자 어디서 샀어요?`], answer: 1 },
    ],
  },
];
