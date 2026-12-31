import type { Formats } from 'next-intl';

export const formats = {
  number: {
    // Shops sell in USD. Only the notation follows the language.
    price: { style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol' },
  },
} satisfies Formats;
