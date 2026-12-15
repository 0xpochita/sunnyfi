export const SAFETY_BUFFER = 0.2;

const DAYS_PER_YEAR = 365;

export interface VoucherQuoteInput {
  readonly principal: number;
  readonly apy: number;
  readonly termDays: number;
}

export interface VoucherQuote {
  readonly expectedYield: number;
  readonly vouchers: number;
}

const isPositive = (value: number) => Number.isFinite(value) && value > 0;

export const quoteVouchers = ({ principal, apy, termDays }: VoucherQuoteInput): VoucherQuote => {
  if (!isPositive(principal) || !isPositive(apy) || !isPositive(termDays)) {
    return { expectedYield: 0, vouchers: 0 };
  }
  const expectedYield = (principal * apy * termDays) / DAYS_PER_YEAR;
  return { expectedYield, vouchers: expectedYield * (1 - SAFETY_BUFFER) };
};
