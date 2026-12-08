/**
 * 청첩장의 모든 콘텐츠는 이 파일에서만 관리한다.
 * 실제 정보로 교체할 때는 이 파일과 public/images/ 만 수정하면 된다.
 * (현재 값은 모두 샘플)
 */

export type Person = {
  nameKo: string;
  nameEn: string;
  father?: string;
  mother?: string;
  /** 고인인 경우 true → 이름 앞에 '故' 표기 */
  fatherDeceased?: boolean;
  motherDeceased?: boolean;
  relation: "아들" | "딸" | "장남" | "차남" | "장녀" | "차녀";
};

/** label 예: '신랑', '신랑 아버지' */
export type BankAccount = {
  holder: string;
  bank: string;
  number: string;
  label: string;
};

export type GalleryImage = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

export type Wedding = {
  groom: Person;
  bride: Person;
  /** ISO 8601, 한국 시간 오프셋 포함 */
  date: string;
  venue: {
    name: string;
    hall: string;
    address: string;
    lat: number;
    lng: number;
    tel?: string;
  };
  /** 문단 배열 */
  greeting: string[];
  transport: { subway: string[]; bus: string[]; parking: string[] };
  accounts: { groom: BankAccount[]; bride: BankAccount[] };
  gallery: GalleryImage[];
  cover: { src: string; alt: string };
  og: { title: string; description: string; image: string; url: string };
};

export const wedding = {
  groom: {
    nameKo: "송영민",
    nameEn: "Youngmin Song", // TODO: 영문 표기 확인
    father: "송정호", // TODO: 샘플 — 실제 성함으로 교체
    mother: "이영희", // TODO: 샘플
    relation: "장남",
  },
  bride: {
    nameKo: "김수빈",
    nameEn: "Subin Kim", // TODO: 영문 표기 확인
    father: "김성민", // TODO: 샘플 — 실제 성함으로 교체 (고인이면 fatherDeceased: true)
    mother: "박미경", // TODO: 샘플
    relation: "차녀", // TODO: 샘플
  },
  date: "2027-05-15T12:30:00+09:00", // TODO: 샘플 일시
  // TODO: 예식장은 샘플
  venue: {
    name: "더채플앳청담",
    hall: "3층 커티지홀",
    address: "서울특별시 강남구 선릉로 757",
    lat: 37.5226,
    lng: 127.0418,
    tel: "02-000-0000",
  },
  greeting: [
    "서로 다른 길을 걸어온 두 사람이\n이제 같은 길을 함께 걸어가려 합니다.",
    "저희의 새로운 시작을\n가까이에서 축복해 주시면\n더없는 기쁨으로 간직하겠습니다.",
  ],
  transport: {
    subway: [
      "7호선 청담역 13번 출구 도보 7분",
      "수인분당선 압구정로데오역 3번 출구 도보 10분",
    ],
    bus: ["간선 301, 342, 472 — 청담사거리 하차", "지선 3011, 4412 — 청담동 하차"],
    parking: [
      "건물 지하 주차장 2시간 무료",
      "주차 공간이 협소하니 대중교통 이용을 권해 드립니다.",
    ],
  },
  // TODO: 계좌는 모두 샘플 — 실제 정보로 교체
  accounts: {
    groom: [
      { label: "신랑", bank: "신한은행", number: "110-123-456789", holder: "송영민" },
      { label: "신랑 아버지", bank: "국민은행", number: "123456-01-234567", holder: "송정호" },
      { label: "신랑 어머니", bank: "우리은행", number: "1002-345-678901", holder: "이영희" },
    ],
    bride: [
      { label: "신부", bank: "카카오뱅크", number: "3333-01-2345678", holder: "김수빈" },
      { label: "신부 어머니", bank: "하나은행", number: "123-456789-01234", holder: "박미경" },
    ],
  },
  gallery: [
    { src: "/images/gallery/01.jpg", width: 800, height: 1200, alt: "웨딩 사진 1" },
    { src: "/images/gallery/02.jpg", width: 800, height: 800, alt: "웨딩 사진 2" },
    { src: "/images/gallery/03.jpg", width: 800, height: 800, alt: "웨딩 사진 3" },
    { src: "/images/gallery/04.jpg", width: 800, height: 800, alt: "웨딩 사진 4" },
    { src: "/images/gallery/05.jpg", width: 800, height: 1200, alt: "웨딩 사진 5" },
    { src: "/images/gallery/06.jpg", width: 800, height: 800, alt: "웨딩 사진 6" },
    { src: "/images/gallery/07.jpg", width: 800, height: 800, alt: "웨딩 사진 7" },
    { src: "/images/gallery/08.jpg", width: 800, height: 800, alt: "웨딩 사진 8" },
  ],
  cover: { src: "/images/cover.jpg", alt: "신랑 송영민과 신부 김수빈" },
  og: {
    title: "송영민 ♥ 김수빈 결혼합니다",
    description: "2027년 5월 15일 토요일 낮 12시 30분, 더채플앳청담",
    image: "/images/og.jpg",
    url: "https://example.vercel.app",
  },
} satisfies Wedding;

/**
 * 화면에 표시되는 UI 문구(섹션 제목·버튼·토스트 등).
 * 이것도 콘텐츠이므로 컴포넌트가 아니라 여기서 관리한다.
 */
export const copy = {
  cover: {
    title: "We're getting married",
  },
  greeting: {
    en: "Invitation",
    ko: "초대합니다",
    deceased: "故",
    /** 스크린리더용 고인 표기 */
    deceasedSr: "고인",
    of: "의",
  },
  calendar: {
    en: "Wedding Day",
    ko: "예식 일시",
    units: { days: "Days", hours: "Hours", minutes: "Min", seconds: "Sec" },
    before: (groom: string, bride: string, days: number) =>
      `${groom} ♥ ${bride}의 결혼식이 ${days}일 남았습니다.`,
    today: (groom: string, bride: string) => `오늘은 ${groom} ♥ ${bride}의 결혼식 날입니다.`,
    after: (groom: string, bride: string, days: number) =>
      `${groom} ♥ ${bride}가 부부가 된 지 ${days}일째입니다.`,
    saveIcs: "캘린더에 저장",
    icsFileName: "wedding.ics",
    icsTitle: (groom: string, bride: string) => `${groom} ♥ ${bride} 결혼식`,
  },
  gallery: {
    en: "Gallery",
    ko: "우리의 순간",
    open: (alt: string) => `${alt} 크게 보기`,
    /** 라이트박스 접근성 라벨 (yet-another-react-lightbox labels) */
    lightbox: {
      Previous: "이전 사진",
      Next: "다음 사진",
      Close: "닫기",
      Lightbox: "사진 크게 보기",
      "Photo gallery": "사진 갤러리",
      Carousel: "사진 넘기기",
      Slide: "사진",
      "{index} of {total}": "{total}장 중 {index}번째",
      "Zoom in": "확대",
      "Zoom out": "축소",
    },
  },
  location: {
    en: "Location",
    ko: "오시는 길",
    copyAddress: "주소 복사",
    call: "전화 걸기",
    maps: { naver: "네이버지도", kakao: "카카오맵", tmap: "티맵" },
    transport: { subway: "지하철", bus: "버스", parking: "주차" },
  },
  account: {
    en: "Account",
    ko: "마음 전하실 곳",
    intro: [
      "참석이 어려우신 분들을 위해 계좌번호를 안내드립니다.",
      "너그러운 마음으로 양해 부탁드립니다.",
    ],
    groom: "신랑측 계좌번호",
    bride: "신부측 계좌번호",
    holder: "예금주",
    copy: "복사",
  },
  /** RSVP·방명록 공통: Supabase 환경변수가 없을 때 */
  preparing: "준비 중입니다.",
  rsvp: {
    en: "RSVP",
    ko: "참석 의사 전달",
    intro: [
      "축하의 마음으로 와 주시는 분들을 위해",
      "더욱 정성껏 준비하고자 합니다.",
      "참석 여부를 미리 알려 주시면 감사하겠습니다.",
    ],
    side: { label: "구분", groom: "신랑측", bride: "신부측" },
    name: { label: "성함", placeholder: "성함을 입력해 주세요" },
    attending: { label: "참석 여부", yes: "참석", no: "불참" },
    meal: { label: "식사 여부", yes: "예정", no: "안 함", undecided: "미정" },
    companions: {
      label: "동행 인원",
      option: (n: number) => (n === 0 ? "없음" : `${n}명`),
    },
    phoneTail: { label: "연락처 뒷자리", optional: "선택", placeholder: "4자리 숫자" },
    required: "필수",
    submit: "참석 의사 전달하기",
    submitting: "전송 중…",
  },
  guestbook: {
    en: "Guestbook",
    ko: "방명록",
    name: { label: "이름", placeholder: "이름" },
    message: { label: "메시지", placeholder: "두 사람에게 축하의 마음을 남겨 주세요" },
    password: { label: "비밀번호 (삭제할 때 필요, 4자 이상)", placeholder: "비밀번호 4자 이상" },
    submit: "남기기",
    submitting: "등록 중…",
    empty: "첫 번째 축하 메시지를 남겨 주세요.",
    loadFailed: "방명록을 불러오지 못했습니다.",
    more: "더 보기",
    delete: "삭제",
    deletePassword: "작성할 때 입력한 비밀번호",
    deleteConfirm: "삭제하기",
    cancel: "취소",
  },
  share: {
    en: "Share",
    ko: "청첩장 전하기",
    button: "링크 공유하기",
  },
  toast: {
    address: "주소가 복사되었습니다",
    account: "계좌번호가 복사되었습니다",
    link: "링크가 복사되었습니다",
    copyFailed: "복사하지 못했습니다. 길게 눌러 직접 복사해 주세요.",
    rsvpSent: "참석 의사가 전달되었습니다",
    rsvpFailed: "전송하지 못했습니다. 잠시 후 다시 시도해 주세요",
    guestbookPosted: "방명록이 등록되었습니다",
    guestbookFailed: "등록하지 못했습니다. 잠시 후 다시 시도해 주세요",
    guestbookDeleted: "삭제되었습니다",
    wrongPassword: "비밀번호가 일치하지 않습니다",
    deleteFailed: "삭제하지 못했습니다. 잠시 후 다시 시도해 주세요",
  },
};
