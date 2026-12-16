export interface AcademicDetails {
  college: string;
  degree: string;
  specialization: string;
}

export function validateCollegeName(name: string): string | null {
  const trimmed = name.trim();

  if (!trimmed) {
    return 'College name is required.';
  }

  // Enforce minimum 15 characters (adjust between 12 and 20 as needed)
  if (trimmed.length < 15) {
    return `Enter the full college name (at least 15 characters; currently ${trimmed.length}). Do not use abbreviations.`;
  }

  // Prevent single-word entries or pure acronyms (e.g., "NIT Trichy", "St. Josephs")
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length < 2) {
    return 'Enter the complete official college name, not a short code.';
  }

  // Block entries that are mostly uppercase acronyms (e.g., "SJC TRICHY")
  if (trimmed === trimmed.toUpperCase() && trimmed.length < 22) {
    return 'Avoid all-caps abbreviations. Type the full college name in proper case.';
  }

  return null; // Valid
}
export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) {
    return 'Email address is required.';
  }

  // Standard email format check (user@domain.tld)
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(trimmed)) {
    return 'Enter a valid email address (e.g., name@gmail.com).';
  }

  return null;
}