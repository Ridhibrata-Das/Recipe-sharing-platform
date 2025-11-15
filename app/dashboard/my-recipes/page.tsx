'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function MyRecipesPage() {
  const router = useRouter()
  const supabase = createClient()
  const [user, setUser] = useState<any>(null)
  const [recipes, setRecipes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'published' | 'pending' | 'draft' | 'rejected'>('all')

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/auth/signin')
        return
      }
      setUser(user)
      fetchRecipes(user.id)
    }

    getUser()
  }, [supabase, router, filter])

  const fetchRecipes = async (userId: string) => {
    try {
      let query = supabase
        .from('recipes')
        .select(`
          *,
          recipe_images(image_url, is_primary),
          categories(name),
          cuisines(name)
        `)
        .eq('user_id', userId)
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

  const deleteRecipe = async (recipeId: string) => {
    if (!confirm('Are you sure you want to delete this recipe?')) return

    try {
      const { error } = await supabase
        .from('recipes')
        .delete()
        .eq('id', recipeId)

      if (error) throw error
      if (user) fetchRecipes(user.id)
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
          <div>
            <h1 className="text-3xl font-bold">My Recipes</h1>
            <p className="text-gray-600 mt-2">Manage and view all your recipes</p>
          </div>
          <Link href="/recipes/new" className="btn-primary">
            Create New Recipe
          </Link>
        </div>

        {/* Filters */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded ${filter === 'all' ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}
          >
            All ({recipes.length})
          </button>
          <button
            onClick={() => setFilter('published')}
            className={`px-4 py-2 rounded ${filter === 'published' ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}
          >
            Published
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 rounded ${filter === 'pending' ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}
          >
            Pending
          </button>
          <button
            onClick={() => setFilter('draft')}
            className={`px-4 py-2 rounded ${filter === 'draft' ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}
          >
            Draft
          </button>
          <button
            onClick={() => setFilter('rejected')}
            className={`px-4 py-2 rounded ${filter === 'rejected' ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}
          >
            Rejected
          </button>
        </div>

        {/* Recipes Grid */}
        {recipes.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-gray-600 text-lg mb-4">No recipes found</p>
            <Link href="/recipes/new" className="btn-primary">
              Create Your First Recipe
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipes.map((recipe) => {
              const primaryImage = recipe.recipe_images?.find((img: any) => img.is_primary) || recipe.recipe_images?.[0]
              
              return (
                <div key={recipe.id} className="card hover:shadow-lg transition-shadow">
                  {primaryImage && (
                    <Link href={`/recipes/${recipe.id}`} className="block relative w-full h-48 mb-4 rounded-lg overflow-hidden">
                      <img
                        src={primaryImage.image_url}
                        alt={recipe.title}
                        className="w-full h-full object-cover"
                      />
                    </Link>
                  )}
                  <div>
                    <Link href={`/recipes/${recipe.id}`}>
                      <h2 className="text-xl font-semibold mb-2 hover:text-primary-600">{recipe.title}</h2>
                    </Link>
                    {recipe.description && (
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{recipe.description}</p>
                    )}
                    <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                      <span>{recipe.categories?.name || '-'} / {recipe.cuisines?.name || '-'}</span>
                      {recipe.cooking_time && <span>{recipe.cooking_time} min</span>}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className={`px-2 py-1 rounded text-xs ${
                        recipe.status === 'published' ? 'bg-green-100 text-green-800' :
                        recipe.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        recipe.status === 'rejected' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {recipe.status}
                      </span>
                      <div className="flex gap-2">
                        <Link
                          href={`/recipes/${recipe.id}/edit`}
                          className="text-primary-600 hover:text-primary-800 text-sm"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => deleteRecipe(recipe.id)}
                          className="text-red-600 hover:text-red-800 text-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
