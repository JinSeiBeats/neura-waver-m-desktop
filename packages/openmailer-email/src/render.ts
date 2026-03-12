/**
 * Email template rendering with contact variable substitution.
 *
 * Supports two variable patterns:
 *   - {{contact.fieldName}}        - Top-level contact fields (email, firstName, etc.)
 *   - {{contact.custom.fieldName}} - Custom fields from the contact's customFields map
 *
 * Unknown variables resolve to empty string. The `customFields` key itself
 * is never exposed as a direct substitution.
 */

export interface ContactData {
  email: string;
  firstName?: string;
  lastName?: string;
  customFields?: Record<string, unknown>;
  [key: string]: unknown;
}

/**
 * Render an HTML email template by substituting contact variables.
 *
 * @param html - Raw HTML template string containing {{contact.*}} placeholders
 * @param contact - Contact data used for variable substitution
 * @returns Rendered HTML with all placeholders replaced
 *
 * @example
 * ```ts
 * import { renderTemplate } from "@finder/openmailer-email";
 *
 * const html = renderTemplate(
 *   "<p>Hello {{contact.firstName}}, your code is {{contact.custom.referralCode}}</p>",
 *   { email: "a@b.com", firstName: "Alice", customFields: { referralCode: "XYZ" } }
 * );
 * // => "<p>Hello Alice, your code is XYZ</p>"
 * ```
 */
export function renderTemplate(html: string, contact: ContactData): string {
  let rendered = html;

  // Replace {{contact.field}} with top-level contact fields
  rendered = rendered.replace(
    /\{\{contact\.(\w+)\}\}/g,
    (_match: string, field: string): string => {
      // Never expose the raw customFields object
      if (field === "customFields") return "";
      const value = contact[field];
      return value != null ? String(value) : "";
    },
  );

  // Replace {{contact.custom.field}} with custom field values
  rendered = rendered.replace(
    /\{\{contact\.custom\.(\w+)\}\}/g,
    (_match: string, field: string): string => {
      const value = contact.customFields?.[field];
      return value != null ? String(value) : "";
    },
  );

  return rendered;
}
