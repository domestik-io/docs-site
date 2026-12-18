/** Stands for "no date" where the content schema requires one (a page with no entry to date it). */
export const UNDATED = new Date(0);

export function isDated(date: Date): boolean {
  return date.getTime() !== UNDATED.getTime();
}
