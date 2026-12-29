import { money, pct } from "@/lib/money";

export function Card({
  children,
  className = "",
  topBar,
  subgrid = false,
}: {
  children: React.ReactNode;
  className?: string;
  topBar?: string;
  subgrid?: boolean;
}) {
  if (subgrid) {
    return (
      <section
        className={`detail-card row-span-2 grid min-w-0 grid-rows-subgrid overflow-hidden rounded-2xl border border-line bg-white shadow-sm ${className}`}
        style={
          {
            gridTemplateRows: "subgrid",
            ...(topBar ? { "--card-bar": topBar } : {}),
          } as React.CSSProperties
        }
      >
        {children}
      </section>
    );
  }

  return (
    <section className={`flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm ${className}`}>
      {topBar ? <div className="h-1.5" style={{ background: topBar }} /> : null}
      <div className="flex flex-1 flex-col p-4">{children}</div>
    </section>
  );
}

export function SectionTitle({ children, className = "mb-3" }: { children: React.ReactNode; className?: string }) {
  return <h2 className={`text-lg font-bold text-navy ${className}`}>{children}</h2>;
}

export function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-[var(--kpi)] p-4">
      <p className="text-xs uppercase tracking-wide text-[var(--kpi-label)]">{label}</p>
      <p className="mt-1 text-xl font-bold text-[var(--kpi-value)]">{value}</p>
    </div>
  );
}

export function Bar({ value, max = 1, color = "#1f6f78" }: { value: number; max?: number; color?: string }) {
  const ratio = max <= 0 ? 0 : Math.min(1, Math.max(0, value / max));
  return (
    <div className="h-3 w-full overflow-hidden rounded-full bg-formula">
      <div className="h-full rounded-full" style={{ width: `${ratio * 100}%`, background: color }} />
    </div>
  );
}

export function Field({
  label,
  name,
  defaultValue,
  value,
  type = "text",
  step,
  readOnly,
  form,
  onChange,
}: {
  label: string;
  name: string;
  defaultValue?: string | number | null;
  value?: string | number | null;
  type?: string;
  step?: string;
  readOnly?: boolean;
  form?: string;
  onChange?: (value: string) => void;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-ink">{label}</span>
      <input
        name={name}
        type={type}
        step={step}
        readOnly={readOnly}
        form={form}
        {...(value !== undefined ? { value: value ?? "" } : { defaultValue: defaultValue ?? "" })}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        className="w-full rounded-xl border border-line bg-white px-3 py-2 text-ink"
      />
    </label>
  );
}

export function SelectField({
  label,
  name,
  options,
  defaultValue,
  value,
  required,
  onChange,
}: {
  label: string;
  name: string;
  options: { value: string; label: string }[] | string[];
  defaultValue?: string | null;
  value?: string | null;
  required?: boolean;
  onChange?: (value: string) => void;
}) {
  const normalized = options.map((option) => (typeof option === "string" ? { value: option, label: option } : option));
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-ink">{label}</span>
      <select
        name={name}
        required={required}
        {...(value !== undefined ? { value: value ?? "" } : { defaultValue: defaultValue ?? "" })}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        className="w-full rounded-xl border border-line bg-white px-3 py-2 text-ink"
      >
        <option value="">Choose</option>
        {normalized.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Money({ value }: { value: number }) {
  return <span>{money(value)}</span>;
}

export function Percent({ value }: { value: number | null }) {
  return <span>{pct(value)}</span>;
}
