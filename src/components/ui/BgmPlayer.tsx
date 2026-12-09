"use client";

import { useEffect, useRef, useState } from "react";
import { copy } from "@/data/wedding";

const STOPPED_KEY = "bgm-stopped";

type Props = { src: string; autoStart: boolean };

/**
 * 배경음악 + 오른쪽 위 켜기/끄기 버튼.
 * - 모바일 브라우저는 소리 있는 자동재생을 막는다. autoStart면 페이지를 처음 터치(또는 키 입력)할 때 재생한다.
 *   (스크롤만 해서는 재생되지 않는다 — 브라우저가 스크롤을 재생 허용 동작으로 인정하지 않음)
 * - 손님이 직접 끄면 같은 탭에서는 다시 자동으로 켜지 않는다(sessionStorage).
 */
export function BgmPlayer({ src, autoStart }: Props) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.6;

    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);

    const stoppedByGuest = () => sessionStorage.getItem(STOPPED_KEY) === "1";

    // 첫 터치에 재생 시작 (음악 버튼 자체를 누른 경우는 버튼이 처리).
    // 터치는 손을 뗄 때(pointerup/touchend)만 브라우저가 재생을 허용하므로 그 이벤트도 듣는다.
    // 재생이 막히면(예: 스크롤하느라 뗀 경우) 리스너를 남겨 두고 다음 터치에 다시 시도한다.
    let trying = false;
    const onFirstInput = (e: Event) => {
      if ((e.target as Element | null)?.closest?.("[data-bgm-toggle]")) return;
      if (stoppedByGuest()) return remove();
      if (trying || !audio.paused) return;
      trying = true;
      audio
        .play()
        .then(remove, () => {})
        .finally(() => {
          trying = false;
        });
    };
    const events = ["pointerdown", "pointerup", "touchend", "click", "keydown"] as const;
    const remove = () => events.forEach((t) => window.removeEventListener(t, onFirstInput, true));

    // 페이지를 열자마자 재생하지 않는다: 휴대폰은 어차피 막고, 데스크톱에서 갑자기 소리가 나는 것도 피한다
    if (autoStart && !stoppedByGuest()) {
      events.forEach((t) => window.addEventListener(t, onFirstInput, true));
    }

    return () => {
      remove();
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
    };
  }, [autoStart]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      sessionStorage.removeItem(STOPPED_KEY);
      audio.play().catch(() => {});
    } else {
      sessionStorage.setItem(STOPPED_KEY, "1");
      audio.pause();
    }
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-40 mx-auto md:max-w-[430px]">
      <audio ref={audioRef} src={src} loop preload="none" />
      <button
        type="button"
        data-bgm-toggle
        onClick={toggle}
        aria-pressed={playing}
        aria-label={playing ? copy.bgm.pause : copy.bgm.play}
        className="pointer-events-auto absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-bg/80 text-ink backdrop-blur"
      >
        <svg aria-hidden width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 7h2.5L9 4v10l-3.5-3H3z" />
          {playing ? (
            <>
              <path d="M11.5 6.5a3.5 3.5 0 0 1 0 5" />
              <path d="M13.5 4.5a6.4 6.4 0 0 1 0 9" />
            </>
          ) : (
            <path d="M12 7l4 4M16 7l-4 4" />
          )}
        </svg>
      </button>
    </div>
  );
}
