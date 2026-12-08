type Place = { name: string; lat: number; lng: number };

export type MapLinks = {
  naver: string;
  kakao: string;
  tmap: string;
};

export function getMapLinks({ name, lat, lng }: Place): MapLinks {
  const encoded = encodeURIComponent(name);

  return {
    // 네이버지도 웹: 장소명 검색 결과로 연다(앱이 설치돼 있으면 앱으로 넘어갈 수 있음).
    naver: `https://map.naver.com/p/search/${encoded}`,

    // 카카오맵 웹 링크: /link/map/이름,위도,경도 — 이름 안의 쉼표는 구분자와 충돌하므로 제거
    kakao: `https://map.kakao.com/link/map/${encodeURIComponent(name.replace(/,/g, " "))},${lat},${lng}`,

    // 티맵은 앱 URL 스킴이다. 앱이 설치되지 않은 기기(및 데스크톱)에서는
    // 아무 동작도 하지 않는다. (goalx=경도, goaly=위도)
    tmap: `tmap://route?goalname=${encoded}&goalx=${lng}&goaly=${lat}`,
  };
}
