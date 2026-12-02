export const BRANCHES = [
  "Computer Science & Engineering",
  "Information Science & Engineering",
  "Artificial Intelligence & Machine Learning",
  "Computer Science & Business Systems",
  "CSE (Data Science)",
  "Electronics & Communication Engineering",
  "Electrical & Electronics Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "MCA",
  "MBA",
  "Other",
] as const;

/** Graduation years offered in the profile form: 8 back, 5 ahead. */
export function graduationYearOptions(now = new Date()) {
  const year = now.getFullYear();
  return Array.from({ length: 14 }, (_, i) => year + 5 - i);
}
