import type { Row } from './schedule';

/* /bk-conf 의 한국어·영어·중국어 표기.
   학회 데이터의 원본은 한국어 엑셀이다. 여기서는 화면에 보일 때만 바꾸고 schedule.json 은 건드리지 않는다.
   사전에 없는 말은 한국어 그대로 보인다. 무엇이 빠졌는지는 npm run build 가 알려 준다 (untranslated). */

export type Lang = 'ko' | 'en' | 'zh';

export const LANGS: { id: Lang; short: string; name: string; tag: string }[] = [
  { id: 'ko', short: '한', name: '한국어', tag: 'ko' },
  { id: 'en', short: 'EN', name: 'English', tag: 'en' },
  { id: 'zh', short: '中', name: '中文', tag: 'zh-CN' },
];

type Pair = [en: string, zh: string];

/* ---------- 분야: '·' 로 나눈 낱말마다 옮긴다. 합쳐야 자연스러운 말은 통째로 적는다 ---------- */
const FIELD_WHOLE: Record<string, Pair> = {
  '생성·AI': ['Generative AI', '生成式 AI'],
  '비전·의료영상': ['Vision · Medical', '视觉·医学影像'],
};
const FIELD_WORDS: Record<string, Pair> = {
  비전: ['Vision', '视觉'],
  의료영상: ['Medical Imaging', '医学影像'],
  멀티미디어: ['Multimedia', '多媒体'],
  그래픽스: ['Graphics', '图形学'],
  시각화: ['Visualization', '可视化'],
  계산기하: ['Comp. Geometry', '计算几何'],
  보안: ['Security', '安全'],
  이론: ['Theory', '理论'],
  프라이버시: ['Privacy', '隐私'],
  공격방어: ['Attack & Defense', '攻防'],
  응용: ['Applications', '应用'],
  금융: ['Finance', '金融'],
  암호: ['Cryptography', '密码学'],
  생성: ['Generative', '生成'],
  AI: ['AI', 'AI'],
  머신러닝: ['ML', '机器学习'],
  학습이론: ['Learning Theory', '学习理论'],
  확률모형: ['Probabilistic Models', '概率模型'],
  지식표현: ['Knowledge Rep.', '知识表示'],
  통계학습: ['Statistical Learning', '统计学习'],
  에이전트: ['Agents', '智能体'],
  계획: ['Planning', '规划'],
  자연어처리: ['NLP', '自然语言处理'],
  XR: ['XR', 'XR'],
  인터랙션: ['HCI', '交互'],
  LiDAR: ['LiDAR', 'LiDAR'],
  로보틱스: ['Robotics', '机器人'],
  모바일시스템: ['Mobile Systems', '移动系统'],
  센싱시스템: ['Sensing Systems', '感知系统'],
};

/* ---------- 회차와 날짜 옆에 붙는 말 ---------- */
const WORDS: Record<string, Pair> = {
  봄: ['Spring', '春季'],
  여름: ['Summer', '夏季'],
  가을: ['Fall', '秋季'],
  겨울: ['Winter', '冬季'],
  없음: ['None', '无'],
  '없음*': ['None*', '无*'],
  미공지: ['TBA', '未公布'],
  미발표: ['TBA', '未公布'],
  '상시 접수': ['Rolling', '滚动接收'],
  잠정: ['Tentative', '暂定'],
  '초청 후': ['Invited', '受邀后'],
  확장초록: ['Ext. abstract', '扩展摘要'],
  '국가/도시 미발표': ['Country and city TBA', '国家/城市未公布'],
};

/* ---------- 장소: '나라 도시' 로 적힌 말을 나눠 옮긴다 ---------- */
const COUNTRIES: Record<string, Pair> = {
  대한민국: ['South Korea', '韩国'], 한국: ['South Korea', '韩国'], 일본: ['Japan', '日本'], 중국: ['China', '中国'],
  대만: ['Taiwan', '台湾'], 홍콩: ['Hong Kong', '香港'], 마카오: ['Macau', '澳门'], 싱가포르: ['Singapore', '新加坡'],
  태국: ['Thailand', '泰国'], 베트남: ['Vietnam', '越南'], 말레이시아: ['Malaysia', '马来西亚'], 인도네시아: ['Indonesia', '印度尼西亚'],
  필리핀: ['Philippines', '菲律宾'], 인도: ['India', '印度'], 아랍에미리트: ['UAE', '阿联酋'], 카타르: ['Qatar', '卡塔尔'],
  사우디아라비아: ['Saudi Arabia', '沙特阿拉伯'], 이스라엘: ['Israel', '以色列'], 튀르키예: ['Türkiye', '土耳其'], 터키: ['Türkiye', '土耳其'],
  미국: ['USA', '美国'], 캐나다: ['Canada', '加拿大'], 멕시코: ['Mexico', '墨西哥'], 푸에르토리코: ['Puerto Rico', '波多黎各'],
  브라질: ['Brazil', '巴西'], 아르헨티나: ['Argentina', '阿根廷'], 칠레: ['Chile', '智利'], 콜롬비아: ['Colombia', '哥伦比亚'], 페루: ['Peru', '秘鲁'],
  코스타리카: ['Costa Rica', '哥斯达黎加'], 도미니카공화국: ['Dominican Republic', '多米尼加'], 파나마: ['Panama', '巴拿马'],
  영국: ['UK', '英国'], 아일랜드: ['Ireland', '爱尔兰'], 프랑스: ['France', '法国'], 독일: ['Germany', '德国'],
  이탈리아: ['Italy', '意大利'], 스페인: ['Spain', '西班牙'], 포르투갈: ['Portugal', '葡萄牙'], 스위스: ['Switzerland', '瑞士'],
  오스트리아: ['Austria', '奥地利'], 네덜란드: ['Netherlands', '荷兰'], 벨기에: ['Belgium', '比利时'], 룩셈부르크: ['Luxembourg', '卢森堡'],
  모나코: ['Monaco', '摩纳哥'], 몰타: ['Malta', '马耳他'], 그리스: ['Greece', '希腊'], 키프로스: ['Cyprus', '塞浦路斯'],
  스웨덴: ['Sweden', '瑞典'], 노르웨이: ['Norway', '挪威'], 덴마크: ['Denmark', '丹麦'], 핀란드: ['Finland', '芬兰'], 아이슬란드: ['Iceland', '冰岛'],
  폴란드: ['Poland', '波兰'], 체코: ['Czechia', '捷克'], 헝가리: ['Hungary', '匈牙利'], 슬로베니아: ['Slovenia', '斯洛文尼亚'],
  슬로바키아: ['Slovakia', '斯洛伐克'], 크로아티아: ['Croatia', '克罗地亚'], 루마니아: ['Romania', '罗马尼亚'], 불가리아: ['Bulgaria', '保加利亚'],
  세르비아: ['Serbia', '塞尔维亚'], 에스토니아: ['Estonia', '爱沙尼亚'], 라트비아: ['Latvia', '拉脱维亚'], 리투아니아: ['Lithuania', '立陶宛'],
  호주: ['Australia', '澳大利亚'], 오스트레일리아: ['Australia', '澳大利亚'], 뉴질랜드: ['New Zealand', '新西兰'],
  남아프리카공화국: ['South Africa', '南非'], 남아공: ['South Africa', '南非'], 이집트: ['Egypt', '埃及'], 모로코: ['Morocco', '摩洛哥'],
  르완다: ['Rwanda', '卢旺达'], 케냐: ['Kenya', '肯尼亚'],
  온라인: ['Online', '线上'], 유럽: ['Europe', '欧洲'], 아시아: ['Asia', '亚洲'], 북미: ['North America', '北美'], 하와이: ['Hawaii', '夏威夷'],
};
const CITIES: Record<string, Pair> = {
  서울: ['Seoul', '首尔'], 부산: ['Busan', '釜山'], 인천: ['Incheon', '仁川'], 대전: ['Daejeon', '大田'], 대구: ['Daegu', '大邱'],
  광주: ['Gwangju', '光州'], 제주: ['Jeju', '济州'], 경주: ['Gyeongju', '庆州'], 수원: ['Suwon', '水原'], 송도: ['Songdo', '松岛'],
  도쿄: ['Tokyo', '东京'], 교토: ['Kyoto', '京都'], 오사카: ['Osaka', '大阪'], 고베: ['Kobe', '神户'], 나고야: ['Nagoya', '名古屋'],
  요코하마: ['Yokohama', '横滨'], 후쿠오카: ['Fukuoka', '福冈'], 삿포로: ['Sapporo', '札幌'], 나라: ['Nara', '奈良'], 센다이: ['Sendai', '仙台'],
  히로시마: ['Hiroshima', '广岛'], 오키나와: ['Okinawa', '冲绳'], 지바: ['Chiba', '千叶'], 마쿠하리: ['Makuhari', '幕张'],
  베이징: ['Beijing', '北京'], 상하이: ['Shanghai', '上海'], 선전: ['Shenzhen', '深圳'], 광저우: ['Guangzhou', '广州'], 항저우: ['Hangzhou', '杭州'],
  난징: ['Nanjing', '南京'], 쑤저우: ['Suzhou', '苏州'], 청두: ['Chengdu', '成都'], 충칭: ['Chongqing', '重庆'], 시안: ["Xi'an", '西安'],
  우한: ['Wuhan', '武汉'], 칭다오: ['Qingdao', '青岛'], 톈진: ['Tianjin', '天津'], 샤먼: ['Xiamen', '厦门'], 하이난: ['Hainan', '海南'],
  주하이: ['Zhuhai', '珠海'], 타이베이: ['Taipei', '台北'], 가오슝: ['Kaohsiung', '高雄'], 타이난: ['Tainan', '台南'],
  방콕: ['Bangkok', '曼谷'], 푸껫: ['Phuket', '普吉'], 푸켓: ['Phuket', '普吉'], 치앙마이: ['Chiang Mai', '清迈'], 하노이: ['Hanoi', '河内'],
  다낭: ['Da Nang', '岘港'], 호찌민: ['Ho Chi Minh City', '胡志明市'], 쿠알라룸푸르: ['Kuala Lumpur', '吉隆坡'], 페낭: ['Penang', '槟城'],
  발리: ['Bali', '巴厘岛'], 자카르타: ['Jakarta', '雅加达'], 마닐라: ['Manila', '马尼拉'], 뉴델리: ['New Delhi', '新德里'], 델리: ['Delhi', '德里'],
  뭄바이: ['Mumbai', '孟买'], 벵갈루루: ['Bengaluru', '班加罗尔'], 하이데라바드: ['Hyderabad', '海得拉巴'], 고아: ['Goa', '果阿'],
  아부다비: ['Abu Dhabi', '阿布扎比'], 두바이: ['Dubai', '迪拜'], 도하: ['Doha', '多哈'], 텔아비브: ['Tel Aviv', '特拉维夫'], 이스탄불: ['Istanbul', '伊斯坦布尔'],
  로스앤젤레스: ['Los Angeles', '洛杉矶'], 애너하임: ['Anaheim', '阿纳海姆'], 샌프란시스코: ['San Francisco', '旧金山'], 샌디에이고: ['San Diego', '圣迭戈'],
  새너제이: ['San Jose', '圣何塞'], 산호세: ['San Jose', '圣何塞'], 산타클라라: ['Santa Clara', '圣克拉拉'], 롱비치: ['Long Beach', '长滩'],
  팜스프링스: ['Palm Springs', '棕榈泉'], 새크라멘토: ['Sacramento', '萨克拉门托'], 몬터레이: ['Monterey', '蒙特雷'], 시애틀: ['Seattle', '西雅图'],
  벨뷰: ['Bellevue', '贝尔维尤'], 포틀랜드: ['Portland', '波特兰'], 라스베이거스: ['Las Vegas', '拉斯维加斯'], 피닉스: ['Phoenix', '凤凰城'],
  투손: ['Tucson', '图森'], 솔트레이크시티: ['Salt Lake City', '盐湖城'], 덴버: ['Denver', '丹佛'], 볼더: ['Boulder', '博尔德'],
  댈러스: ['Dallas', '达拉斯'], 오스틴: ['Austin', '奥斯汀'], 휴스턴: ['Houston', '休斯敦'], 샌안토니오: ['San Antonio', '圣安东尼奥'],
  뉴올리언스: ['New Orleans', '新奥尔良'], 내슈빌: ['Nashville', '纳什维尔'], 애틀랜타: ['Atlanta', '亚特兰大'], 샬럿: ['Charlotte', '夏洛特'],
  올랜도: ['Orlando', '奥兰多'], 마이애미: ['Miami', '迈阿密'], 탬파: ['Tampa', '坦帕'], 시카고: ['Chicago', '芝加哥'], 디트로이트: ['Detroit', '底特律'],
  미니애폴리스: ['Minneapolis', '明尼阿波利斯'], 밀워키: ['Milwaukee', '密尔沃基'], 세인트루이스: ['St. Louis', '圣路易斯'],
  인디애나폴리스: ['Indianapolis', '印第安纳波利斯'], 콜럼버스: ['Columbus', '哥伦布'], 피츠버그: ['Pittsburgh', '匹兹堡'],
  필라델피아: ['Philadelphia', '费城'], 볼티모어: ['Baltimore', '巴尔的摩'], '워싱턴 D.C.': ['Washington, D.C.', '华盛顿'], '워싱턴 DC': ['Washington, D.C.', '华盛顿'],
  워싱턴: ['Washington, D.C.', '华盛顿'], 뉴욕: ['New York', '纽约'], 보스턴: ['Boston', '波士顿'], 케임브리지: ['Cambridge', '剑桥'],
  호놀룰루: ['Honolulu', '檀香山'], 하와이: ['Hawaii', '夏威夷'], 마우이: ['Maui', '毛伊岛'], 알래스카: ['Alaska', '阿拉斯加'],
  밴쿠버: ['Vancouver', '温哥华'], 토론토: ['Toronto', '多伦多'], 몬트리올: ['Montreal', '蒙特利尔'], 오타와: ['Ottawa', '渥太华'],
  퀘벡: ['Quebec City', '魁北克'], 캘거리: ['Calgary', '卡尔加里'], 에드먼턴: ['Edmonton', '埃德蒙顿'], 밴프: ['Banff', '班夫'], 핼리팩스: ['Halifax', '哈利法克斯'],
  멕시코시티: ['Mexico City', '墨西哥城'], 칸쿤: ['Cancún', '坎昆'], 메리다: ['Mérida', '梅里达'], 산후안: ['San Juan', '圣胡安'], 푼타카나: ['Punta Cana', '蓬塔卡纳'],
  리우데자네이루: ['Rio de Janeiro', '里约热内卢'], 상파울루: ['São Paulo', '圣保罗'], 부에노스아이레스: ['Buenos Aires', '布宜诺斯艾利斯'],
  산티아고: ['Santiago', '圣地亚哥'], 보고타: ['Bogotá', '波哥大'], 리마: ['Lima', '利马'],
  런던: ['London', '伦敦'], 옥스퍼드: ['Oxford', '牛津'], 에든버러: ['Edinburgh', '爱丁堡'], 글래스고: ['Glasgow', '格拉斯哥'],
  맨체스터: ['Manchester', '曼彻斯特'], 브리스틀: ['Bristol', '布里斯托尔'], 버밍엄: ['Birmingham', '伯明翰'], 리버풀: ['Liverpool', '利物浦'],
  카디프: ['Cardiff', '加的夫'], 벨파스트: ['Belfast', '贝尔法斯特'], 셰필드: ['Sheffield', '谢菲尔德'], 더블린: ['Dublin', '都柏林'],
  파리: ['Paris', '巴黎'], 리옹: ['Lyon', '里昂'], 니스: ['Nice', '尼斯'], 마르세유: ['Marseille', '马赛'], 스트라스부르: ['Strasbourg', '斯特拉斯堡'],
  그르노블: ['Grenoble', '格勒诺布尔'], 툴루즈: ['Toulouse', '图卢兹'], 낭트: ['Nantes', '南特'], 렌: ['Rennes', '雷恩'], 칸: ['Cannes', '戛纳'],
  베를린: ['Berlin', '柏林'], 뮌헨: ['Munich', '慕尼黑'], 함부르크: ['Hamburg', '汉堡'], 프랑크푸르트: ['Frankfurt', '法兰克福'], 쾰른: ['Cologne', '科隆'],
  드레스덴: ['Dresden', '德累斯顿'], 라이프치히: ['Leipzig', '莱比锡'], 슈투트가르트: ['Stuttgart', '斯图加特'], 자르브뤼켄: ['Saarbrücken', '萨尔布吕肯'],
  다름슈타트: ['Darmstadt', '达姆施塔特'], 브레멘: ['Bremen', '不来梅'], 하노버: ['Hanover', '汉诺威'],
  로마: ['Rome', '罗马'], 밀라노: ['Milan', '米兰'], 베네치아: ['Venice', '威尼斯'], 피렌체: ['Florence', '佛罗伦萨'], 토리노: ['Turin', '都灵'],
  볼로냐: ['Bologna', '博洛尼亚'], 나폴리: ['Naples', '那不勒斯'], 제노바: ['Genoa', '热那亚'], 카타니아: ['Catania', '卡塔尼亚'], 트렌토: ['Trento', '特伦托'],
  바르셀로나: ['Barcelona', '巴塞罗那'], 마드리드: ['Madrid', '马德里'], 발렌시아: ['Valencia', '瓦伦西亚'], 세비야: ['Seville', '塞维利亚'],
  사라고사: ['Zaragoza', '萨拉戈萨'], 말라가: ['Málaga', '马拉加'], 그라나다: ['Granada', '格拉纳达'], 빌바오: ['Bilbao', '毕尔巴鄂'],
  '산티아고데콤포스텔라': ['Santiago de Compostela', '圣地亚哥-德孔波斯特拉'], 마요르카: ['Mallorca', '马略卡'],
  리스본: ['Lisbon', '里斯本'], 포르투: ['Porto', '波尔图'], 취리히: ['Zurich', '苏黎世'], 제네바: ['Geneva', '日内瓦'], 로잔: ['Lausanne', '洛桑'], 바젤: ['Basel', '巴塞尔'],
  빈: ['Vienna', '维也纳'], 그라츠: ['Graz', '格拉茨'], 잘츠부르크: ['Salzburg', '萨尔茨堡'], 인스브루크: ['Innsbruck', '因斯布鲁克'],
  암스테르담: ['Amsterdam', '阿姆斯特丹'], 로테르담: ['Rotterdam', '鹿特丹'], 델프트: ['Delft', '代尔夫特'], 에인트호번: ['Eindhoven', '埃因霍温'],
  헤이그: ['The Hague', '海牙'], 위트레흐트: ['Utrecht', '乌得勒支'], 마스트리흐트: ['Maastricht', '马斯特里赫特'], 브뤼셀: ['Brussels', '布鲁塞尔'],
  루벤: ['Leuven', '鲁汶'], 겐트: ['Ghent', '根特'], 아테네: ['Athens', '雅典'], 테살로니키: ['Thessaloniki', '塞萨洛尼基'], 크레타: ['Crete', '克里特'], 로도스: ['Rhodes', '罗得岛'],
  스톡홀름: ['Stockholm', '斯德哥尔摩'], 예테보리: ['Gothenburg', '哥德堡'], 말뫼: ['Malmö', '马尔默'], 룬드: ['Lund', '隆德'], 오슬로: ['Oslo', '奥斯陆'],
  베르겐: ['Bergen', '卑尔根'], 트론헤임: ['Trondheim', '特隆赫姆'], 코펜하겐: ['Copenhagen', '哥本哈根'], 오르후스: ['Aarhus', '奥胡斯'],
  헬싱키: ['Helsinki', '赫尔辛基'], 레이캬비크: ['Reykjavik', '雷克雅未克'], 바르샤바: ['Warsaw', '华沙'], 크라쿠프: ['Kraków', '克拉科夫'],
  프라하: ['Prague', '布拉格'], 브르노: ['Brno', '布尔诺'], 부다페스트: ['Budapest', '布达佩斯'], 류블랴나: ['Ljubljana', '卢布尔雅那'], 블레드: ['Bled', '布莱德'],
  자그레브: ['Zagreb', '萨格勒布'], 두브로브니크: ['Dubrovnik', '杜布罗夫尼克'], 부쿠레슈티: ['Bucharest', '布加勒斯特'], 소피아: ['Sofia', '索非亚'],
  베오그라드: ['Belgrade', '贝尔格莱德'], 탈린: ['Tallinn', '塔林'], 리가: ['Riga', '里加'], 빌뉴스: ['Vilnius', '维尔纽斯'],
  시드니: ['Sydney', '悉尼'], 멜버른: ['Melbourne', '墨尔本'], 브리즈번: ['Brisbane', '布里斯班'], 퍼스: ['Perth', '珀斯'], 애들레이드: ['Adelaide', '阿德莱德'],
  캔버라: ['Canberra', '堪培拉'], 골드코스트: ['Gold Coast', '黄金海岸'], 케언스: ['Cairns', '凯恩斯'], 호바트: ['Hobart', '霍巴特'],
  오클랜드: ['Auckland', '奥克兰'], 웰링턴: ['Wellington', '惠灵顿'], 크라이스트처치: ['Christchurch', '克赖斯特彻奇'], 퀸스타운: ['Queenstown', '皇后镇'],
  케이프타운: ['Cape Town', '开普敦'], 요하네스버그: ['Johannesburg', '约翰内斯堡'], 더반: ['Durban', '德班'], 카이로: ['Cairo', '开罗'],
  마라케시: ['Marrakesh', '马拉喀什'], 키갈리: ['Kigali', '基加利'], 나이로비: ['Nairobi', '内罗毕'],
};

/* ---------- 화면 문구 ---------- */
const ORDINAL = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;

const ko = {
  title: 'BK 인정 학회 제출 일정',
  asOf: '자료 기준일',
  files: { xlsx: '엑셀', poster: '포스터 PDF', list: 'BK 인정 목록' },
  search: '학회명, 장소 검색',
  searchLabel: '학회명과 장소로 검색',
  fieldFilter: '분야 필터',
  reset: '초기화',
  resetAll: '검색과 필터 초기화',
  empty: '조건에 맞는 학회가 없습니다.',
  total: (n: number) => ({ n: `${n}`, unit: '건' }),
  sortGroup: '정렬',
  sortBy: (label: string, desc: boolean) => `${label} ${desc ? '내림차순' : '오름차순'}으로 정렬`,
  sorted: (desc: boolean): string => (desc ? ' 내림차순 정렬됨' : ' 오름차순 정렬됨'),
  col: {
    group: '묶음', paper: 'Paper 마감', abstract: 'Abstract 마감', name: '학회 · 회차',
    field: '분야', bk: 'BK 인정 IF (CCF)', period: '학회 기간', place: '장소',
  },
  sortShort: { paper: 'Paper 마감', period: '학회 기간', name: '학회명', bk: 'BK IF (CCF)' },
  sortTiny: { paper: '마감', period: '기간', name: '학회명', bk: 'IF' },
  due: '마감',
  paperLabel: 'Paper',
  abstractLabel: 'Abstract',
  close: '닫기',
  less: '간략히',
  ifKind: 'IF 구분',
  clear: '검색어 지우기',
  searchShort: '검색',
  filterShort: '필터와 정렬',
  show: (n: number): string => `${n}건 보기`,
  timeline: {
    title: '타임라인',
    today: '오늘',
    due: '논문 마감',
    event: '학회 기간',
    abstract: 'Abstract 마감',
    overview: '전체 기간에서 위치 이동',
  },
  est: '예상',
  venue: '개최지',
  official: '공식 페이지',
  ccfTitle: (g: string) => `CCF 등급 ${g}`,
  language: '언어',
  foot: {
    terms: [
      ['없음', '별도 Abstract 마감 없음'], ['없음*', '전회 기준으로 없음'], ['미공지 / 미발표', '공식 발표 전'],
      ['예상', '공식 발표 전이라 전회 일정으로 추정한 날짜'], ['잠정', '공식 사이트에 나왔지만 바뀔 수 있는 날짜'],
    ] as [string, string][],
    time: '마감 시각과 시간대(AoE 등)는 각 학회 CFP에서 확인하세요.',
    absYear: '연도가 붙은 Abstract 날짜는 Paper 마감과 해가 다릅니다.',
    ccf: (edition: string) =>
      `CCF는 중국컴퓨터학회 추천 목록 ${edition}의 등급입니다. 등급이 없으면 목록에 없는 학회입니다. 정렬은 BK 인정 IF만 보며, oral과 spotlight로 나뉜 학회는 oral 값을 씁니다.`,
    files: '',
  },
};
export type Ui = typeof ko;

const en: Ui = {
  title: 'BK-Recognized Conference Deadlines',
  asOf: 'Data as of',
  files: { xlsx: 'Excel', poster: 'Poster PDF', list: 'BK list' },
  search: 'Search name or location',
  searchLabel: 'Search by conference name or location',
  fieldFilter: 'Filter by field',
  reset: 'Reset',
  resetAll: 'Reset search and filters',
  empty: 'No conferences match your filters.',
  total: (n) => ({ n: `${n}`, unit: n === 1 ? ' entry' : ' entries' }),
  sortGroup: 'Sort',
  sortBy: (label, desc) => `Sort by ${label}, ${desc ? 'descending' : 'ascending'}`,
  sorted: (desc) => (desc ? ' sorted descending' : ' sorted ascending'),
  col: {
    group: 'Group', paper: 'Paper deadline', abstract: 'Abstract deadline', name: 'Conference · Round',
    field: 'Field', bk: 'BK IF (CCF)', period: 'Conference dates', place: 'Location',
  },
  sortShort: { paper: 'Deadline', period: 'Dates', name: 'Name', bk: 'BK IF (CCF)' },
  sortTiny: { paper: 'Deadline', period: 'Dates', name: 'Name', bk: 'IF' },
  due: 'due',
  paperLabel: 'Paper',
  abstractLabel: 'Abstract',
  close: 'Close',
  less: 'Show less',
  ifKind: 'IF by type',
  clear: 'Clear search',
  searchShort: 'Search',
  filterShort: 'Filter and sort',
  show: (n) => `Show ${n}`,
  timeline: {
    title: 'Timeline',
    today: 'Today',
    due: 'Paper deadlines',
    event: 'Conference dates',
    abstract: 'Abstract deadline',
    overview: 'Move within the full period',
  },
  est: 'Est.',
  venue: 'Location',
  official: 'official page',
  ccfTitle: (g) => `CCF rank ${g}`,
  language: 'Language',
  foot: {
    terms: [
      ['None', 'no separate abstract deadline'], ['None*', 'none in the previous edition'], ['TBA', 'not officially announced yet'],
      ['Est.', 'not announced yet, estimated from the previous edition'], ['Tentative', 'posted on the official site but may change'],
    ],
    time: 'Check each CFP for the exact time and time zone (such as AoE).',
    absYear: 'An abstract date shown with a year falls in a different year from its paper deadline.',
    ccf: (edition) =>
      `BK IF is the impact factor assigned by the Korean BK21 program. CCF is the rank in the China Computer Federation list, ${edition}. No rank means the conference is not on that list. Sorting uses BK IF only, and the oral value where oral and spotlight differ.`,
    files: 'The Excel and PDF files are in Korean.',
  },
};

const zh: Ui = {
  title: 'BK 认定会议投稿日程',
  asOf: '数据日期',
  files: { xlsx: 'Excel', poster: '海报 PDF', list: 'BK 认定名录' },
  search: '搜索会议名称或地点',
  searchLabel: '按会议名称和地点搜索',
  fieldFilter: '按领域筛选',
  reset: '重置',
  resetAll: '重置搜索和筛选',
  empty: '没有符合条件的会议。',
  total: (n) => ({ n: `${n}`, unit: ' 条' }),
  sortGroup: '排序',
  sortBy: (label, desc) => `按${label}${desc ? '降序' : '升序'}排列`,
  sorted: (desc) => (desc ? ' 已按降序排列' : ' 已按升序排列'),
  col: {
    group: '分组', paper: '论文截止', abstract: '摘要截止', name: '会议 · 轮次',
    field: '领域', bk: 'BK 认定 IF (CCF)', period: '会议日期', place: '地点',
  },
  sortShort: { paper: '论文截止', period: '会议日期', name: '会议名称', bk: 'BK IF (CCF)' },
  sortTiny: { paper: '截止', period: '会期', name: '名称', bk: 'IF' },
  due: '截止',
  paperLabel: '论文',
  abstractLabel: '摘要',
  close: '关闭',
  less: '收起',
  ifKind: 'IF 区分',
  clear: '清除搜索',
  searchShort: '搜索',
  filterShort: '筛选和排序',
  show: (n) => `查看 ${n} 条`,
  timeline: {
    title: '时间轴',
    today: '今天',
    due: '论文截止',
    event: '会议日期',
    abstract: '摘要截止',
    overview: '在全部时间范围内移动',
  },
  est: '预计',
  venue: '地点',
  official: '官方页面',
  ccfTitle: (g) => `CCF ${g} 类`,
  language: '语言',
  foot: {
    terms: [
      ['无', '没有单独的摘要截止日期'], ['无*', '上一届没有单独的摘要截止日期'], ['未公布', '官方尚未公布'],
      ['预计', '官方尚未公布，按上一届日程推算的日期'], ['暂定', '官网已公布但可能变动的日期'],
    ],
    time: '截止的具体时刻和时区（如 AoE）请以各会议的 CFP 为准。',
    absYear: '带年份的摘要日期与论文截止不在同一年。',
    ccf: (edition) =>
      `BK IF 是韩国 BK21 项目认定的影响因子。CCF 是中国计算机学会推荐目录${edition}的等级，没有等级表示该会议不在目录中。排序只依据 BK IF；区分 oral 和 spotlight 的会议取 oral 的数值。`,
    files: 'Excel 和 PDF 文件为韩文版。',
  },
};

/* ---------- 언어별 표기 함수 ---------- */
const WEEK: Record<Lang, string[]> = {
  ko: ['일', '월', '화', '수', '목', '금', '토'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  zh: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'],
};
const MONTH_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const HANGUL = /[가-힣]/;

export function locale(lang: Lang) {
  const i = lang === 'en' ? 0 : 1;
  const pick = (dict: Record<string, Pair>, key: string) => (lang === 'ko' ? key : dict[key]?.[i] ?? key);

  /** 엑셀에는 '상시 접수'로 적지만 페이지에는 '상시'로 줄여 보인다 */
  const word = (t: string) => (lang === 'ko' && t === '상시 접수' ? '상시' : pick(WORDS, t));

  /* 날짜는 시간대에 흔들리지 않게 문자열을 직접 나눈다 */
  const md = (iso: string) => {
    const m = Number(iso.slice(5, 7));
    return lang === 'en' ? `${MONTH_EN[m - 1]} ${Number(iso.slice(8))}` : `${m}.${iso.slice(8)}`;
  };
  const range = (a: string, b: string) =>
    lang === 'en' && a.slice(0, 7) === b.slice(0, 7) ? `${md(a)}–${Number(b.slice(8))}` : `${md(a)}–${md(b)}`;

  /** 끝에 붙은 (잠정) 을 떼어 따로 옮긴다 */
  const withMark = (text: string, f: (t: string) => string) => {
    const m = /^(.*) \(([^()]+)\)$/.exec(text);
    if (lang === 'ko' || !m || !(m[2] in WORDS)) return f(text);
    return lang === 'en' ? `${f(m[1])} (${pick(WORDS, m[2]).toLowerCase()})` : `${f(m[1])}（${pick(WORDS, m[2])}）`;
  };
  const city = (text: string) => {
    if (lang === 'ko') return text;
    if (text in WORDS) return pick(WORDS, text);
    if (text in COUNTRIES) return pick(COUNTRIES, text);
    const [country, ...rest] = text.split(' ');
    const name = rest.join(' ');
    if (!(country in COUNTRIES) || !(name in CITIES)) return text;
    return lang === 'en' ? `${CITIES[name][0]}, ${COUNTRIES[country][0]}` : `${COUNTRIES[country][1]}${CITIES[name][1]}`;
  };

  return {
    lang,
    ui: { ko, en, zh }[lang],
    md,
    range,
    /** 학회가 두 기간으로 나뉠 때 뒤쪽 기간. 엑셀에서 '10.14' 꼴로 온다 */
    extra: ([a, b]: string[]) => {
      const iso = (t: string) => `0000-${t.split('.')[0].padStart(2, '0')}-${t.split('.')[1]}`;
      return range(iso(a), iso(b));
    },
    weekday: (iso: string) => WEEK[lang][new Date(`${iso}T00:00:00Z`).getUTCDay()],
    fullDate: (iso: string) => (lang === 'en' ? `${md(iso)}, ${iso.slice(0, 4)}` : iso.replaceAll('-', '.')),
    year: (y: string) => (lang === 'en' ? y : `${y}${lang === 'zh' ? '年' : '년'}`),
    month: (m: number) => (lang === 'en' ? { text: MONTH_EN[m - 1], unit: '' } : { text: String(m), unit: lang === 'zh' ? '月' : '월' }),
    yearMonth: (iso: string) => {
      const m = Number(iso.slice(5, 7));
      return { ko: `${iso.slice(0, 4)}년 ${m}월`, en: `${MONTH_EN[m - 1]} ${iso.slice(0, 4)}`, zh: `${iso.slice(0, 4)}年${m}月` }[lang];
    },
    word,
    /** 휴대폰의 날짜 칸처럼 좁은 자리에 쓰는 짧은 말 */
    tag: (t: string) => (lang === 'en' && t === '잠정' ? 'Tent.' : lang === 'zh' && t === '상시 접수' ? '滚动' : word(t)),
    round: (t: string) => {
      const m = /^(\d+)차$/.exec(t);
      if (lang === 'ko') return t;
      return m ? (lang === 'en' ? `Round ${m[1]}` : `第${m[1]}轮`) : pick(WORDS, t);
    },
    field: (t: string) =>
      lang === 'ko' ? t : FIELD_WHOLE[t]?.[i] ?? t.split('·').map((w) => pick(FIELD_WORDS, w)).join(lang === 'en' ? ' · ' : '·'),
    place: (t: string) => withMark(t, city),
    edition: (t: string) => {
      const m = /^제(\d+)판\((\d{4})\)$/.exec(t);
      if (lang === 'ko' || !m) return t;
      return lang === 'en' ? `${ORDINAL(Number(m[1]))} edition (${m[2]})` : `第${m[1]}版（${m[2]}）`;
    },
  };
}
export type Locale = ReturnType<typeof locale>;

/** 자세히 볼 때의 한 줄 표기. 휴대폰 목록에서 펼친 칸과 타임라인 카드가 함께 쓴다 */
export function facts(r: Row, L: Locale) {
  const mark = (t: string | null) => (t ? ` (${t})` : '');
  const est = (on: boolean) => (on ? L.ui.est : null);
  const day = (d: Row['abstract']) =>
    d.date ? `${L.fullDate(d.date)} ${L.weekday(d.date)}${mark(est(d.est) ?? (d.note && L.word(d.note)))}` : d.text ? L.word(d.text) : '';
  const { start, end, extra } = r.period;
  const span = L.lang === 'en'
    ? `${L.range(start, end)}, ${end.slice(0, 4)}`
    : `${L.fullDate(start)}–${L.fullDate(end).slice(start.slice(0, 4) === end.slice(0, 4) ? 5 : 0)}`;
  return {
    paper: day(r.paper),
    abstract: day(r.abstract),
    period: `${span}${extra ? ` + ${L.extra(extra)}` : ''}${mark(est(r.period.est))}`,
    /** oral 과 spotlight 로 나뉜 IF. 나뉘지 않으면 숫자만 나온다 */
    impact: r.bk.map((b) => (b.kind ? `${b.v} ${b.kind}` : b.v)).join(' / '),
  };
}

/** 영어나 중국어로 옮기지 못해 한글이 그대로 남는 값. 빌드할 때 알려 준다 */
export function untranslated(rows: Row[], fields: { label: string }[]) {
  const out = new Set<string>();
  for (const L of [locale('en'), locale('zh')]) {
    const check = (from: string | null, f: (t: string) => string) => {
      if (from && HANGUL.test(f(from))) out.add(from);
    };
    for (const f of fields) check(f.label, L.field);
    for (const r of rows) {
      check(r.field, L.field);
      check(r.round, L.round);
      check(r.place.main, L.place);
      check(r.place.sub, L.place);
      for (const d of [r.abstract, r.paper]) {
        check(d.text, L.word);
        check(d.note, L.word);
      }
    }
  }
  return [...out];
}
