const FIRST_DAILY = new Date(2026, 11, 19);

export function dayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function dateOfKey(key: string): Date {
  const [year = 1970, month = 1, day = 1] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function dailyNumber(key: string): number {
  return Math.round((dateOfKey(key).getTime() - FIRST_DAILY.getTime()) / 86_400_000) + 1;
}

export function monthYear(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

export function previousDay(date: Date): Date {
  const earlier = new Date(date);
  earlier.setDate(earlier.getDate() - 1);
  return earlier;
}
