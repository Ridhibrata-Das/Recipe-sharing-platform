'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function SearchPage() {
  const searchParams = useSearchParams()
  const initialQuery = searchParams.get('q') || ''
  const supabase = createClient()
  const [query, setQuery] = useState(initialQuery)
  const [recipes, setRecipes] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState<any[]>([])
  const [cuisines, setCuisines] = useState<any[]>([])
  const [filters, setFilters] = useState({
    category: '',
    cuisine: '',
    difficulty: '',
    maxTime: '',
  })

  useEffect(() => {
    const fetchOptions = async () => {
      const [categoriesRes, cuisinesRes] = await Promise.all([
        supabase.from('categories').select('*'),
        supabase.from('cuisines').select('*'),
      ])
      if (categoriesRes.data) setCategories(categoriesRes.data)
      if (cuisinesRes.data) setCuisines(cuisinesRes.data)
    }
    fetchOptions()
  }, [supabase])

  useEffect(() => {
    if (query || filters.category || filters.cuisine || filters.difficulty || filters.maxTime) {
      searchRecipes()
    }
  }, [query, filters])

  const searchRecipes = async () => {
    setLoading(true)
    try {
      let queryBuilder = supabase
        .from('recipes')
        .select(`
          *,
          recipe_images(image_url, is_primary),
          users(username, full_name),
          categories(name),
          cuisines(name)
        `)
        .eq('status', 'published')

      // Text search
      if (query) {
        queryBuilder = queryBuilder.or(`title.ilike.%${query}%,description.ilike.%${query}%`)
      }

      // Filters
      if (filters.category) {
        queryBuilder = queryBuilder.eq('category_id', filters.category)
      }
      if (filters.cuisine) {
        queryBuilder = queryBuilder.eq('cuisine_id', filters.cuisine)
      }
      if (filters.difficulty) {
        queryBuilder = queryBuilder.eq('difficulty', filters.difficulty)
      }
      if (filters.maxTime) {
        queryBuilder = queryBuilder.lte('cooking_time', parseInt(filters.maxTime))
      }

      const { data, error } = await queryBuilder.order('created_at', { ascending: false }).limit(50)

      if (error) throw error
      setRecipes(data || [])
    } catch (err: any) {
      console.error('Search error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    searchRecipes()
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Search Recipes</h1>

        <form onSubmit={handleSubmit} className="card mb-8">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search
              </label>
              <input
                type="text"
                className="input"
                placeholder="Search by recipe name or description..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <select
                  className="input"
                  value={filters.category}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cuisine
                </label>
                <select
                  className="input"
                  value={filters.cuisine}
                  onChange={(e) => setFilters({ ...filters, cuisine: e.target.value })}
                >
                  <option value="">All Cuisines</option>
                  {cuisines.map((cuisine) => (
                    <option key={cuisine.id} value={cuisine.id}>
                      {cuisine.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Difficulty
                </label>
                <select
                  className="input"
                  value={filters.difficulty}
                  onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
                >
                  <option value="">All Levels</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Time (minutes)
                </label>
                <input
                  type="number"
                  className="input"
                  placeholder="e.g. 30"
                  value={filters.maxTime}
                  onChange={(e) => setFilters({ ...filters, maxTime: e.target.value })}
                />
              </div>
            </div>

            <button type="submit" className="btn-primary">
              Search
            </button>
          </div>
        </form>

        {loading ? (
          <div className="text-center py-12">Searching...</div>
        ) : (
          <>
            <div className="mb-4">
              <p className="text-gray-600">
                Found {recipes.length} recipe{recipes.length !== 1 ? 's' : ''}
              </p>
            </div>

            {recipes.length === 0 ? (
              <div className="card text-center py-12">
                <p className="text-gray-600">No recipes found. Try adjusting your search.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recipes.map((recipe) => {
                  const primaryImage = recipe.recipe_images?.find((img: any) => img.is_primary) || recipe.recipe_images?.[0]
                  
                  return (
                    <Link
                      key={recipe.id}
                      href={`/recipes/${recipe.id}`}
                      className="card hover:shadow-lg transition-shadow"
                    >
                      {primaryImage && (
                        <div className="relative w-full h-48 mb-4 rounded-lg overflow-hidden">
                          <img
                            src={primaryImage.image_url}
                            alt={recipe.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <h2 className="text-xl font-semibold mb-2">{recipe.title}</h2>
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                        {recipe.description}
                      </p>
                      <div className="flex items-center justify-between text-sm text-gray-500">
                        <span>By {recipe.users?.username || recipe.users?.full_name || 'Unknown'}</span>
                        {recipe.cooking_time && <span>{recipe.cooking_time} min</span>}
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
