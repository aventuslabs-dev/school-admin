'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { href: '/classes', label: 'Classes' },
  { href: '/teachers', label: 'Teachers' },
];

function GraduationCapIcon() {
  return (
    <svg viewBox="0 0 32 24" aria-hidden="true" className="h-6 w-8 fill-current">
      <path d="M16 1 1 8.2l15 7.2 12-5.76V17h2.6V8.2L16 1Z" />
      <path d="M6.5 12.6v5.1C6.5 20.6 10.75 23 16 23s9.5-2.4 9.5-5.3v-5.1L16 17.2l-9.5-4.6Z" />
    </svg>
  );
}

export function Header() {
  const pathname = usePathname();

  return (
    <header className="border-b border-[#dcdfe6] bg-white">
      <div className="flex h-[88px] items-stretch px-4 sm:px-12">
        <Link href="/" className="flex items-center gap-2 text-base font-bold text-brand-600">
          <GraduationCapIcon />
          School Portal
        </Link>
        <nav aria-label="Main" className="ml-6 flex items-stretch sm:ml-[76px]">
          {NAV_ITEMS.map(({ href, label }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`-mb-px flex items-center border-b-[3px] px-4 pt-[3px] text-sm font-medium text-brand-600 ${
                  active ? 'border-brand-600' : 'border-transparent hover:border-brand-600/30'
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
