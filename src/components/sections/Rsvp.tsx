"use client";

import { useEffect, useState } from "react";
import { copy } from "@/data/wedding";
import { ChoiceGroup } from "@/components/ui/ChoiceGroup";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { useToast } from "@/components/ui/Toast";
import { LIMITS, type Meal, type Side } from "@/lib/validation";

type Status = "loading" | "ready" | "disabled";

const initialForm = {
  side: "" as Side | "",
  name: "",
  attending: "" as "yes" | "no" | "",
  meal: "" as Meal | "",
  companions: 0,
  phoneTail: "",
};

export function Rsvp() {
  const t = copy.rsvp;
  const toast = useToast();
  const [status, setStatus] = useState<Status>("loading");
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/rsvp")
      .then((r) => r.json())
      .then((d: { configured?: boolean }) => alive && setStatus(d.configured ? "ready" : "disabled"))
      .catch(() => alive && setStatus("disabled"));
    return () => {
      alive = false;
    };
  }, []);

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const attending = form.attending === "yes";

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return; // 중복 제출 방지
    setSubmitting(true);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          side: form.side,
          name: form.name,
          attending,
          meal: attending ? form.meal : null,
          companions: attending ? form.companions : 0,
          phone_tail: form.phoneTail || null,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      toast(copy.toast.rsvpSent);
      setForm(initialForm);
    } catch {
      toast(copy.toast.rsvpFailed);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="rsvp" data-section="rsvp" className="px-8 py-24">
      <FadeIn>
        <SectionTitle en={t.en} ko={t.ko} />
        <div className="text-center text-sm text-ink-sub">
          {t.intro.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </FadeIn>

      <FadeIn className="mt-10">
        {status === "loading" && <div className="h-40" aria-hidden />}

        {status === "disabled" && (
          <p data-preparing className="border-y border-line py-10 text-center text-sm text-ink-sub">
            {copy.preparing}
          </p>
        )}

        {status === "ready" && (
          <form onSubmit={handleSubmit} className="space-y-6" data-rsvp-form>
            <ChoiceGroup
              legend={t.side.label}
              name="side"
              required
              requiredLabel={t.required}
              value={form.side}
              onChange={(v) => set("side", v)}
              options={[
                { value: "groom", label: t.side.groom },
                { value: "bride", label: t.side.bride },
              ]}
            />

            <div>
              <label htmlFor="rsvp-name" className="field-label">
                {t.name.label}
                <span className="ml-1 text-accent">({t.required})</span>
              </label>
              <input
                id="rsvp-name"
                className="field"
                required
                maxLength={LIMITS.nameMax}
                autoComplete="name"
                placeholder={t.name.placeholder}
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
              />
            </div>

            <ChoiceGroup
              legend={t.attending.label}
              name="attending"
              required
              requiredLabel={t.required}
              value={form.attending}
              onChange={(v) => set("attending", v)}
              options={[
                { value: "yes", label: t.attending.yes },
                { value: "no", label: t.attending.no },
              ]}
            />

            {attending && (
              <>
                <ChoiceGroup
                  legend={t.meal.label}
                  name="meal"
                  required
                  requiredLabel={t.required}
                  value={form.meal}
                  onChange={(v) => set("meal", v)}
                  options={[
                    { value: "yes", label: t.meal.yes },
                    { value: "no", label: t.meal.no },
                    { value: "undecided", label: t.meal.undecided },
                  ]}
                />
                <div>
                  <label htmlFor="rsvp-companions" className="field-label">
                    {t.companions.label}
                  </label>
                  <select
                    id="rsvp-companions"
                    className="field"
                    value={form.companions}
                    onChange={(e) => set("companions", Number(e.target.value))}
                  >
                    {Array.from({ length: LIMITS.companionsMax + 1 }, (_, n) => (
                      <option key={n} value={n}>
                        {t.companions.option(n)}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            <div>
              <label htmlFor="rsvp-phone" className="field-label">
                {t.phoneTail.label}
                <span className="ml-1">({t.phoneTail.optional})</span>
              </label>
              <input
                id="rsvp-phone"
                className="field tabular-nums"
                inputMode="numeric"
                pattern="\d{4}"
                autoComplete="off"
                placeholder={t.phoneTail.placeholder}
                value={form.phoneTail}
                // 숫자만 남긴 뒤 자른다 (붙여 넣은 '12-34'도 '1234'가 되도록 maxLength 대신 직접 제한)
                onChange={(e) =>
                  set("phoneTail", e.target.value.replace(/\D/g, "").slice(0, LIMITS.phoneTailLength))
                }
              />
            </div>

            <button type="submit" disabled={submitting} className="btn-line h-12 w-full">
              {submitting ? t.submitting : t.submit}
            </button>
          </form>
        )}
      </FadeIn>
    </section>
  );
}
