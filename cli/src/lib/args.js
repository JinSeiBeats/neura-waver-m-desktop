/**
 * Get the value following a --flag in an args array.
 * Returns null if the flag is not found or has no value.
 */
export function getArgValue(args, flag) {
  const idx = args.indexOf(flag)
  if (idx === -1 || idx + 1 >= args.length) return null
  return args[idx + 1]
}
