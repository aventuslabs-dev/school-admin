import Link from 'next/link';
import type { ComponentProps, FormEvent, ReactNode } from 'react';

const buttonBase =
  'inline-flex h-12 items-center justify-center gap-2 rounded-md px-4 text-base font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:cursor-not-allowed disabled:opacity-60';

const buttonVariants = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700',
  outline: 'border border-brand-600 bg-white text-brand-600 hover:bg-brand-50',
};

type Variant = keyof typeof buttonVariants;

export function Button({
  variant = 'primary',
  className = '',
  ...props
}: ComponentProps<'button'> & { variant?: Variant }) {
  return <button className={`${buttonBase} ${buttonVariants[variant]} ${className}`} {...props} />;
}

export function ButtonLink({
  variant = 'primary',
  className = '',
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={`${buttonBase} ${buttonVariants[variant]} ${className}`} {...props} />;
}

export function PlusIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 stroke-current" fill="none" strokeWidth="1.75">
      <path d="M8 1.5v13M1.5 8h13" strokeLinecap="round" />
    </svg>
  );
}

export function ArrowLeftIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 stroke-current" fill="none" strokeWidth="1.5">
      <path d="M14 8H2m0 0 5-5M2 8l5 5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PageHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl leading-9 font-bold">{title}</h1>
      {action}
    </div>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-lg bg-white shadow-[0_1px_6px_rgba(0,0,0,0.1)] ${className}`}>{children}</div>
  );
}

export function Alert({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {children}
    </div>
  );
}

const inputBase =
  'block h-12 w-[464px] max-w-full rounded-md border bg-white px-4 text-base placeholder:text-[#a3a3a3] focus:outline-2 focus:-outline-offset-1 focus:outline-brand-500 disabled:cursor-not-allowed disabled:bg-[#fafafa]';

export function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-sm text-[#e5242a]">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1 text-sm text-[#737373]">{hint}</p>
      )}
    </div>
  );
}

const borderFor = (invalid?: boolean) => (invalid ? 'border-[#e5242a]' : 'border-[#c4c4c4]');

export function TextInput({ invalid, ...props }: ComponentProps<'input'> & { invalid?: boolean }) {
  return (
    <input
      aria-invalid={invalid || undefined}
      aria-describedby={invalid ? `${props.id}-error` : undefined}
      className={`${inputBase} ${borderFor(invalid)} text-ink`}
      {...props}
    />
  );
}

const chevronStyle = {
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12' fill='none' stroke='%23525252' stroke-width='1.3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m3 4.5 3 3 3-3'/%3E%3C/svg%3E\")",
  backgroundSize: '12px',
  backgroundPosition: 'right 12px center',
  backgroundRepeat: 'no-repeat',
};

export function Select({
  invalid,
  placeholder,
  options,
  ...props
}: ComponentProps<'select'> & {
  invalid?: boolean;
  placeholder: string;
  options: readonly { value: string; label: string }[];
}) {
  return (
    <select
      aria-invalid={invalid || undefined}
      aria-describedby={invalid ? `${props.id}-error` : undefined}
      className={`${inputBase} ${borderFor(invalid)} appearance-none pr-10 ${props.value ? 'text-ink' : 'text-[#a3a3a3]'}`}
      style={chevronStyle}
      {...props}
    >
      <option value="" disabled>
        {placeholder}
      </option>
      {options.map((o) => (
        <option key={o.value} value={o.value} className="text-ink">
          {o.label}
        </option>
      ))}
    </select>
  );
}

/** Form card with the action buttons underneath it, right-aligned, as in the design. */
export function FormLayout({
  onSubmit,
  error,
  backHref,
  submitLabel,
  submitting,
  children,
}: {
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  error: string | null;
  backHref: string;
  submitLabel: string;
  submitting: boolean;
  children: ReactNode;
}) {
  return (
    <form noValidate onSubmit={onSubmit}>
      <Card className="space-y-6 p-8">
        {error && <Alert>{error}</Alert>}
        {children}
      </Card>
      <div className="mt-6 flex justify-end gap-4">
        <ButtonLink href={backHref} variant="outline">
          <ArrowLeftIcon />
          Back
        </ButtonLink>
        <Button type="submit" disabled={submitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
