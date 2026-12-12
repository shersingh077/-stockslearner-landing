export function isAfterNow(date: Date): boolean {
  return date.getTime() > Date.now();
}
