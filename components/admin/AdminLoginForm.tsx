'use client';

import { useActionState, useState } from 'react';
import { loginAction, type LoginActionState } from '@/app/actions/admin-auth';
import { VisibilityIcon, VisibilityOffIcon } from '@/components/Icons';

const INITIAL_STATE: LoginActionState = { error: null };

export function AdminLoginForm() {
  const [state, formAction, pending] = useActionState(
    loginAction,
    INITIAL_STATE
  );
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="flex flex-col gap-md">
      <div className="flex flex-col gap-sm">
        <div className="flex flex-col gap-xs">
          <label
            htmlFor="admin-email"
            className="font-label text-label-sm text-on-surface"
          >
            Email
          </label>
          <input
            id="admin-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className="w-full h-xl min-h-[44px] px-sm bg-surface-card text-on-surface border border-outline rounded font-body text-body-md focus:border-on-surface focus:ring-0"
          />
        </div>

        <div className="flex flex-col gap-xs">
          <label
            htmlFor="admin-password"
            className="font-label text-label-sm text-on-surface"
          >
            Password
          </label>
          <div className="relative flex items-center">
            <input
              id="admin-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              className="w-full h-xl min-h-[44px] pl-sm pr-xl bg-surface-card text-on-surface border border-outline rounded font-body text-body-md focus:border-on-surface focus:ring-0"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              className="absolute right-0 inline-flex items-center justify-center w-xl h-xl min-w-[44px] min-h-[44px] text-on-surface-muted hover:text-on-surface transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-surface"
            >
              {showPassword ? (
                <VisibilityOffIcon className="w-5 h-5" />
              ) : (
                <VisibilityIcon className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {state.error ? (
        <p role="alert" className="font-body text-body-sm text-danger">
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center justify-center w-full h-xl min-h-[44px] px-md bg-primary hover:bg-primary-hover disabled:opacity-60 text-on-primary rounded font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-surface"
      >
        <span>{pending ? 'Logging in...' : 'Login'}</span>
      </button>
    </form>
  );
}
