import Link from 'next/link';
import type { Country } from '@/lib/countries';
import { CountryDropdown } from './CountryDropdown';

interface PublicTopBarProps {
  country: Country;
}

export function PublicTopBar({ country }: PublicTopBarProps) {
  return (
    <header className="w-full h-topbar bg-surface-card border-b border-outline">
      <div className="max-w-[1120px] mx-auto px-sm md:px-md h-full flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center min-h-[44px] font-wordmark text-wordmark text-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-surface"
        >
          AffHub
        </Link>
        <CountryDropdown country={country} variant="topbar" />
      </div>
    </header>
  );
}
