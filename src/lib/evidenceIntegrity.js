export async function calculateSha256(file) {
  if (!file || typeof file.arrayBuffer !== 'function') {
    throw new TypeError('A browser File is required to calculate SHA-256.')
  }
  if (!globalThis.crypto?.subtle) {
    throw new Error('Web Crypto is unavailable in this browser.')
  }

  const fileContents = await file.arrayBuffer()
  const digest = await globalThis.crypto.subtle.digest('SHA-256', fileContents)
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}
