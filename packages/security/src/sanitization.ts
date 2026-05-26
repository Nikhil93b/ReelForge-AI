/**
 * Sanitize input to prevent XSS attacks
 */
export function sanitizeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Sanitize SQL input to prevent SQL injection
 */
export function sanitizeSqlInput(input: string): string {
  return input.replace(/['"\\]/g, "\\$&");
}

/**
 * Sanitize filename
 */
export function sanitizeFilename(filename: string): string {
  return filename
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/\.{2,}/g, ".")
    .substring(0, 255);
}

/**
 * Sanitize user input for display
 */
export function sanitizeUserInput(input: string): string {
  return input.trim().slice(0, 1000);
}

/**
 * Validate and sanitize email
 */
export function sanitizeEmail(email: string): string {
  return email.toLowerCase().trim();
}

/**
 * Remove potentially dangerous characters from strings
 */
export function removeSpecialChars(input: string, allowed: string = "a-zA-Z0-9-_ "): string {
  const regex = new RegExp(`[^${allowed}]`, "g");
  return input.replace(regex, "");
}
