// Small presentational building blocks styled after the Figma designs.
import Link from 'next/link';
import type { ComponentProps, FormEvent, ReactNode } from 'react';

const button = {
  base: 'inline-flex h-12 items-center justify-center gap-2 rounded-md px-4 text-base font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:cursor-not-allowed disabled:opacity-60',
  primary: 'bg-brand-600 text-white hover:bg-brand-700',
  outline: 'border border-brand-600 bg-white text-brand-600 hover:bg-brand-50',
};

type Variant = { variant?: 'primary' | 'outline' };

export function Button({ variant = 'primary', ...props }: ComponentProps<'button'> & Variant) {
  return <button className={`${button.base} ${button[variant]}`} {...props} />;
}

export function ButtonLink({ variant = 'primary', ...props }: ComponentProps<typeof Link> & Variant) {
  return <Link className={`${button.base} ${button[variant]}`} {...props} />;
}

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 stroke-current" fill="none" strokeWidth="1.6">
    <path d={d} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const PlusIcon = () => <Icon d="M8 1.5v13M1.5 8h13" />;
const ArrowLeftIcon = () => <Icon d="M14 8H2m0 0 5-5M2 8l5 5" />;

export function PageHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl leading-9 font-bold">{title}</h1>
      {action}
    </div>
  );
}

export function Card({ className = '', ...props }: ComponentProps<'div'>) {
  return <div className={`rounded-lg bg-white shadow-[0_1px_6px_rgba(0,0,0,0.1)] ${className}`} {...props} />;
}

// ---------- Form fields ----------

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: ReactNode;
}

/** Label + control + error (or hint) message, with the ARIA wiring between them. */
function Field({ id, label, error, hint, children }: FieldProps & { children: ReactNode }) {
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

const control = (error?: string) =>
  `block h-12 w-[464px] max-w-full rounded-md border bg-white px-4 text-base placeholder:text-[#a3a3a3] focus:outline-2 focus:-outline-offset-1 focus:outline-brand-500 disabled:cursor-not-allowed disabled:bg-[#fafafa] ${error ? 'border-[#e5242a]' : 'border-[#c4c4c4]'}`;

const aria = (id: string, error?: string) =>
  error ? { 'aria-invalid': true, 'aria-describedby': `${id}-error` } : {};

export function TextField({ label, error, hint, ...input }: FieldProps & ComponentProps<'input'>) {
  return (
    <Field id={input.id} label={label} error={error} hint={hint}>
      <input className={`${control(error)} text-ink`} {...aria(input.id, error)} {...input} />
    </Field>
  );
}

type Option = string | { value: string; label: string };

const chevron = {
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12' fill='none' stroke='%23525252' stroke-width='1.3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m3 4.5 3 3 3-3'/%3E%3C/svg%3E\")",
  backgroundSize: '12px',
  backgroundPosition: 'right 12px center',
  backgroundRepeat: 'no-repeat',
};

export function SelectField({
  label,
  error,
  hint,
  placeholder,
  options,
  ...select
}: FieldProps & ComponentProps<'select'> & { placeholder: string; options: readonly Option[] }) {
  return (
    <Field id={select.id} label={label} error={error} hint={hint}>
      <select
        className={`${control(error)} appearance-none pr-10 ${select.value ? 'text-ink' : 'text-[#a3a3a3]'}`}
        style={chevron}
        {...aria(select.id, error)}
        {...select}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((o) => {
          const { value, label } = typeof o === 'string' ? { value: o, label: o } : o;
          return (
            <option key={value} value={value} className="text-ink">
              {label}
            </option>
          );
        })}
      </select>
    </Field>
  );
}

/** Form card with Back / Submit buttons underneath it, right-aligned as in the design. */
export function FormLayout(props: {
  onSubmit: (event: FormEvent) => void;
  submitError: string | null;
  submitting: boolean;
  submitLabel: string;
  backHref: string;
  children: ReactNode;
}) {
  return (
    <form noValidate onSubmit={props.onSubmit}>
      <Card className="space-y-6 p-8">
        {props.submitError && (
          <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {props.submitError}
          </div>
        )}
        {props.children}
      </Card>
      <div className="mt-6 flex justify-end gap-4">
        <ButtonLink href={props.backHref} variant="outline">
          <ArrowLeftIcon />
          Back
        </ButtonLink>
        <Button type="submit" disabled={props.submitting}>
          {props.submitLabel}
        </Button>
      </div>
    </form>
  );
}
