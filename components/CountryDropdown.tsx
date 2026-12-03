'use client';

import { useEffect, useId, useOptimistic, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { COUNTRY_INFO, COUNTRY_LIST, type Country } from '@/lib/countries';
import { setCountry } from '@/app/actions/country';

interface CountryDropdownProps {
  country: Country;
  variant?: 'topbar' | 'detail';
}

export function CountryDropdown({
  country,
  variant = 'topbar',
}: CountryDropdownProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [selected, setOptimisticSelected] = useOptimistic(country);
  const [, startTransition] = useTransition();
  const containerRef = useRef<HTMLDivElement>(null);
  const labelId = useId();
  const listboxId = useId();

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  function handleSelect(code: Country) {
    setOpen(false);
    startTransition(async () => {
      setOptimisticSelected(code);
      await setCountry(code);
      router.refresh();
    });
  }

  const currentInfo = COUNTRY_INFO[selected];

  if (variant === 'detail') {
    return (
      <div ref={containerRef} className="relative flex flex-col gap-xs">
        <span
          id={labelId}
          className="font-label text-label-sm text-on-surface-muted"
        >
          Your country
        </span>
        <button
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-labelledby={labelId}
          aria-controls={listboxId}
          onClick={() => setOpen((prev) => !prev)}
          className="w-full h-xl min-h-[44px] px-sm flex items-center justify-between bg-surface-card hover:bg-surface-placeholder text-on-surface-card border border-outline rounded font-body text-body-medium transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-surface"
        >
          <span>{currentInfo.fullLabel} ▾</span>
        </button>
        {open ? (
          <ul
            id={listboxId}
            role="listbox"
            aria-labelledby={labelId}
            className="absolute left-0 right-0 top-full mt-xs max-h-80 overflow-y-auto bg-surface-card border border-outline rounded-lg py-xs z-30 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
          >
            {COUNTRY_LIST.map((item) => (
              <li
                key={item.code}
                role="option"
                aria-selected={item.code === selected}
                onClick={() => handleSelect(item.code)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelect(item.code);
                  }
                }}
                tabIndex={0}
                className={`min-h-[44px] px-sm flex items-center font-body text-body-md text-on-surface hover:bg-surface-placeholder cursor-pointer ${
                  item.code === selected ? 'bg-surface-placeholder/60' : ''
                }`}
              >
                {item.optionLabel}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label="Country"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-sm bg-surface-card hover:bg-surface-placeholder text-on-surface-card border border-outline rounded font-body text-body-medium transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-surface"
      >
        <span>{currentInfo.shortLabel} ▾</span>
      </button>
      {open ? (
        <ul
          id={listboxId}
          role="listbox"
          aria-label="Country"
          className="absolute right-0 mt-xs w-60 max-h-80 overflow-y-auto bg-surface-card border border-outline rounded-lg py-xs z-30 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
        >
          {COUNTRY_LIST.map((item) => (
            <li
              key={item.code}
              role="option"
              aria-selected={item.code === selected}
              onClick={() => handleSelect(item.code)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleSelect(item.code);
                }
              }}
              tabIndex={0}
              className={`min-h-[44px] px-sm flex items-center font-body text-body-md text-on-surface hover:bg-surface-placeholder cursor-pointer ${
                item.code === selected ? 'bg-surface-placeholder/60' : ''
              }`}
            >
              {item.optionLabel}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
