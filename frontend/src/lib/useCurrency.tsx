'use client';
import { useState, useEffect, createContext, useContext, ReactNode } from 'react';

const CURRENCY_SYMBOLS: Record<string, string> = {
  INR: '₹', USD: '$', EUR: '€', GBP: '£', AED: 'د.إ', SGD: 'S$', AUD: 'A$', CAD: 'C$', JPY: '¥', CNY: '¥',
};

interface CurrencyContextType {
  currency: string;
  symbol: string;
  fmt: (amount: number | string) => string;
}

const CurrencyContext = createContext<CurrencyContextType>({
  currency: 'INR', symbol: '₹', fmt: (a) => `₹${a}`,
});

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState('INR');

  useEffect(() => {
    const API = process.env.NEXT_PUBLIC_API_URL || 'https://way2vidyalaya.in/api';
    fetch(`${API}/settings/public`)
      .then(r => r.json())
      .then(d => { if (d.success && d.data?.currency) setCurrency(d.data.currency); })
      .catch(() => {});
  }, []);

  const symbol = CURRENCY_SYMBOLS[currency] || currency;
  const fmt = (amount: number | string) => `${symbol}${amount}`;

  return (
    <CurrencyContext.Provider value={{ currency, symbol, fmt }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}

// Standalone helper (for non-context usage)
export function getCurrencySymbol(code: string): string {
  return CURRENCY_SYMBOLS[code] || code;
}
