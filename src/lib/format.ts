/** Formats an 8-digit Singapore number for display: "67363939" -> "6736 3939". */
export function formatContactNumber(value: string): string {
  return /^\d{8}$/.test(value) ? `${value.slice(0, 4)} ${value.slice(4)}` : value;
}
