"use client";

import { copy } from "@/data/wedding";
import { copyText } from "@/lib/clipboard";
import { useToast } from "./Toast";

type Props = {
  /** 클립보드에 넣을 문자열 */
  text: string;
  /** 성공 시 토스트 문구 */
  toastMessage: string;
  children: React.ReactNode;
  className?: string;
  ariaLabel?: string;
};

export function CopyButton({ text, toastMessage, children, className, ariaLabel }: Props) {
  const toast = useToast();

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      className={className}
      onClick={async () => {
        const ok = await copyText(text);
        toast(ok ? toastMessage : copy.toast.copyFailed);
      }}
    >
      {children}
    </button>
  );
}
