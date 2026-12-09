import { Account } from "@/components/sections/Account";
import { Calendar } from "@/components/sections/Calendar";
import { Cover } from "@/components/sections/Cover";
import { Gallery, type GalleryLayout } from "@/components/sections/Gallery";
import { Guestbook } from "@/components/sections/Guestbook";
import { Greeting } from "@/components/sections/Greeting";
import { Location } from "@/components/sections/Location";
import { Rsvp } from "@/components/sections/Rsvp";
import { Share } from "@/components/sections/Share";
import { BgmPlayer } from "@/components/ui/BgmPlayer";
import { FallingEffect } from "@/components/ui/FallingEffect";
import { ToastProvider } from "@/components/ui/Toast";
import { wedding, type Wedding } from "@/data/wedding";
import type { ThemeId } from "@/lib/themes";

/** 섹션 사이 1px 헤어라인 */
function Divider() {
  return <hr className="mx-8 border-line" />;
}

type Props = {
  theme: ThemeId;
  /** 미리보기에서만 넘긴다. 없으면 wedding.ts의 galleryOptions.layout */
  galleryLayout?: GalleryLayout;
  /** 미리보기에서만 넘긴다. 없으면 wedding.ts의 effect */
  effect?: Wedding["effect"];
  /** 프레임 아래쪽에 덧붙일 요소 (미리보기 페이지의 버전 전환 막대) */
  footer?: React.ReactNode;
};

/**
 * 청첩장 한 장. data-theme가 색·글꼴 토큰을 바꾸고, 표지는 테마별 레이아웃을 쓴다.
 * 768px 이상: 바깥 배경 bg-sub + 최대 430px 모바일 프레임 중앙 정렬
 */
export function Invitation({ theme, galleryLayout, effect = wedding.effect, footer }: Props) {
  const bgm: Wedding["bgm"] = wedding.bgm;

  return (
    <div
      data-theme={theme}
      className="min-h-dvh bg-bg text-ink md:bg-bg-sub"
      // 미리보기 막대 높이: 화면 아래에 붙는 표지 글씨가 막대에 가리지 않게 한다
      style={footer ? ({ "--preview-bar": "5.25rem" } as React.CSSProperties) : undefined}
    >
      <div data-frame className="mx-auto min-h-dvh w-full bg-bg md:max-w-[430px]">
        <ToastProvider>
          <main>
            <Cover theme={theme} />
            <Divider />
            <Greeting />
            <Divider />
            <Calendar />
            <Divider />
            <Gallery layout={galleryLayout} />
            <Divider />
            <Location />
            <Divider />
            <Account />
            <Divider />
            <Rsvp />
            <Divider />
            <Guestbook />
            <Divider />
            <Share />
          </main>
          {effect !== "none" && <FallingEffect kind={effect} />}
          {bgm.src && <BgmPlayer src={bgm.src} autoStart={bgm.autoStart} />}
          {footer}
        </ToastProvider>
      </div>
    </div>
  );
}
