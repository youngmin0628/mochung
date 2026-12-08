import { copy, wedding, type BankAccount } from "@/data/wedding";
import { Accordion } from "@/components/ui/Accordion";
import { CopyButton } from "@/components/ui/CopyButton";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionTitle } from "@/components/ui/SectionTitle";

function AccountItem({ account }: { account: BankAccount }) {
  const t = copy.account;
  return (
    <li className="flex items-center justify-between gap-3 py-4" data-account>
      <div className="min-w-0">
        <p className="text-xs text-ink-sub">{account.label}</p>
        <p className="mt-1 text-[15px] text-ink">
          <span className="mr-1.5">{account.bank}</span>
          <span className="whitespace-nowrap tabular-nums">{account.number}</span>
        </p>
        <p className="mt-0.5 text-xs text-ink-sub">
          {t.holder} {account.holder}
        </p>
      </div>
      <CopyButton
        text={`${account.bank} ${account.number}`}
        toastMessage={copy.toast.account}
        ariaLabel={`${account.label} ${account.bank} ${account.number} ${t.copy}`}
        className="btn-line h-9 shrink-0 px-3"
      >
        {t.copy}
      </CopyButton>
    </li>
  );
}

export function Account() {
  const { accounts } = wedding;
  const t = copy.account;
  const groups = [
    { key: "groom", title: t.groom, items: accounts.groom },
    { key: "bride", title: t.bride, items: accounts.bride },
  ];

  return (
    <section id="account" data-section="account" className="px-8 py-24">
      <FadeIn>
        <SectionTitle en={t.en} ko={t.ko} />
        <div className="text-center text-sm text-ink-sub">
          {t.intro.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </FadeIn>

      <FadeIn className="mt-10 border-t border-line">
        {groups.map((g) => (
          <Accordion key={g.key} title={g.title}>
            <ul className="divide-y divide-line border-t border-line">
              {g.items.map((a) => (
                <AccountItem key={`${a.bank}-${a.number}`} account={a} />
              ))}
            </ul>
          </Accordion>
        ))}
      </FadeIn>
    </section>
  );
}
