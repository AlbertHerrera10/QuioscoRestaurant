'use server'

import { redirect } from 'next/navigation'
import bcrypt from 'bcryptjs'
import { prisma } from '@/src/lib/prisma'
import { createSession, validateSession, destroySession } from '@/src/lib/session'

interface ActionResult {
  success: boolean
  error?: string
}

/**
 * Authenticates admin user with credentials and creates session
 * Validates: Requirements 2.2, 2.3, 2.9
 */
export async function login(username: string, password: string): Promise<ActionResult> {
  try {
    // Validate input
    if (!username || username.length < 3) {
      return { success: false, error: 'Username must be at least 3 characters' }
    }
    
    if (!password || password.length < 8) {
      return { success: false, error: 'Password must be at least 8 characters' }
    }

    // Find admin user
    const admin = await prisma.admin.findUnique({
      where: { username },
    })

    if (!admin) {
      return { success: false, error: 'Invalid username or password' }
    }

    // Verify password hash
    const isValidPassword = await bcrypt.compare(password, admin.passwordHash)

    if (!isValidPassword) {
      return { success: false, error: 'Invalid username or password' }
    }

    // Create session
    await createSession(admin.id, admin.username)

    return { success: true }
  } catch (error) {
    console.error('Login error:', error)
    return { success: false, error: 'Login failed, please try again' }
  }
}

/**
 * Terminates the authenticated session and redirects to login
 * Validates: Requirements 2.7
 */
export async function logout(): Promise<void> {
  await destroySession()
  redirect('/admin/login')
}

/**
 * Verifies the current session for middleware/route protection
 * Validates: Requirements 2.4, 2.5, 2.6
 */
export async function verifySession() {
  return await validateSession()
}
