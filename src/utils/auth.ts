// Simple admin login only for the demo. There is no backend, so this is not real security,
// but at least the password is not stored in the code as plain text.
const ADMIN_USERNAME = 'admin'
const ADMIN_PASSWORD_HASH = '17afec3f1c8446f1c5bb7a58a596474c7948ec13b531341e23d74909e48c9a34'

export const MAX_LOGIN_ATTEMPTS = 5
export const LOCK_TIME = 30_000 // ms

export async function sha256(text: string) {
  const data = new TextEncoder().encode(text)
  const hash = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export async function checkCredentials(username: string, password: string) {
  if (username.trim() !== ADMIN_USERNAME) return false
  return (await sha256(password)) === ADMIN_PASSWORD_HASH
}
