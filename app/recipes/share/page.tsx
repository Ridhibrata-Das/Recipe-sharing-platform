'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function ShareRecipePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const recipeId = searchParams.get('recipeId')
  const supabase = createClient()
  const [user, setUser] = useState<any>(null)
  const [users, setUsers] = useState<any[]>([])
  const [recipe, setRecipe] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [formData, setFormData] = useState({
    recipient_email: '',
    message: '',
  })

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/auth/signin')
        return
      }
      setUser(user)

      // Fetch recipe if recipeId is provided
      if (recipeId) {
        const { data: recipeData } = await supabase
          .from('recipes')
          .select('*')
          .eq('id', recipeId)
          .single()
        setRecipe(recipeData)
      }

      // Fetch all users for selection
      const { data: usersData } = await supabase
        .from('users')
        .select('id, email, username, full_name')
        .neq('id', user.id)
        .limit(100)

      if (usersData) setUsers(usersData)
    }

    getUser()
  }, [recipeId, supabase, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !recipeId) return

    setError(null)
    setLoading(true)

    try {
      // Find recipient by email
      const recipient = users.find(u => u.email === formData.recipient_email)
      if (!recipient) {
        throw new Error('User with this email not found')
      }

      // Create recipe share
      const { error: shareError } = await supabase
        .from('recipe_shares')
        .insert({
          recipe_id: recipeId,
          sender_id: user.id,
          recipient_id: recipient.id,
          message: formData.message || null,
        })

      if (shareError) throw shareError

      // Create notification for recipient
      await supabase
        .from('notifications')
        .insert({
          user_id: recipient.id,
          type: 'recipe_received',
          message: `${user.email} shared a recipe with you: ${recipe?.title || 'Recipe'}`,
        })

      setSuccess(true)
      setTimeout(() => {
        router.push('/recipes/shared')
      }, 2000)
    } catch (err: any) {
      setError(err.message || 'Failed to share recipe')
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Share Recipe</h1>

        {recipe && (
          <div className="card mb-6">
            <h2 className="text-xl font-semibold mb-2">{recipe.title}</h2>
            {recipe.description && (
              <p className="text-gray-600">{recipe.description}</p>
            )}
          </div>
        )}

        {success ? (
          <div className="card bg-green-50 border-green-200">
            <p className="text-green-700">Recipe shared successfully! Redirecting...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="card">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Recipient Email *
                </label>
                <input
                  type="email"
                  required
                  className="input"
                  placeholder="user@example.com"
                  value={formData.recipient_email}
                  onChange={(e) => setFormData({ ...formData, recipient_email: e.target.value })}
                  list="users-list"
                />
                <datalist id="users-list">
                  {users.map((u) => (
                    <option key={u.id} value={u.email}>
                      {u.username || u.full_name || u.email}
                    </option>
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message (Optional)
                </label>
                <textarea
                  className="input"
                  rows={4}
                  placeholder="Add a personal message..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                />
              </div>
            </div>

            <div className="flex gap-4 mt-6">
              <button
                type="submit"
                disabled={loading}
                className="btn-primary disabled:opacity-50"
              >
                {loading ? 'Sharing...' : 'Share Recipe'}
              </button>
              <button
                type="button"
                onClick={() => router.back()}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
