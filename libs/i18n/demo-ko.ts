/**
 * Korean for the invented demo marketplace (backend: demo/demo-data.ts).
 *
 * The database keeps the English text, so English visitors still see English. In Korean, server answers are
 * translated here by EXACT match of a whole seeded string. Text a person typed does not match and stays as written.
 */

/** Sentences and titles that only the demo seed writes. */
const TEXT: Record<string, string> = {
  // requests and past jobs
  'Loyalty card app for regular customers': '단골 고객용 적립 카드 앱',
  'Online shop for our coffee beans': '원두 온라인 쇼핑몰',
  'New packaging for our house blend': '하우스 블렌드 새 패키지',
  'Ads for the second store opening': '2호점 오픈 광고',
  'Text reminders for our coffee club': '커피 클럽 문자 알림',
  'Tablet menu for the counter': '카운터용 태블릿 메뉴판',
  'Table booking page': '좌석 예약 페이지',
  'Wholesale order form': '도매 주문서',
  'Website speed and mobile fixes': '웹사이트 속도·모바일 개선',
  'New website for our shop': '매장 새 웹사이트',
  'New website for Hanbit': '한빛 새 웹사이트',
  'Gift card page': '기프트 카드 페이지',
  'Staff schedule page': '직원 근무표 페이지',
  'Delivery tracking page': '배송 조회 페이지',
  'Patient reminder messages': '환자 예약 알림 메시지',
  'Online appointment booking for our clinic': '병원 온라인 진료 예약',
  'Product catalog website with quote requests': '견적 요청이 되는 제품 카탈로그 웹사이트',
  'Attendance and payment reports': '출결·수납 리포트',
  'Parent portal for class schedules': '수업 일정 학부모 포털',
  'New company website': '회사 새 웹사이트',
  'Booking form for our customers': '고객용 예약 신청서',
  'Sales report automation': '매출 리포트 자동화',
  'Yearly tax filing': '연간 세금 신고',
  'Supplier contract review': '공급업체 계약서 검토',
  'Hiring plan for two roles': '두 개 직무 채용 계획',
  'Spring promotion campaign': '봄 프로모션 캠페인',
  'Monthly newsletter setup': '월간 뉴스레터 구축',
  'Search ads for a new product': '신제품 검색 광고',
  'Logo refresh': '로고 리뉴얼',
  'Product video for the website': '웹사이트용 제품 영상',
  'Printed menu and flyers': '인쇄 메뉴판과 전단지',

  // quote, reviews, buyer companies
  'We can do this. The price includes one round of changes and a short handover.': '맡을 수 있어요. 견적에는 1회 수정과 간단한 인수인계가 포함돼요.',
  'Clear plan, weekly updates and delivered when promised.': '계획이 분명했고, 매주 진행 상황을 알려 주셨고, 약속한 날짜에 납품해 주셨어요.',
  'They asked good questions first. The result needed almost no changes.': '먼저 꼭 필요한 질문을 해 주셨어요. 결과물은 거의 고칠 게 없었어요.',
  'Good work. One step took a few days longer, and they told us early.': '작업이 좋았어요. 한 단계가 며칠 더 걸렸지만 미리 알려 주셨어요.',
  'Friendly and precise. We will order again.': '친절하고 꼼꼼했어요. 다시 맡길 거예요.',
  'Solid result and fair price. The handover notes were helpful.': '결과가 탄탄하고 가격이 합리적이었어요. 인수인계 문서가 도움이 됐어요.',
  'Our team could use it from the first day.': '첫날부터 팀에서 바로 쓸 수 있었어요.',
  'A Seoul coffee roaster with two cafes and an online shop for beans.': '카페 두 곳과 원두 온라인몰을 운영하는 서울의 커피 로스터리예요.',
  'A neighbourhood clinic for children and adults with four doctors.': '의사 네 명이 아이와 어른을 함께 보는 동네 병원이에요.',
  'A small workshop that builds solid wood furniture to order.': '원목 가구를 주문 제작하는 작은 공방이에요.',
  'An after-school academy for elementary students in Mapo.': '마포의 초등학생 대상 방과 후 학원이에요.',
  'An invented demo company.': '데모용으로 만든 가상의 회사예요.',

  // provider introductions
  'We are a small team in Seoul that builds websites and web apps for shops, clinics and local services. We start with a short plan you can read, show progress every week, and hand over the code and the accounts to you.':
    '서울에서 매장, 병원, 지역 서비스업체의 웹사이트와 웹 앱을 만드는 작은 팀이에요. 읽기 쉬운 짧은 계획서로 시작하고, 매주 진행 상황을 보여 드리며, 코드와 계정은 모두 넘겨 드려요.',
  'We are a small team in Seoul that builds websites and web apps for shops, clinics and local services.': '서울에서 매장, 병원, 지역 서비스업체의 웹사이트와 웹 앱을 만드는 작은 팀이에요.',
  'We move small companies to the cloud and keep them running. Backups, alerts and a written recovery plan come with every setup.':
    '작은 회사의 클라우드 이전과 운영을 맡아요. 모든 구축에는 백업, 알림, 문서화한 복구 계획이 함께 제공돼요.',
  'We move small companies to the cloud and keep them running.': '작은 회사의 클라우드 이전과 운영을 맡아요.',
  'We turn sales and stock spreadsheets into dashboards a team reads every morning, and add simple forecasts where they help.':
    '매출·재고 스프레드시트를 팀이 매일 아침 확인하는 대시보드로 바꾸고, 필요한 곳에는 간단한 예측을 더해요.',
  'We turn sales and stock spreadsheets into dashboards a team reads every morning, and add simple forecasts where they help': '매출·재고 스프레드시트를 팀이 매일 아침 확인하는 대시보드로 바꿔요.',
  'Bookkeeping, VAT filing and payroll for small companies, explained in Korean and English. You always know what is due and when.':
    '작은 회사의 기장, 부가세 신고, 급여를 한국어와 영어로 설명해 드려요. 언제까지 무엇을 해야 하는지 항상 알 수 있어요.',
  'Bookkeeping, VAT filing and payroll for small companies, explained in Korean and English.': '작은 회사의 기장, 부가세 신고, 급여를 한국어와 영어로 설명해 드려요.',
  'Hiring and HR for teams without an HR department. We write the job post, run the first interviews and prepare a clear first week.':
    '인사팀이 없는 회사의 채용과 인사를 맡아요. 채용 공고를 쓰고, 1차 면접을 진행하고, 입사 첫 주를 분명하게 준비해 드려요.',
  'Hiring and HR for teams without an HR department.': '인사팀이 없는 회사의 채용과 인사를 맡아요.',
  'Plain-language growth plans for owners who need to decide what to do next quarter, with numbers to back each choice.':
    '다음 분기에 무엇을 할지 정해야 하는 대표님께, 선택마다 숫자로 뒷받침한 성장 계획을 쉬운 말로 드려요.',
  'Plain-language growth plans for owners who need to decide what to do next quarter, with numbers to back each choice': '다음 분기 결정을 위한 쉬운 말의 성장 계획을 드려요.',
  'Search and social campaigns for Korean and international brands. One clear report each month: what we spent, what came back, what changes.':
    '국내외 브랜드의 검색·소셜 광고를 운영해요. 매달 쓴 비용, 돌아온 성과, 바꿀 점을 한 장의 리포트로 드려요.',
  'Search and social campaigns for Korean and international brands.': '국내외 브랜드의 검색·소셜 광고를 운영해요.',
  'We run social accounts for cafes, shops and studios: a monthly calendar, real photos and fast, friendly replies.':
    '카페, 매장, 스튜디오의 소셜 계정을 운영해요. 월간 캘린더, 실제 사진, 빠르고 친절한 답글을 제공해요.',
  'Website text, product pages and newsletters in English and German, written to sound like your company.':
    '회사의 말투를 살린 웹사이트 문구, 제품 페이지, 뉴스레터를 영어와 독일어로 써 드려요.',
  'Identities and interface design for food, travel and lifestyle brands. Three directions first, then one finished system you can use yourself.':
    '식음료, 여행, 라이프스타일 브랜드의 아이덴티티와 화면 디자인을 해요. 먼저 세 가지 방향을 제안한 뒤, 직접 쓸 수 있는 완성본 하나를 드려요.',
  'Identities and interface design for food, travel and lifestyle brands.': '식음료, 여행, 라이프스타일 브랜드의 아이덴티티와 화면 디자인을 해요.',
  'Short product videos and animated explainers. You approve the storyboard before we film or animate anything.':
    '짧은 제품 영상과 애니메이션 설명 영상을 만들어요. 촬영이나 애니메이션 작업 전에 스토리보드를 먼저 확인받아요.',
  'Short product videos and animated explainers.': '짧은 제품 영상과 애니메이션 설명 영상을 만들어요.',
  'Illustrated menus, catalogs and booth graphics, delivered ready for the printer.':
    '일러스트 메뉴판, 카탈로그, 부스 그래픽을 바로 인쇄할 수 있는 파일로 드려요.',
  'Illustrated menus, catalogs and booth graphics, delivered ready for the printer': '일러스트 메뉴판, 카탈로그, 부스 그래픽을 만들어요.',
};

/**
 * Short words (service names, skills, portfolio titles). A real company could use the same words, so these
 * are not translated in the queries that fill its own edit forms.
 */
const SHORT: Record<string, string> = {
  // services
  'Business website': '기업 웹사이트', 'Online ordering or booking': '온라인 주문·예약', 'Monthly care and updates': '월간 유지보수',
  'Cloud move': '클라우드 이전', 'Backup and monitoring setup': '백업·모니터링 구축', 'On-call support': '긴급 대응 지원',
  'Sales dashboard': '매출 대시보드', 'Data cleanup': '데이터 정리', 'AI assistant for documents': '문서용 AI 어시스턴트',
  'Monthly bookkeeping': '월간 기장', 'VAT filing': '부가세 신고', 'Company setup': '법인 설립',
  'Hiring one role': '1개 직무 채용', 'Employee handbook': '직원 안내서', 'HR support': '인사 지원',
  'Pricing review': '가격 정책 점검', 'Market entry study': '시장 진입 조사', 'Advisory call': '전화 자문',
  'Ad campaign setup': '광고 캠페인 세팅', 'Ad management': '광고 운영', 'SEO audit': 'SEO 진단',
  'Social media management': '소셜 미디어 운영', 'Content calendar': '콘텐츠 캘린더', 'Short video pack': '숏폼 영상 패키지',
  'Website copy': '웹사이트 문구', 'Newsletter': '뉴스레터', 'Translation': '번역',
  'Logo and brand guide': '로고·브랜드 가이드', 'App or web design': '앱·웹 디자인', 'Packaging design': '패키지 디자인',
  '30 second product video': '30초 제품 영상', 'Animated explainer': '애니메이션 설명 영상', 'Editing': '영상 편집',
  'Illustrated menu': '일러스트 메뉴판', 'Catalog layout': '카탈로그 편집', 'Event booth graphics': '행사 부스 그래픽',

  // portfolio
  'Page plan for a booking site': '예약 사이트 화면 설계', 'Gallery site for a photo studio': '사진관 갤러리 사이트', 'Order system back office': '주문 관리자 화면',
  'Storage upgrade for a clinic': '병원 저장장치 증설', 'Server room plan': '서버실 설계', 'Office network cleanup': '사무실 네트워크 정비',
  'Retail sales dashboard': '유통 매출 대시보드', 'Analytics workspace': '분석 작업 환경', 'Data pipeline logs': '데이터 파이프라인 로그',
  'Yearly report for a retailer': '유통사 연간 보고서', 'Cash flow review': '현금 흐름 점검', 'Budget plan workshop': '예산 계획 워크숍',
  'Hiring sprint for a cafe group': '카페 체인 집중 채용', 'Onboarding notebook': '온보딩 노트', 'Team process workshop': '팀 업무 방식 워크숍',
  'Pricing study': '가격 연구', 'Market tracker': '시장 동향 표', 'Investor numbers': '투자자용 지표',
  'Product launch campaign': '신제품 출시 캠페인', 'Monthly report screen': '월간 리포트 화면', 'Season sale campaign': '시즌 세일 캠페인',
  'Cafe content series': '카페 콘텐츠 시리즈', 'Community campaign': '커뮤니티 캠페인', 'Music brand posts': '음악 브랜드 게시물',
  'Brand story for a bookshop': '서점 브랜드 스토리', 'Developer guide': '개발자 가이드', 'Launch page text': '출시 페이지 문구',
  'Colorful identity mural': '컬러 아이덴티티 벽화', 'Design studio screens': '디자인 스튜디오 화면', 'Sound brand concept': '사운드 브랜드 콘셉트',
  'Product shoot': '제품 촬영', 'Game gear spot': '게임 장비 광고', 'Autumn brand film': '가을 브랜드 필름',
  'Seasonal poster set': '계절 포스터 세트', 'Studio catalog layout': '스튜디오 카탈로그 편집', 'Stationery color study': '문구 컬러 연구',

  // skills
  'Payments': '결제', 'Monitoring': '모니터링', 'Load testing': '부하 테스트', 'Dashboards': '대시보드', 'Forecasting': '수요 예측',
  'Bookkeeping': '기장', 'VAT': '부가세', 'Payroll': '급여', 'Contracts': '계약', 'Recruiting': '채용', 'Onboarding': '온보딩',
  'HR policy': '인사 규정', 'Process design': '업무 설계', 'Planning': '사업 계획', 'Pricing': '가격 정책', 'Market research': '시장 조사',
  'Google Ads': '구글 광고', 'Naver Ads': '네이버 광고', 'Analytics': '데이터 분석', 'Community': '커뮤니티',
  'Copywriting': '카피라이팅', 'SEO writing': 'SEO 글쓰기', 'Newsletters': '뉴스레터', 'Logo': '로고', 'Brand guide': '브랜드 가이드',
  'Packaging': '패키지', 'Filming': '촬영', 'Storyboards': '스토리보드', 'Illustration': '일러스트', 'Menus': '메뉴판', 'Catalogs': '카탈로그', 'Print': '인쇄',
};

/** Price units, only in the `unit` field. */
const UNITS: Record<string, string> = {
  project: '프로젝트', month: '월', filing: '신고 1건', hire: '채용 1명', hour: '시간', issue: '1회 발행', '1000 words': '1000단어', product: '제품 1개', video: '영상 1편',
};

/** The seed writes request descriptions as "<title>. <this sentence>". */
const DESCRIPTION_TAIL = '. We are looking for a reliable provider with a clear price and a realistic timeline.';

export function demoKorean(value: string, withShort = true): string {
  if (value.endsWith(DESCRIPTION_TAIL)) {
    const title = TEXT[value.slice(0, -DESCRIPTION_TAIL.length)];
    if (title) return `${title}. 가격이 분명하고 일정이 현실적인, 믿을 만한 파트너를 찾고 있어요.`;
  }
  return TEXT[value] ?? (withShort ? SHORT[value] : undefined) ?? value;
}

/** A copy of a server answer with the seeded texts in Korean. */
export function localizeDemoData(data: unknown, withShort = true, key = ''): any {
  if (typeof data === 'string') return key === 'unit' ? UNITS[data] ?? data : demoKorean(data, withShort);
  if (Array.isArray(data)) return data.map((item) => localizeDemoData(item, withShort, key));
  if (data && typeof data === 'object') {
    return Object.fromEntries(Object.entries(data).map(([k, v]) => [k, localizeDemoData(v, withShort, k)]));
  }
  return data;
}

let english: Map<string, string> | null = null;

/**
 * The reverse, for mutations: an edit form filled with the Korean demo text must save the stored English,
 * not the translation. Exact matches only, so text a person typed stays as written.
 */
export function restoreDemoData(data: unknown): any {
  if (!english) {
    english = new Map([...Object.entries(TEXT), ...Object.entries(SHORT), ...Object.entries(UNITS)].map(([en, ko]) => [ko, en]));
  }
  if (typeof data === 'string') {
    const tail = '. 가격이 분명하고 일정이 현실적인, 믿을 만한 파트너를 찾고 있어요.';
    if (data.endsWith(tail)) {
      const title = english.get(data.slice(0, -tail.length));
      if (title) return title + DESCRIPTION_TAIL;
    }
    return english.get(data) ?? data;
  }
  if (Array.isArray(data)) return data.map(restoreDemoData);
  if (data && Object.getPrototypeOf(data) === Object.prototype) {
    return Object.fromEntries(Object.entries(data).map(([k, v]) => [k, restoreDemoData(v)]));
  }
  return data; // files and other objects stay as they are
}
