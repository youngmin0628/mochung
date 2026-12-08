type Props = {
  en: string;
  ko: string;
};

export function SectionTitle({ en, ko }: Props) {
  return (
    <header className="mb-12 text-center">
      <p className="font-serif text-[13px] uppercase tracking-[0.32em] text-accent">{en}</p>
      <h2 className="mt-3 font-heading text-xl font-medium text-ink">{ko}</h2>
    </header>
  );
}
