import { ChevronDown } from 'lucide-react';

function Tally({ count, tone, label }) {
  const value = Number(count) || 0;
  if (value <= 0) return null;
  const color = tone === 'expired' ? 'var(--cl-status-expired)' : 'var(--cl-status-soon)';
  return (
    <span className="tabular-nums" style={{ color }} title={label}>
      {value}
    </span>
  );
}

function SectionButton({
  label,
  detail,
  open,
  onToggle,
  expired,
  expiringSoon,
  required,
  expiredLabel,
  expiringLabel,
  requiredLabel,
}) {
  const outstanding = Number(required) > 0;
  return (
    <button
      type="button"
      aria-expanded={open}
      className={`flex w-full items-center gap-2 border-l-2 px-3 py-2.5 text-left text-sm ${
        open
          ? 'border-l-cl-accent font-medium text-cl-fg'
          : 'border-l-transparent text-cl-muted hover:text-cl-fg'
      }`}
      onClick={onToggle}
    >
      <ChevronDown className={`h-4 w-4 shrink-0 ${open ? '' : '-rotate-90'}`} />
      <span>{label}</span>
      {detail ? <span className="text-xs font-normal text-cl-muted">{detail}</span> : null}
      <span className="ml-auto flex items-center gap-2">
        {outstanding ? (
          <span className="text-xs tabular-nums" style={{ color: 'var(--cl-accent)' }} title={requiredLabel}>
            {required} {requiredLabel}
          </span>
        ) : null}
        <Tally count={expired} tone="expired" label={expiredLabel} />
        <Tally count={expiringSoon} tone="soon" label={expiringLabel} />
      </span>
    </button>
  );
}

function Section({
  open,
  onToggle,
  label,
  detail,
  expired,
  expiringSoon,
  required,
  expiredLabel,
  expiringLabel,
  requiredLabel,
  children,
}) {
  const outstanding = Number(required) > 0;
  return (
    <section className={outstanding ? 'border border-cl-accent' : 'border-b border-cl-border last:border-b-0'}>
      <SectionButton
        label={label}
        detail={detail}
        open={open}
        onToggle={onToggle}
        expired={expired}
        expiringSoon={expiringSoon}
        required={required}
        expiredLabel={expiredLabel}
        expiringLabel={expiringLabel}
        requiredLabel={requiredLabel}
      />
      {open ? <div className="space-y-4 border-t border-cl-border px-3 py-3">{children}</div> : null}
    </section>
  );
}

export default function StaffRecordTabs({
  people,
  openId,
  onToggle,
  ownLabel,
  hint,
  ownTally,
  expiredLabel,
  expiringLabel,
  requiredLabel,
  renderRecords,
}) {
  return (
    <div className="border border-cl-border">
      {hint ? <p className="border-b border-cl-border px-3 py-2 text-xs text-cl-muted">{hint}</p> : null}
      <Section
        label={ownLabel}
        open={openId === ''}
        onToggle={() => onToggle('')}
        expired={ownTally?.expired}
        expiringSoon={ownTally?.expiringSoon}
        required={ownTally?.required}
        expiredLabel={expiredLabel}
        expiringLabel={expiringLabel}
        requiredLabel={requiredLabel}
      >
        {openId === '' ? renderRecords('') : null}
      </Section>
      {people.map((person) => (
        <Section
          key={person.uid}
          label={person.fullName}
          detail={person.jobRole}
          open={openId === person.uid}
          onToggle={() => onToggle(person.uid)}
          expired={person.expired}
          expiringSoon={person.expiringSoon}
          required={person.required}
          expiredLabel={expiredLabel}
          expiringLabel={expiringLabel}
          requiredLabel={requiredLabel}
        >
          {openId === person.uid ? renderRecords(person.uid) : null}
        </Section>
      ))}
    </div>
  );
}
