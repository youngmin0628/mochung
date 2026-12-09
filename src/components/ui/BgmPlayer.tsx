"use client";

import { useEffect, useRef, useState } from "react";
import { copy } from "@/data/wedding";

const STOPPED_KEY = "bgm-stopped";

type Props = { src: string; autoStart: boolean };

/**
 * 배경음악 + 오른쪽 위 켜기/끄기 버튼.
 * - 모바일 브라우저는 소리 있는 자동재생을 막는다. autoStart면 페이지를 처음 터치(또는 키 입력)할 때 재생한다.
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
    const tryPlay = () => audio.play().catch(() => {});

    // 첫 터치에 재생 시작 (음악 버튼 자체를 누른 경우는 버튼이 처리)
    const onFirstInput = (e: Event) => {
      if ((e.target as Element | null)?.closest?.("[data-bgm-toggle]")) return;
      remove();
      if (!stoppedByGuest()) tryPlay();
    };
    const events = ["pointerdown", "keydown"] as const;
    const remove = () => events.forEach((t) => window.removeEventListener(t, onFirstInput, true));

    if (autoStart && !stoppedByGuest()) {
      // 데스크톱 등 자동재생이 허용되는 환경이면 바로 재생, 아니면 첫 입력을 기다린다
      audio.play().then(remove, () => {});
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
