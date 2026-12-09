/**
 * 청첩장의 모든 콘텐츠는 이 파일에서만 관리한다.
 * 실제 정보로 교체할 때는 이 파일과 public/images/ 만 수정하면 된다.
 * (현재 값은 모두 샘플)
 */

import type { ThemeId } from "@/lib/themes";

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
  /**
   * 갤러리 보기 방식
   * - grid: 2열 격자. 사진이 initialCount장보다 많으면 "사진 더 보기" 버튼으로 나머지를 연다
   * - slide: 한 장씩 좌우로 넘기는 슬라이드 + 아래 썸네일 목록 (사진이 많을 때 추천)
   */
  galleryOptions: { layout: "grid" | "slide"; initialCount: number };
  cover: { src: string; alt: string };
  og: { title: string; description: string; image: string; url: string };
  /** 화면에 흩날리는 효과: none(없음) | petals(벚꽃잎) | hearts(하트). 모션 줄이기 설정이면 자동으로 꺼진다 */
  effect: "none" | "petals" | "hearts";
  /**
   * 배경음악. src가 null이면 음악 버튼을 숨긴다.
   * 모바일 브라우저는 소리 있는 자동재생을 막으므로, autoStart면 화면을 처음 터치할 때 재생을 시작한다.
   */
  bgm: { src: string | null; title: string; autoStart: boolean };
  /** 디자인 버전: minimal | editorial | classic | soft (/preview/<버전>에서 미리 볼 수 있음) */
  theme: ThemeId;
};

export const wedding = {
  groom: {
    nameKo: "송영민",
    nameEn: "Youngmin Song",
    father: "송정호", // TODO: 샘플 — 실제 성함으로 교체
    mother: "이영희", // TODO: 샘플
    relation: "장남",
  },
  bride: {
    nameKo: "김수빈",
    nameEn: "Subin Kim",
    father: "김성민", // TODO: 샘플 — 실제 성함으로 교체 (고인이면 fatherDeceased: true)
    mother: "박미경", // TODO: 샘플
    relation: "차녀", // TODO: 샘플
  },
  date: "2027-09-25T13:20:00+09:00",
  venue: {
    name: "수성호텔",
    hall: "블레스홀",
    address: "대구광역시 수성구 용학로 106-7", // TODO: 실제 주소 확인
    lat: 35.8285, // TODO: 좌표 확인 (구글 지도에서 우클릭 → 좌표 복사)
    lng: 128.6218,
  },
  greeting: [
    "서로의 하루를 가장 먼저 궁금해하던 두 사람이\n이제 같은 하루를 함께 시작하려 합니다.",
    "가을이 깊어 가는 9월의 끝자락,\n저희의 첫걸음을 곁에서 축복해 주시면\n그 마음 오래 간직하며 살겠습니다.",
  ],
  // TODO: 교통 안내는 샘플 — 예식장 안내문 기준으로 교체
  transport: {
    subway: ["대구 도시철도 3호선 수성못역 하차 후 택시 또는 도보"],
    bus: ["수성못 인근 정류장 하차 (노선은 추후 안내)"],
    parking: ["호텔 주차장 이용 가능 (무료 시간은 추후 안내)"],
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
  // TODO: 갤러리·표지·OG 사진은 Unsplash 무료 샘플 — 실제 사진으로 교체
  gallery: [
    { src: "/images/gallery/01.jpg", width: 800, height: 1200, alt: "베일 아래에서 입맞추는 신랑과 신부" },
    { src: "/images/gallery/02.jpg", width: 800, height: 800, alt: "골드 웨딩 밴드 두 개" },
    { src: "/images/gallery/03.jpg", width: 800, height: 800, alt: "신부가 든 붉은 장미 부케" },
    { src: "/images/gallery/04.jpg", width: 800, height: 800, alt: "반지를 낀 두 사람의 손" },
    { src: "/images/gallery/05.jpg", width: 800, height: 1200, alt: "언덕 위를 함께 걷는 신랑과 신부" },
    { src: "/images/gallery/06.jpg", width: 800, height: 800, alt: "꽃으로 장식한 웨딩 케이크" },
    { src: "/images/gallery/07.jpg", width: 800, height: 800, alt: "꽃과 잔으로 꾸민 피로연 테이블" },
    { src: "/images/gallery/08.jpg", width: 800, height: 800, alt: "장미 꽃다발 위의 반지 한 쌍" },
  ],
  galleryOptions: { layout: "grid", initialCount: 10 },
  cover: { src: "/images/cover.jpg", alt: "신랑 송영민과 신부 김수빈" },
  og: {
    title: "송영민 ♥ 김수빈 결혼합니다",
    description: "2027년 9월 25일 토요일 오후 1시 20분, 수성호텔 블레스홀",
    image: "/images/og.jpg",
    url: "https://example.vercel.app",
  },
  theme: "minimal",
  effect: "petals",
  // 드뷔시 「달빛(Clair de lune)」, 연주 Laurens Goedhart — 퍼블릭 도메인 (Wikimedia Commons)
  bgm: { src: "/audio/bgm.mp3", title: "Clair de lune", autoStart: true },
} satisfies Wedding;

/**
 * 화면에 표시되는 UI 문구(섹션 제목·버튼·토스트 등).
 * 이것도 콘텐츠이므로 컴포넌트가 아니라 여기서 관리한다.
 */
export const copy = {
  cover: {
    title: "We're getting married",
    /** editorial 표지 상단 문구 */
    kicker: "The Wedding of",
    /** classic 표지 제목 */
    titleKo: "저희 결혼합니다",
    /** classic 표지에서 두 이름 사이 */
    and: "그리고",
  },
  bgm: {
    play: "배경음악 켜기",
    pause: "배경음악 끄기",
  },
  /** /preview 페이지의 버전 전환 막대 */
  preview: {
    label: "디자인 버전",
    themes: {
      minimal: "미니멀",
      editorial: "화보",
      classic: "클래식",
      soft: "소프트",
    },
    gallery: { label: "갤러리 보기 방식", grid: "격자형 갤러리", slide: "슬라이드형 갤러리" },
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
      `${groom} ♥ ${bride}, 부부가 된 지 ${days}일째입니다.`,
    saveIcs: "캘린더에 저장",
    icsFileName: "wedding.ics",
    icsTitle: (groom: string, bride: string) => `${groom} ♥ ${bride} 결혼식`,
  },
  gallery: {
    en: "Gallery",
    ko: "우리의 순간",
    open: (alt: string) => `${alt} 크게 보기`,
    more: (rest: number) => `사진 ${rest}장 더 보기`,
    less: "사진 접기",
    prev: "이전 사진",
    next: "다음 사진",
    /** 슬라이드 위치 (스크린리더) */
    position: (index: number, total: number) => `${total}장 중 ${index}번째 사진`,
    thumbnails: "사진 목록",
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
      "멀리서도 축하의 마음을 전하고 싶은 분들을 위해",
      "계좌번호를 함께 적어 둡니다.",
      "보내 주시는 마음 감사히 간직하겠습니다.",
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
      "귀한 걸음 해 주시는 분들께 불편함이 없도록",
      "정성껏 준비하려 합니다.",
      "참석 여부를 미리 알려 주시면 큰 도움이 됩니다.",
    ],
    side: { label: "구분", groom: "신랑측", bride: "신부측" },
    name: { label: "성함", placeholder: "성함을 입력해 주세요" },
    attending: { label: "참석 여부", yes: "참석", no: "불참" },
    meal: { label: "식사 여부", yes: "식사 예정", no: "식사 안 함", undecided: "미정" },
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
    message: { label: "메시지", placeholder: "두 사람에게 따뜻한 한마디를 남겨 주세요" },
    password: { label: "비밀번호 (삭제할 때 필요, 4자 이상)", placeholder: "비밀번호 4자 이상" },
    submit: "남기기",
    submitting: "등록 중…",
    empty: "아직 남겨진 글이 없어요. 첫 축하를 남겨 주세요.",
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
    rsvpSent: "참석 의사가 전달되었습니다. 감사합니다",
    rsvpFailed: "전송하지 못했습니다. 잠시 후 다시 시도해 주세요",
    guestbookPosted: "방명록이 등록되었습니다",
    guestbookFailed: "등록하지 못했습니다. 잠시 후 다시 시도해 주세요",
    guestbookDeleted: "삭제되었습니다",
    wrongPassword: "비밀번호가 일치하지 않습니다",
    deleteFailed: "삭제하지 못했습니다. 잠시 후 다시 시도해 주세요",
  },
};
