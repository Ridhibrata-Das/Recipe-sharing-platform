'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { ShareButton } from '@/components/recipes/ShareButton'
import { ReportButton } from '@/components/recipes/ReportButton'

export default function RecipeDetailPage() {
  const params = useParams()
  const router = useRouter()
  const supabase = createClient()
  const [recipe, setRecipe] = useState<any>(null)
  const [ingredients, setIngredients] = useState<any[]>([])
  const [steps, setSteps] = useState<any[]>([])
  const [images, setImages] = useState<any[]>([])
  const [ratings, setRatings] = useState<any[]>([])
  const [comments, setComments] = useState<any[]>([])
  const [userRating, setUserRating] = useState<any>(null)
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [ratingForm, setRatingForm] = useState({ rating: 5, comment: '' })
  const [commentForm, setCommentForm] = useState({ comment: '' })

  useEffect(() => {
    const fetchRecipe = async () => {
      try {
        // Get current user
        const { data: { user } } = await supabase.auth.getUser()
        setUser(user)

        const { data: recipeData, error: recipeError } = await supabase
          .from('recipes')
          .select(`
            *,
            users(username, full_name),
            categories(name),
            cuisines(name)
          `)
          .eq('id', params.id)
          .single()

        if (recipeError) throw recipeError
        setRecipe(recipeData)

        // Fetch ingredients
        const { data: ingredientsData } = await supabase
          .from('ingredients')
          .select('*')
          .eq('recipe_id', params.id)
          .order('created_at')

        if (ingredientsData) setIngredients(ingredientsData)

        // Fetch steps
        const { data: stepsData } = await supabase
          .from('steps')
          .select('*')
          .eq('recipe_id', params.id)
          .order('step_number')

        if (stepsData) setSteps(stepsData)

        // Fetch images
        const { data: imagesData } = await supabase
          .from('recipe_images')
          .select('*')
          .eq('recipe_id', params.id)
          .order('is_primary', { ascending: false })

        if (imagesData) setImages(imagesData)

        // Fetch ratings
        const { data: ratingsData } = await supabase
          .from('ratings')
          .select('*, users(username, full_name)')
          .eq('recipe_id', params.id)
          .order('created_at', { ascending: false })

        if (ratingsData) {
          setRatings(ratingsData)
          if (user) {
            const userRatingData = ratingsData.find(r => r.user_id === user.id)
            if (userRatingData) {
              setUserRating(userRatingData)
              setRatingForm({ rating: userRatingData.rating, comment: userRatingData.comment || '' })
            }
          }
        }

        // Fetch comments
        const { data: commentsData } = await supabase
          .from('comments')
          .select('*, users(username, full_name)')
          .eq('recipe_id', params.id)
          .order('created_at', { ascending: false })

        if (commentsData) setComments(commentsData)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    if (params.id) {
      fetchRecipe()
    }
  }, [params.id, supabase, user])

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Loading recipe...</div>
      </div>
    )
  }

  if (error || !recipe) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error || 'Recipe not found'}
        </div>
        <Link href="/recipes" className="btn-primary mt-4 inline-block">
          Back to Recipes
        </Link>
      </div>
    )
  }

  const primaryImage = images.find(img => img.is_primary) || images[0]
  const averageRating = ratings.length > 0
    ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
    : 0

  const handleRatingSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) {
      router.push('/auth/signin')
      return
    }

    try {
      if (userRating) {
        // Update existing rating
        const { error } = await supabase
          .from('ratings')
          .update({
            rating: ratingForm.rating,
            comment: ratingForm.comment || null,
          })
          .eq('id', userRating.id)

        if (error) throw error
      } else {
        // Create new rating
        const { error } = await supabase
          .from('ratings')
          .insert({
            recipe_id: recipe.id,
            user_id: user.id,
            rating: ratingForm.rating,
            comment: ratingForm.comment || null,
          })

        if (error) throw error
      }

      // Refresh page
      window.location.reload()
    } catch (err: any) {
      alert(err.message || 'Failed to submit rating')
    }
  }

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) {
      router.push('/auth/signin')
      return
    }

    try {
      const { error } = await supabase
        .from('comments')
        .insert({
          recipe_id: recipe.id,
          user_id: user.id,
          comment: commentForm.comment,
        })

      if (error) throw error

      setCommentForm({ comment: '' })
      // Refresh comments
      const { data: commentsData } = await supabase
        .from('comments')
        .select('*, users(username, full_name)')
        .eq('recipe_id', params.id)
        .order('created_at', { ascending: false })

      if (commentsData) setComments(commentsData)
    } catch (err: any) {
      alert(err.message || 'Failed to submit comment')
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <Link href="/recipes" className="text-primary-600 hover:text-primary-700 mb-4 inline-block">
          ← Back to Recipes
        </Link>

        {primaryImage && (
          <div className="relative w-full h-96 mb-8 rounded-lg overflow-hidden">
            <img
              src={primaryImage.image_url}
              alt={recipe.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="card mb-8">
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <h1 className="text-4xl font-bold mb-4">{recipe.title}</h1>
              {averageRating > 0 && (
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-2xl font-bold">{averageRating.toFixed(1)}</span>
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span key={star} className="text-yellow-400">
                        {star <= Math.round(averageRating) ? '★' : '☆'}
                      </span>
                    ))}
                  </div>
                  <span className="text-gray-600">({ratings.length} {ratings.length === 1 ? 'rating' : 'ratings'})</span>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <ShareButton recipeId={recipe.id} />
              {user && user.id === recipe.user_id && (
                <Link
                  href={`/recipes/${recipe.id}/edit`}
                  className="btn-secondary text-sm"
                >
                  Edit Recipe
                </Link>
              )}
            </div>
          </div>
          <div className="mb-4">
            <ReportButton recipeId={recipe.id} />
          </div>
          {recipe.description && (
            <p className="text-lg text-gray-600 mb-6">{recipe.description}</p>
          )}

          <div className="flex flex-wrap gap-6 text-sm text-gray-600 mb-6">
            <div>
              <span className="font-semibold">By:</span> {recipe.users?.username || recipe.users?.full_name || 'Unknown'}
            </div>
            {recipe.categories?.name && (
              <div>
                <span className="font-semibold">Category:</span> {recipe.categories.name}
              </div>
            )}
            {recipe.cuisines?.name && (
              <div>
                <span className="font-semibold">Cuisine:</span> {recipe.cuisines.name}
              </div>
            )}
            {recipe.cooking_time && (
              <div>
                <span className="font-semibold">Time:</span> {recipe.cooking_time} minutes
              </div>
            )}
            {recipe.difficulty && (
              <div>
                <span className="font-semibold">Difficulty:</span> <span className="capitalize">{recipe.difficulty}</span>
              </div>
            )}
            {recipe.servings && (
              <div>
                <span className="font-semibold">Servings:</span> {recipe.servings}
              </div>
            )}
          </div>
        </div>

        {ingredients.length > 0 && (
          <div className="card mb-8">
            <h2 className="text-2xl font-semibold mb-4">Ingredients</h2>
            <ul className="space-y-2">
              {ingredients.map((ingredient, index) => (
                <li key={index} className="flex items-start">
                  <span className="mr-2">•</span>
                  <span>
                    {ingredient.quantity && `${ingredient.quantity} `}
                    {ingredient.unit && `${ingredient.unit} `}
                    {ingredient.name}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {steps.length > 0 && (
          <div className="card">
            <h2 className="text-2xl font-semibold mb-4">Instructions</h2>
            <ol className="space-y-6">
              {steps.map((step) => (
                <li key={step.id} className="flex gap-4">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-semibold">
                    {step.step_number}
                  </span>
                  <div className="flex-1">
                    <p className="text-gray-700">{step.instruction}</p>
                    {step.image_url && (
                      <img
                        src={step.image_url}
                        alt={`Step ${step.step_number}`}
                        className="mt-4 rounded-lg max-w-md"
                      />
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Ratings Section */}
        <div className="card mt-8">
          <h2 className="text-2xl font-semibold mb-4">Rate This Recipe</h2>
          {user ? (
            <form onSubmit={handleRatingSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rating
                </label>
                <select
                  className="input"
                  value={ratingForm.rating}
                  onChange={(e) => setRatingForm({ ...ratingForm, rating: parseInt(e.target.value) })}
                >
                  <option value={5}>5 - Excellent</option>
                  <option value={4}>4 - Very Good</option>
                  <option value={3}>3 - Good</option>
                  <option value={2}>2 - Fair</option>
                  <option value={1}>1 - Poor</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Comment (Optional)
                </label>
                <textarea
                  className="input"
                  rows={3}
                  value={ratingForm.comment}
                  onChange={(e) => setRatingForm({ ...ratingForm, comment: e.target.value })}
                />
              </div>
              <button type="submit" className="btn-primary">
                {userRating ? 'Update Rating' : 'Submit Rating'}
              </button>
            </form>
          ) : (
            <p className="text-gray-600">
              <Link href="/auth/signin" className="text-primary-600 hover:text-primary-700">
                Sign in
              </Link> to rate this recipe
            </p>
          )}
        </div>

        {/* Comments Section */}
        <div className="card mt-8">
          <h2 className="text-2xl font-semibold mb-4">Comments ({comments.length})</h2>
          
          {user && (
            <form onSubmit={handleCommentSubmit} className="mb-6">
              <textarea
                className="input mb-2"
                rows={3}
                placeholder="Write a comment..."
                value={commentForm.comment}
                onChange={(e) => setCommentForm({ comment: e.target.value })}
                required
              />
              <button type="submit" className="btn-primary">
                Post Comment
              </button>
            </form>
          )}

          <div className="space-y-4">
            {comments.length === 0 ? (
              <p className="text-gray-600">No comments yet. Be the first to comment!</p>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} className="border-b pb-4 last:border-0">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-semibold">
                      {comment.users?.username || comment.users?.full_name || 'Anonymous'}
                    </span>
                    <span className="text-sm text-gray-500">
                      {new Date(comment.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-gray-700">{comment.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
