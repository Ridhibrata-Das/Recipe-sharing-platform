'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import Image from 'next/image'

export default function RecipesPage() {
  const supabase = createClient()
  const [recipes, setRecipes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchRecipes = async () => {
      try {
        const { data, error: fetchError } = await supabase
          .from('recipes')
          .select(`
            *,
            recipe_images(image_url, is_primary),
            users(username, full_name),
            categories(name),
            cuisines(name)
          `)
          .eq('status', 'published')
          .order('created_at', { ascending: false })
          .limit(20)

        if (fetchError) throw fetchError
        setRecipes(data || [])
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchRecipes()
  }, [supabase])

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Loading recipes...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          Error: {error}
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Recipes</h1>
        <Link href="/recipes/new" className="btn-primary">
          Create Recipe
        </Link>
      </div>

      {recipes.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-600 text-lg mb-4">No recipes found</p>
          <Link href="/recipes/new" className="btn-primary">
            Create the first recipe
          </Link>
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
                  {recipe.cooking_time && (
                    <span>{recipe.cooking_time} min</span>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
