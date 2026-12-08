"use client";

import { useId } from "react";

type Option<T extends string> = { value: T; label: string };

type Props<T extends string> = {
  legend: string;
  name: string;
  options: Option<T>[];
  value: T | "";
  onChange: (value: T) => void;
  required?: boolean;
  /** 필수 표시용 문구(스크린리더 포함) */
  requiredLabel?: string;
};

/** 헤어라인 세그먼트형 라디오 그룹 (네이티브 radio라 키보드·required 검증이 그대로 동작) */
export function ChoiceGroup<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
  required,
  requiredLabel,
}: Props<T>) {
  const id = useId();
  return (
    <fieldset>
      <legend className="field-label">
        {legend}
        {required && requiredLabel && <span className="ml-1 text-accent">({requiredLabel})</span>}
      </legend>
      <div
        className="grid border border-line"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {options.map((o, i) => (
          <label
            key={o.value}
            htmlFor={`${id}-${o.value}`}
            className={`flex h-11 cursor-pointer items-center justify-center text-sm text-ink transition-colors duration-200 motion-reduce:transition-none has-[:checked]:bg-ink has-[:checked]:text-bg has-[:focus-visible]:outline has-[:focus-visible]:outline-1 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${
              i > 0 ? "border-l border-line" : ""
            }`}
          >
            <input
              id={`${id}-${o.value}`}
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              required={required}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
