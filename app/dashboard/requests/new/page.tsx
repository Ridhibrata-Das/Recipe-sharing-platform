'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function NewRequestPage() {
  const router = useRouter()
  const supabase = createClient()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [categories, setCategories] = useState<any[]>([])
  const [cuisines, setCuisines] = useState<any[]>([])
  const [formData, setFormData] = useState({
    recipe_title: '',
    description: '',
    category_id: '',
    cuisine_id: '',
  })

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/auth/signin')
        return
      }
      setUser(user)

      // Fetch categories and cuisines
      const [categoriesRes, cuisinesRes] = await Promise.all([
        supabase.from('categories').select('*'),
        supabase.from('cuisines').select('*'),
      ])
      
      if (categoriesRes.data) setCategories(categoriesRes.data)
      if (cuisinesRes.data) setCuisines(cuisinesRes.data)
    }

    getUser()
  }, [supabase, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setError(null)
    setLoading(true)

    try {
      const { error: requestError } = await supabase
        .from('recipe_requests')
        .insert({
          requester_id: user.id,
          recipe_title: formData.recipe_title,
          description: formData.description || null,
          category_id: formData.category_id || null,
          cuisine_id: formData.cuisine_id || null,
          status: 'open',
        })

      if (requestError) throw requestError

      router.push('/dashboard/requests')
    } catch (err: any) {
      setError(err.message || 'Failed to create request')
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
        <div className="mb-8">
          <Link href="/dashboard/requests" className="text-primary-600 hover:text-primary-700 mb-4 inline-block">
            ← Back to Requests
          </Link>
          <h1 className="text-3xl font-bold">Create Recipe Request</h1>
          <p className="text-gray-600 mt-2">Ask the community for a specific recipe</p>
        </div>

        <form onSubmit={handleSubmit} className="card">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Recipe Title *
              </label>
              <input
                type="text"
                required
                className="input"
                placeholder="e.g., Grandma's Chocolate Cake"
                value={formData.recipe_title}
                onChange={(e) => setFormData({ ...formData, recipe_title: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                className="input"
                rows={4}
                placeholder="Describe what you're looking for... (optional)"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category (Optional)
                </label>
                <select
                  className="input"
                  value={formData.category_id}
                  onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                >
                  <option value="">Select a category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cuisine (Optional)
                </label>
                <select
                  className="input"
                  value={formData.cuisine_id}
                  onChange={(e) => setFormData({ ...formData, cuisine_id: e.target.value })}
                >
                  <option value="">Select a cuisine</option>
                  {cuisines.map((cuisine) => (
                    <option key={cuisine.id} value={cuisine.id}>
                      {cuisine.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="flex gap-4 mt-6">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary disabled:opacity-50"
            >
              {loading ? 'Creating Request...' : 'Create Request'}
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
      </div>
    </div>
  )
}
