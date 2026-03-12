/** Sanitize HTML for safe rendering in previews (strips XSS vectors) */
export function sanitizeHtmlPreview(html: string): string {
  let s = html;
  // Remove script elements
  s = s.replace(/<script[\s\S]*?<\/script>/gi, "");
  s = s.replace(/<script[\s\S]*?\/>/gi, "");
  // Remove event handler attributes
  s = s.replace(/\s+on\w+\s*=\s*["'][^"']*["']/gi, "");
  s = s.replace(/\s+on\w+\s*=\s*[^\s>]*/gi, "");
  // Remove javascript: and data: URLs
  s = s.replace(/(href|src|action)\s*=\s*["']\s*(javascript|data|vbscript):[^"']*["']/gi, "");
  // Remove dangerous elements (iframe, object, embed, form, input, button, textarea)
  // First pass: remove paired tags with their content (e.g. <iframe ...>...</iframe>)
  s = s.replace(/<(iframe|object|embed|form|input|button|textarea)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
  // Second pass: remove remaining self-closing or unclosed tags (e.g. <input />, <embed>)
  s = s.replace(/<(iframe|object|embed|form|input|button|textarea)\b[^>]*\/?>/gi, "");
  return s;
}
