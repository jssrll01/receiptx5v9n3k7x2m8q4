import { CURRENCIES } from '../constants/options';

export const getCurrency = (code) =>
  CURRENCIES.find((c) => c.code === code) || CURRENCIES[0];

export const formatCurrency = (amount, code = 'USD') => {
  const currency = getCurrency(code);
  const value = Number(amount) || 0;
  return `${currency.symbol}${value.toFixed(2)}`;
};
