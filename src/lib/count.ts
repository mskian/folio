const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const exact = new Intl.NumberFormat("en");
function safe(value: number) {
  return Number.isSafeInteger(value) && value > 0 ? value : 0;
}
export function shortCount(n: number) {
  return compact.format(safe(n));
}
export function exactCount(n: number) {
  return exact.format(safe(n));
}
