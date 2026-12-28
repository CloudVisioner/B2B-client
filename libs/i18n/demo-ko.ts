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

  // the 12 extra sample providers
  'We build phone apps for small businesses that take bookings, orders or memberships. You get a clickable draft in the first two weeks, before the main work starts. We publish the app to the stores under your own accounts. After launch we fix problems and update the app when phones change.': '예약, 주문, 회원 관리를 하는 작은 회사의 모바일 앱을 만들어요. 본 작업을 시작하기 전, 첫 2주 안에 눌러 볼 수 있는 시안을 드려요. 앱은 고객사 계정으로 스토어에 등록해요. 출시 후에는 오류를 고치고, 휴대폰이 바뀌면 앱을 업데이트해 드려요.',
  'We build phone apps for small businesses that take bookings, orders or memberships.': '예약, 주문, 회원 관리를 하는 작은 회사의 모바일 앱을 만들어요.',
  'We set up and repair office networks for shops, clinics and small factories. A visit starts with a map of your cables, devices and weak points. We label everything we install and hand you the passwords in writing. A monthly plan adds remote checks and help on the phone.': '매장, 병원, 작은 공장의 사무실 네트워크를 구축하고 고쳐요. 방문하면 먼저 케이블, 장비, 취약한 부분을 그림으로 정리해요. 설치한 것에는 모두 라벨을 붙이고 비밀번호는 문서로 드려요. 월 관리 상품에는 원격 점검과 전화 지원이 포함돼요.',
  'We set up and repair office networks for shops, clinics and small factories.': '매장, 병원, 작은 공장의 사무실 네트워크를 구축하고 고쳐요.',
  'We test websites and apps before your customers do. Each round ends with a short list of problems, ordered by how much they hurt, with steps to repeat them. We can write automatic tests for the parts you change often. We work with your developers, not around them.': '고객보다 먼저 웹사이트와 앱을 시험해요. 매 차수가 끝나면 영향이 큰 순서로 정리한 문제 목록과 재현 방법을 드려요. 자주 바뀌는 부분은 자동 테스트로 만들어 드릴 수 있어요. 고객사 개발자와 함께 일해요.',
  'We test websites and apps before your customers do.': '고객보다 먼저 웹사이트와 앱을 시험해요.',
  'We help small companies with contracts, terms of use and privacy notices. You send the document and tell us what worries you. We answer in plain language and mark the parts to change. For regular work we agree on a fixed monthly fee in advance.': '작은 회사의 계약서, 이용약관, 개인정보 처리방침을 도와드려요. 문서를 보내고 걱정되는 점을 알려 주세요. 쉬운 말로 답하고 고칠 부분을 표시해 드려요. 정기 업무는 월 고정 비용을 미리 정해요.',
  'We help small companies with contracts, terms of use and privacy notices.': '작은 회사의 계약서, 이용약관, 개인정보 처리방침을 도와드려요.',
  'We take routine office work off your desk: email, calendars, bookings and data entry. One person learns your way of working and another covers holidays. You see a weekly list of what was done. You can start with ten hours a month and change the amount later.': '이메일, 일정, 예약, 데이터 입력 같은 반복 업무를 대신해요. 한 명이 고객사의 방식을 익히고, 휴가 때는 다른 한 명이 이어받아요. 매주 처리한 일 목록을 보여 드려요. 월 10시간부터 시작하고 나중에 바꿀 수 있어요.',
  'We take routine office work off your desk: email, calendars, bookings and data entry.': '이메일, 일정, 예약, 데이터 입력 같은 반복 업무를 대신해요.',
  'We help shops and makers keep stock and orders under control. We spend a day watching how goods move today. Then we write a simpler process your staff can follow, with a stock sheet or tool that fits it. We return after a month to see what did not work.': '매장과 제조업체의 재고·주문 관리를 도와드려요. 하루 동안 지금 물건이 어떻게 움직이는지 살펴봐요. 그다음 직원이 따라 하기 쉬운 절차와 그에 맞는 재고표나 도구를 만들어 드려요. 한 달 뒤 다시 방문해 잘 안 된 부분을 확인해요.',
  'We help shops and makers keep stock and orders under control.': '매장과 제조업체의 재고·주문 관리를 도와드려요.',
  'We help online shops show their products well and find buyers for them. We photograph the products, write the product pages and set up small ad tests. Every test has a fixed budget that you approve first. A short report shows what sold and what did not.': '온라인 쇼핑몰이 상품을 잘 보여 주고 구매자를 찾도록 도와요. 상품을 촬영하고, 상세 페이지를 쓰고, 작은 광고 테스트를 진행해요. 모든 테스트는 고객사가 먼저 승인한 고정 예산으로 해요. 무엇이 팔렸고 무엇이 안 팔렸는지 짧은 보고서로 드려요.',
  'We help online shops show their products well and find buyers for them.': '온라인 쇼핑몰이 상품을 잘 보여 주고 구매자를 찾도록 도와요.',
  'We organise small business events and follow up with the people who come. We help you pick the guests, book the room and prepare the talk. After the event you get a contact list with notes, collected with the guests’ consent. We can make the first follow-up calls for you.': '소규모 비즈니스 행사를 열고 참석자에게 후속 연락을 해요. 초대 대상 선정, 장소 예약, 발표 준비를 도와드려요. 행사 후에는 참석자 동의를 받아 수집한 연락처와 메모를 드려요. 첫 후속 전화도 대신해 드릴 수 있어요.',
  'We organise small business events and follow up with the people who come.': '소규모 비즈니스 행사를 열고 참석자에게 후속 연락을 해요.',
  'We write website text, help pages and customer stories in clear English. A short call teaches us your product and the words your customers use. You get a first draft within a week and two rounds of changes. We do not promise search rankings, only text people can read.': '웹사이트 문구, 도움말 페이지, 고객 사례를 읽기 쉬운 영어로 써요. 짧은 통화로 상품과 고객이 쓰는 표현을 익혀요. 일주일 안에 초안을 드리고 두 번 수정해요. 검색 순위는 약속하지 않고, 잘 읽히는 글을 약속해요.',
  'We write website text, help pages and customer stories in clear English.': '웹사이트 문구, 도움말 페이지, 고객 사례를 읽기 쉬운 영어로 써요.',
  'We design screens for websites and apps that people can use without a manual. We start on paper so changes stay cheap. Then we build a clickable design and try it with a few real users. Your developers receive the files, sizes and colours they need.': '설명서 없이도 쓸 수 있는 웹사이트와 앱 화면을 디자인해요. 수정 비용이 적게 들도록 종이에서 시작해요. 그다음 눌러 볼 수 있는 디자인을 만들어 실제 사용자 몇 명과 시험해요. 개발자에게 필요한 파일, 크기, 색상을 전달해요.',
  'We design screens for websites and apps that people can use without a manual.': '설명서 없이도 쓸 수 있는 웹사이트와 앱 화면을 디자인해요.',
  'We film events, interviews and short company videos. You see a one-page plan with the shots before the filming day. We edit a main video and a few short cuts for social media. The raw footage is yours if you ask for it.': '행사, 인터뷰, 짧은 회사 소개 영상을 촬영해요. 촬영 전에 장면을 정리한 한 장짜리 계획을 드려요. 본편 영상과 소셜 미디어용 짧은 편집본을 만들어요. 원본 영상도 요청하시면 드려요.',
  'We film events, interviews and short company videos.': '행사, 인터뷰, 짧은 회사 소개 영상을 촬영해요.',
  'We print short runs of cards, menus, labels and packaging. Send your file and we check size and colour before printing. You can order a paper sample first. Delivery time and price are written in the quote, with no extra setup fee for repeat orders.': '명함, 메뉴판, 라벨, 패키지를 소량 인쇄해요. 파일을 보내 주시면 인쇄 전에 크기와 색상을 확인해요. 먼저 종이 샘플을 주문할 수 있어요. 납기와 가격은 견적에 적고, 재주문에는 추가 준비 비용이 없어요.',
  'We print short runs of cards, menus, labels and packaging.': '명함, 메뉴판, 라벨, 패키지를 소량 인쇄해요.',
};

/**
 * Short words (service names, skills, portfolio titles). A real company could use the same words, so these
 * are not translated in the queries that fill its own edit forms.
 */
const SHORT: Record<string, string> = {
  'Proofreading': '교정·교열',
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

  // the 12 extra sample providers
  'Phone app first version': '모바일 앱 첫 버전',
  'App clickable draft': '눌러 보는 앱 시안',
  'App care': '앱 유지보수',
  'Office network setup': '사무실 네트워크 구축',
  'Network check and report': '네트워크 점검 보고서',
  'Network care': '네트워크 관리',
  'One test round': '1회 테스트',
  'Automatic test setup': '자동 테스트 구축',
  'Testing before each release': '출시 전 정기 테스트',
  'Contract review': '계약서 검토',
  'Terms and privacy notice': '이용약관·개인정보 처리방침',
  'Monthly legal help': '월간 법률 지원',
  '10 hours of office support': '사무 지원 10시간',
  'Data entry batch': '데이터 입력',
  'Booking and phone cover': '예약·전화 응대',
  'Stock and order review': '재고·주문 진단',
  'New process and training': '새 절차 수립·교육',
  'Monthly follow-up': '월간 사후 점검',
  'Product photo set': '상품 사진 세트',
  'Product page writing': '상세 페이지 작성',
  'Ad test and report': '광고 테스트·보고서',
  'Small business event': '소규모 비즈니스 행사',
  'Lead list research': '잠재 고객 조사',
  'Follow-up calls': '후속 전화',
  'Five website pages': '웹페이지 5개 문구',
  'Customer story': '고객 사례 글',
  'Screen sketches': '화면 스케치',
  'Clickable design': '눌러 보는 디자인',
  'Usability test': '사용성 테스트',
  'Company interview video': '회사 인터뷰 영상',
  'Event filming': '행사 촬영',
  'Short cuts for social media': '소셜용 짧은 편집본',
  'Menu and card printing': '메뉴·카드 인쇄',
  'Label and box print run': '라벨·박스 인쇄',
  'Paper and colour sample': '종이·색상 샘플',
  'Networks': '네트워크',
  'Firewalls': '방화벽',
  'Test plans': '테스트 계획',
  'Automation': '자동화',
  'Mobile testing': '모바일 테스트',
  'Privacy': '개인정보',
  'Company law': '회사법',
  'Email': '이메일',
  'Scheduling': '일정 관리',
  'Data entry': '데이터 입력',
  'Inventory': '재고 관리',
  'Logistics': '물류',
  'Product photos': '상품 사진',
  'Online shops': '온라인 쇼핑몰',
  'Ads': '광고',
  'Events': '행사',
  'Lead lists': '잠재 고객 목록',
  'Follow-up': '후속 연락',
  'Case studies': '고객 사례',
  'Wireframes': '와이어프레임',
  'Usability tests': '사용성 테스트',
  'Live events': '현장 행사',
  'Printing': '인쇄',
  'Colour matching': '색상 맞춤',
};

/** Price units, only in the `unit` field. */
const UNITS: Record<string, string> = {
  project: '프로젝트', month: '월', filing: '신고 1건', hire: '채용 1명', hour: '시간', issue: '1회 발행', '1000 words': '1000단어', product: '제품 1개', video: '영상 1편',
  '10 products': '상품 10개', document: '문서 1건', visit: '방문 1회', event: '행사 1회', story: '1편', day: '하루', '5 clips': '영상 5개', set: '1세트',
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
