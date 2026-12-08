"use client";

import Lightbox from "yet-another-react-lightbox";
import Counter from "yet-another-react-lightbox/plugins/counter";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/counter.css";
import { copy, wedding } from "@/data/wedding";

type Props = {
  index: number;
  open: boolean;
  onClose: () => void;
};

const slides = wedding.gallery.map(({ src, width, height, alt }) => ({ src, width, height, alt }));

/**
 * 라이트박스 본체. 첫 탭 전에는 불러오지 않도록 Gallery에서 next/dynamic으로 지연 로드한다.
 * - 좌우 스와이프: 기본 제공
 * - 핀치/더블탭 확대: Zoom 플러그인
 * - 현재/전체 카운터: Counter 플러그인 (같은 패키지에 포함, 추가 설치 없음)
 * - body 스크롤 잠금: 기본 NoScroll 모듈 (닫히면 원래대로 복구)
 */
export default function GalleryLightbox({ index, open, onClose }: Props) {
  return (
    <Lightbox
      open={open}
      close={onClose}
      index={index}
      slides={slides}
      plugins={[Zoom, Counter]}
      labels={copy.gallery.lightbox}
      zoom={{ maxZoomPixelRatio: 2, doubleClickMaxStops: 2 }}
      carousel={{ finite: false, preload: 1 }}
      controller={{ closeOnBackdropClick: true }}
      // 확대/축소 버튼은 숨기고 핀치·더블탭으로만 확대
      render={{ buttonZoom: () => null }}
      styles={{ container: { backgroundColor: "#1C1C1C" } }}
    />
  );
}
