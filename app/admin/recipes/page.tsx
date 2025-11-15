'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function AdminRecipesPage() {
  const router = useRouter()
  const supabase = createClient()
  const [user, setUser] = useState<any>(null)
  const [recipes, setRecipes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'pending' | 'published' | 'rejected'>('all')

  useEffect(() => {
    const checkAdmin = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/auth/signin')
        return
      }

      const { data: profile } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single()

      if (!profile || profile.role !== 'admin') {
        router.push('/')
        return
      }

      setUser(user)
      fetchRecipes()
    }

    checkAdmin()
  }, [supabase, router, filter])

  const fetchRecipes = async () => {
    try {
      let query = supabase
        .from('recipes')
        .select(`
          *,
          users(username, email, full_name),
          categories(name),
          cuisines(name)
        `)
        .order('created_at', { ascending: false })

      if (filter !== 'all') {
        query = query.eq('status', filter)
      }

      const { data, error } = await query

      if (error) throw error
      setRecipes(data || [])
    } catch (err: any) {
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  const updateRecipeStatus = async (recipeId: string, status: string) => {
    try {
      const { error } = await supabase
        .from('recipes')
        .update({ status })
        .eq('id', recipeId)

      if (error) throw error

      // Create notification for recipe owner
      const recipe = recipes.find(r => r.id === recipeId)
      if (recipe) {
        await supabase
          .from('notifications')
          .insert({
            user_id: recipe.user_id,
            type: status === 'published' ? 'recipe_approved' : 'recipe_rejected',
            message: `Your recipe "${recipe.title}" has been ${status === 'published' ? 'approved' : 'rejected'}`,
          })
      }

      fetchRecipes()
    } catch (err: any) {
      alert(err.message || 'Failed to update recipe status')
    }
  }

  const deleteRecipe = async (recipeId: string) => {
    if (!confirm('Are you sure you want to delete this recipe?')) return

    try {
      const { error } = await supabase
        .from('recipes')
        .delete()
        .eq('id', recipeId)

      if (error) throw error
      fetchRecipes()
    } catch (err: any) {
      alert(err.message || 'Failed to delete recipe')
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Loading...</div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Manage Recipes</h1>
          <Link href="/admin" className="btn-secondary">
            Back to Dashboard
          </Link>
        </div>

        {/* Filters */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded ${filter === 'all' ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 rounded ${filter === 'pending' ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}
          >
            Pending
          </button>
          <button
            onClick={() => setFilter('published')}
            className={`px-4 py-2 rounded ${filter === 'published' ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}
          >
            Published
          </button>
          <button
            onClick={() => setFilter('rejected')}
            className={`px-4 py-2 rounded ${filter === 'rejected' ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}
          >
            Rejected
          </button>
        </div>

        {/* Recipes Table */}
        <div className="card overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-4">Title</th>
                <th className="text-left p-4">Author</th>
                <th className="text-left p-4">Category</th>
                <th className="text-left p-4">Status</th>
                <th className="text-left p-4">Created</th>
                <th className="text-left p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {recipes.map((recipe) => (
                <tr key={recipe.id} className="border-b hover:bg-gray-50">
                  <td className="p-4">
                    <Link href={`/recipes/${recipe.id}`} className="text-primary-600 hover:underline">
                      {recipe.title}
                    </Link>
                  </td>
                  <td className="p-4">
                    {recipe.users?.username || recipe.users?.email || 'Unknown'}
                  </td>
                  <td className="p-4">
                    {recipe.categories?.name || '-'} / {recipe.cuisines?.name || '-'}
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-sm ${
                      recipe.status === 'published' ? 'bg-green-100 text-green-800' :
                      recipe.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {recipe.status}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-gray-600">
                    {new Date(recipe.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      {recipe.status === 'pending' && (
                        <>
                          <button
                            onClick={() => updateRecipeStatus(recipe.id, 'published')}
                            className="text-green-600 hover:text-green-800 text-sm"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => updateRecipeStatus(recipe.id, 'rejected')}
                            className="text-red-600 hover:text-red-800 text-sm"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {recipe.status === 'published' && (
                        <button
                          onClick={() => updateRecipeStatus(recipe.id, 'pending')}
                          className="text-yellow-600 hover:text-yellow-800 text-sm"
                        >
                          Unpublish
                        </button>
                      )}
                      <button
                        onClick={() => deleteRecipe(recipe.id)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {recipes.length === 0 && (
            <div className="p-8 text-center text-gray-600">
              No recipes found
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
