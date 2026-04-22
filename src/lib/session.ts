import { cookies } from 'next/headers'
import { SignJWT, jwtVerify } from 'jose'

const SESSION_COOKIE_NAME = 'admin_session'
const SESSION_DURATION = 24 * 60 * 60 * 1000 // 24 hours in milliseconds
const SECRET_KEY = new TextEncoder().encode(
  process.env.SESSION_SECRET || 'default-secret-key-change-in-production'
)

export interface SessionData {
  adminId: number
  username: string
  expiresAt: Date
}

/**
 * Creates an encrypted session token and stores it in an HTTP-only cookie
 */
export async function createSession(adminId: number, username: string): Promise<void> {
  const expiresAt = new Date(Date.now() + SESSION_DURATION)
  
  // Create JWT token with session data
  const token = await new SignJWT({ adminId, username, expiresAt: expiresAt.toISOString() })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime(expiresAt)
    .sign(SECRET_KEY)

  // Store in HTTP-only cookie
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    expires: expiresAt,
    path: '/',
  })
}

/**
 * Validates the session cookie and returns session data if valid
 */
export async function validateSession(): Promise<SessionData | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value

  if (!token) {
    return null
  }

  try {
    const { payload } = await jwtVerify(token, SECRET_KEY)
    
    const expiresAt = new Date(payload.expiresAt as string)
    
    // Check if session has expired
    if (expiresAt < new Date()) {
      await destroySession()
      return null
    }

    return {
      adminId: payload.adminId as number,
      username: payload.username as string,
      expiresAt,
    }
  } catch {
    // Invalid token
    await destroySession()
    return null
  }
}

/**
 * Destroys the session by clearing the session cookie
 */
export async function destroySession(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE_NAME)
}
