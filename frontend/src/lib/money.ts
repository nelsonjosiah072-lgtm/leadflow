export const money = (cents: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
export const moneyInput = (cents: number | null) => cents === null ? "" : (cents / 100).toFixed(2);
export function parseMoney(value: string): number {
  const match = /^(\d+)(?:\.(\d{0,2}))?$/.exec(value.trim());
  if (!match) throw new Error("Enter a non-negative USD amount with no more than two decimal places.");
  const cents = Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  if (!Number.isSafeInteger(cents) || cents > 1_000_000_000_000) throw new Error("This amount is too large.");
  return cents;
}