import { FlatCompat } from '@eslint/eslintrc';

const compat = new FlatCompat();

const config = [
  ...compat.extends('next/core-web-vitals'),
  {
    rules: {
      'react/no-unescaped-entities': 'off',
    },
  },
];

export default config;
