const STORAGE_KEY = 'ply-identity'

export async function getOrCreateIdentity() {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored) {
    return JSON.parse(stored)
  }
  const identity = await createIdentity()
  localStorage.setItem(STORAGE_KEY, JSON.stringify(identity))
  return identity
}

async function createIdentity() {
  const keyPair = await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    true,
    ['sign', 'verify']
  )

  const publicKeyRaw = await crypto.subtle.exportKey('jwk', keyPair.publicKey)
  const privateKeyRaw = await crypto.subtle.exportKey('jwk', keyPair.privateKey)

  const id = await hashPublicKey(publicKeyRaw)

  return {
    id,
    publicKey: publicKeyRaw,
    privateKey: privateKeyRaw,
    displayName: `Player-${id.slice(0, 6)}`,
    createdAt: Date.now(),
    rating: 1200,
    gamesPlayed: 0,
  }
}

async function hashPublicKey(jwk) {
  const data = new TextEncoder().encode(jwk.x + jwk.y)
  const hash = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 16)
}

export async function signData(data) {
  const identity = await getOrCreateIdentity()
  const privateKey = await crypto.subtle.importKey(
    'jwk',
    identity.privateKey,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign']
  )

  const encoded = new TextEncoder().encode(JSON.stringify(data))
  const signature = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    privateKey,
    encoded
  )

  return {
    data,
    signature: Array.from(new Uint8Array(signature)),
    publicKey: identity.publicKey,
    signerId: identity.id,
  }
}

export function updateIdentity(updates) {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) return null
  const identity = { ...JSON.parse(stored), ...updates }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(identity))
  return identity
}
