/**
 * Deterministic, dependency-free token proxy.
 *
 * The package cannot ship a tokenizer without adding a dependency. The router
 * cap is enforced with a conservative character proxy in unit tests; the real
 * provider tokenizer is measured by the evaluation harness and recorded with
 * the model pin. Do not present the proxy as an exact token count.
 */
export function estimateChars(text) {
  return Array.from(String(text ?? '')).length;
}

export function estimateTokens(text) {
  return Math.ceil(estimateChars(text) / 4);
}
