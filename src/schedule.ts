// Decides whether the bot may send messages right now (Kyiv time).
// Allowed: from 08:00 to 24:00 inclusive, i.e. hours 8..23 and 0 (midnight).

const TIME_ZONE = "Europe/Kyiv";

export function kyivHour(date: Date): number {
  const hour = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    hour: "numeric",
    hourCycle: "h23",
  }).format(date);
  return Number(hour);
}

export function isWithinSendingHours(date: Date = new Date()): boolean {
  const hour = kyivHour(date);
  return hour >= 8 || hour === 0;
}
