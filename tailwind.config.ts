import type { Config } from 'tailwindcss';
import forms from '@tailwindcss/forms';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        surface: '#FAFAF7',
        'on-surface': '#111111',
        'surface-card': '#FFFFFF',
        'on-surface-card': '#111111',
        'surface-placeholder': '#EFEFEA',
        'on-surface-muted': '#6B6B6B',
        outline: '#E8E8E3',
        primary: '#FF7A1A',
        'primary-hover': '#E8650A',
        'on-primary': '#111111',
        'pill-surface': '#FFF1E6',
        'on-pill-surface': '#B54708',
        disabled: '#D9D9D4',
        'on-disabled': '#111111',
        danger: '#D92D20',
        'on-danger': '#FFFFFF',
      },
      borderRadius: {
        sm: '8px',
        DEFAULT: '10px',
        md: '10px',
        lg: '12px',
        full: '9999px',
      },
      spacing: {
        xs: '8px',
        sm: '16px',
        md: '24px',
        lg: '32px',
        xl: '48px',
        detail: '56px',
        '2xl': '64px',
        topbar: '72px',
        'hero-top': '96px',
      },
      fontFamily: {
        headline: ['var(--font-inter)', '"Inter"', 'sans-serif'],
        wordmark: ['var(--font-inter)', '"Inter"', 'sans-serif'],
        title: ['var(--font-inter)', '"Inter"', 'sans-serif'],
        body: ['var(--font-inter)', '"Inter"', 'sans-serif'],
        label: ['var(--font-inter)', '"Inter"', 'sans-serif'],
      },
      fontSize: {
        'headline-lg': ['40px', { lineHeight: '48px', letterSpacing: '-0.5px', fontWeight: '600' }],
        'headline-lg-mobile': ['28px', { lineHeight: '34px', letterSpacing: '-0.25px', fontWeight: '600' }],
        'headline-md': ['24px', { lineHeight: '32px', letterSpacing: '-0.25px', fontWeight: '600' }],
        wordmark: ['22px', { lineHeight: '28px', letterSpacing: '-0.25px', fontWeight: '600' }],
        'detail-title': ['32px', { lineHeight: '40px', letterSpacing: '-0.25px', fontWeight: '600' }],
        'body-md': ['16px', { lineHeight: '24px', fontWeight: '400' }],
        'body-medium': ['16px', { lineHeight: '24px', fontWeight: '500' }],
        'label-lg': ['16px', { lineHeight: '24px', fontWeight: '600' }],
        'label-sm': ['13px', { lineHeight: '18px', fontWeight: '500' }],
        'body-sm': ['13px', { lineHeight: '18px', fontWeight: '400' }],
      },
      transitionDuration: {
        'state-change': '120ms',
      },
      transitionDelay: {
        'state-change': '0ms',
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
      },
    },
  },
  plugins: [forms],
};

export default config;
