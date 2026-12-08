"use client";

import { copy, wedding } from "@/data/wedding";
import { copyText } from "@/lib/clipboard";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { useToast } from "@/components/ui/Toast";

function shareUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
}

export function Share() {
  const toast = useToast();
  const t = copy.share;

  const handleShare = async () => {
    const url = shareUrl();

    // 지원 브라우저에서는 시스템 공유 시트를 우선 사용
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: wedding.og.title, text: wedding.og.description, url });
        return;
      } catch (err) {
        // 사용자가 공유를 취소한 경우는 조용히 종료
        if (err instanceof DOMException && err.name === "AbortError") return;
        // 그 외 실패는 복사로 폴백
      }
    }

    const ok = await copyText(url);
    toast(ok ? copy.toast.link : copy.toast.copyFailed);
  };

  return (
    <section id="share" data-section="share" className="px-8 pb-28 pt-24">
      <FadeIn className="text-center">
        <SectionTitle en={t.en} ko={t.ko} />
        <button type="button" onClick={handleShare} className="btn-line h-12 w-full max-w-[280px]">
          {t.button}
        </button>
      </FadeIn>
    </section>
  );
}
