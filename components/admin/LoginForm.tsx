'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { login } from '@/actions/auth-actions'

export default function LoginForm() {
  const router = useRouter()
  const [formState, setFormState] = useState({
    username: '',
    password: '',
    error: '',
    isSubmitting: false,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Client-side validation
    if (!formState.username || formState.username.length < 3) {
      setFormState(prev => ({ ...prev, error: 'Username must be at least 3 characters' }))
      return
    }
    
    if (!formState.password || formState.password.length < 8) {
      setFormState(prev => ({ ...prev, error: 'Password must be at least 8 characters' }))
      return
    }

    setFormState(prev => ({ ...prev, isSubmitting: true, error: '' }))

    try {
      const result = await login(formState.username, formState.password)
      
      if (result.success) {
        router.push('/admin/products')
        router.refresh()
      } else {
        setFormState(prev => ({
          ...prev,
          error: result.error || 'Login failed',
          isSubmitting: false,
        }))
      }
    } catch {
      setFormState(prev => ({
        ...prev,
        error: 'An unexpected error occurred',
        isSubmitting: false,
      }))
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-6">
      {formState.error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {formState.error}
        </div>
      )}
      
      <div className="space-y-4">
        <div>
          <label htmlFor="username" className="block text-sm font-medium text-gray-700">
            Username
          </label>
          <input
            id="username"
            name="username"
            type="text"
            required
            value={formState.username}
            onChange={(e) => setFormState(prev => ({ ...prev, username: e.target.value }))}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-amber-500 focus:border-amber-500"
            disabled={formState.isSubmitting}
          />
        </div>
        
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            value={formState.password}
            onChange={(e) => setFormState(prev => ({ ...prev, password: e.target.value }))}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-amber-500 focus:border-amber-500"
            disabled={formState.isSubmitting}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={formState.isSubmitting}
        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {formState.isSubmitting ? 'Signing in...' : 'Sign in'}
      </button>
    </form>
  )
}
