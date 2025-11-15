'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { ImageUpload } from '@/components/recipes/ImageUpload'

export default function EditRecipePage() {
  const params = useParams()
  const router = useRouter()
  const supabase = createClient()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [categories, setCategories] = useState<any[]>([])
  const [cuisines, setCuisines] = useState<any[]>([])
  const [recipe, setRecipe] = useState<any>(null)
  const [images, setImages] = useState<any[]>([])
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category_id: '',
    cuisine_id: '',
    cooking_time: '',
    difficulty: 'easy',
    servings: '',
  })

  const [ingredients, setIngredients] = useState([{ name: '', quantity: '', unit: '' }])
  const [steps, setSteps] = useState([{ instruction: '', step_number: 1 }])

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/auth/signin')
        return
      }
      setUser(user)
      fetchRecipe()
    }

    const fetchOptions = async () => {
      const [categoriesRes, cuisinesRes] = await Promise.all([
        supabase.from('categories').select('*'),
        supabase.from('cuisines').select('*'),
      ])
      
      if (categoriesRes.data) setCategories(categoriesRes.data)
      if (cuisinesRes.data) setCuisines(cuisinesRes.data)
    }

    getUser()
    fetchOptions()
  }, [supabase, router])

  const fetchRecipe = async () => {
    try {
      const { data: recipeData, error: recipeError } = await supabase
        .from('recipes')
        .select('*')
        .eq('id', params.id)
        .single()

      if (recipeError) throw recipeError

      // Check if user owns this recipe
      const { data: { user } } = await supabase.auth.getUser()
      if (recipeData.user_id !== user?.id) {
        router.push(`/recipes/${params.id}`)
        return
      }

      setRecipe(recipeData)
      setFormData({
        title: recipeData.title,
        description: recipeData.description || '',
        category_id: recipeData.category_id || '',
        cuisine_id: recipeData.cuisine_id || '',
        cooking_time: recipeData.cooking_time?.toString() || '',
        difficulty: recipeData.difficulty || 'easy',
        servings: recipeData.servings?.toString() || '',
      })

      // Fetch ingredients
      const { data: ingredientsData } = await supabase
        .from('ingredients')
        .select('*')
        .eq('recipe_id', params.id)
        .order('created_at')

      if (ingredientsData && ingredientsData.length > 0) {
        setIngredients(ingredientsData.map(ing => ({
          name: ing.name,
          quantity: ing.quantity || '',
          unit: ing.unit || '',
        })))
      }

      // Fetch steps
      const { data: stepsData } = await supabase
        .from('steps')
        .select('*')
        .eq('recipe_id', params.id)
        .order('step_number')

      if (stepsData && stepsData.length > 0) {
        setSteps(stepsData.map(step => ({
          instruction: step.instruction,
          step_number: step.step_number,
        })))
      }

      // Fetch images
      const { data: imagesData } = await supabase
        .from('recipe_images')
        .select('*')
        .eq('recipe_id', params.id)

      if (imagesData) setImages(imagesData)
    } catch (err: any) {
      setError(err.message)
    }
  }

  const addIngredient = () => {
    setIngredients([...ingredients, { name: '', quantity: '', unit: '' }])
  }

  const removeIngredient = (index: number) => {
    setIngredients(ingredients.filter((_, i) => i !== index))
  }

  const updateIngredient = (index: number, field: string, value: string) => {
    const updated = [...ingredients]
    updated[index] = { ...updated[index], [field]: value }
    setIngredients(updated)
  }

  const addStep = () => {
    setSteps([...steps, { instruction: '', step_number: steps.length + 1 }])
  }

  const removeStep = (index: number) => {
    const updated = steps.filter((_, i) => i !== index).map((step, i) => ({
      ...step,
      step_number: i + 1,
    }))
    setSteps(updated)
  }

  const updateStep = (index: number, instruction: string) => {
    const updated = [...steps]
    updated[index] = { ...updated[index], instruction }
    setSteps(updated)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !recipe) return

    setError(null)
    setLoading(true)

    try {
      // Update recipe
      const { error: recipeError } = await supabase
        .from('recipes')
        .update({
          title: formData.title,
          description: formData.description || null,
          category_id: formData.category_id || null,
          cuisine_id: formData.cuisine_id || null,
          cooking_time: formData.cooking_time ? parseInt(formData.cooking_time) : null,
          difficulty: formData.difficulty || null,
          servings: formData.servings ? parseInt(formData.servings) : null,
        })
        .eq('id', recipe.id)

      if (recipeError) throw recipeError

      // Delete existing ingredients and steps
      await supabase.from('ingredients').delete().eq('recipe_id', recipe.id)
      await supabase.from('steps').delete().eq('recipe_id', recipe.id)

      // Create new ingredients
      if (ingredients.length > 0 && ingredients[0].name) {
        const ingredientsData = ingredients
          .filter(ing => ing.name)
          .map(ing => ({
            recipe_id: recipe.id,
            name: ing.name,
            quantity: ing.quantity || null,
            unit: ing.unit || null,
          }))

        if (ingredientsData.length > 0) {
          const { error: ingredientsError } = await supabase
            .from('ingredients')
            .insert(ingredientsData)

          if (ingredientsError) throw ingredientsError
        }
      }

      // Create new steps
      if (steps.length > 0 && steps[0].instruction) {
        const stepsData = steps
          .filter(step => step.instruction)
          .map((step, index) => ({
            recipe_id: recipe.id,
            step_number: index + 1,
            instruction: step.instruction,
            image_url: null,
          }))

        if (stepsData.length > 0) {
          const { error: stepsError } = await supabase
            .from('steps')
            .insert(stepsData)

          if (stepsError) throw stepsError
        }
      }

      router.push(`/recipes/${recipe.id}`)
    } catch (err: any) {
      setError(err.message || 'Failed to update recipe')
    } finally {
      setLoading(false)
    }
  }

  if (!recipe) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Loading...</div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Edit Recipe</h1>

        <form onSubmit={handleSubmit} className="space-y-8">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Basic Information</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Recipe Title *
                </label>
                <input
                  type="text"
                  required
                  className="input"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  className="input"
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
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
                    Cuisine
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

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cooking Time (minutes)
                  </label>
                  <input
                    type="number"
                    className="input"
                    value={formData.cooking_time}
                    onChange={(e) => setFormData({ ...formData, cooking_time: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Difficulty
                  </label>
                  <select
                    className="input"
                    value={formData.difficulty}
                    onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Servings
                  </label>
                  <input
                    type="number"
                    className="input"
                    value={formData.servings}
                    onChange={(e) => setFormData({ ...formData, servings: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Recipe Images</h2>
            <ImageUpload recipeId={recipe.id} onUploadComplete={fetchRecipe} />
            {images.length > 0 && (
              <div className="grid grid-cols-3 gap-4 mt-4">
                {images.map((img) => (
                  <div key={img.id} className="relative">
                    <img
                      src={img.image_url}
                      alt="Recipe"
                      className="w-full h-32 object-cover rounded"
                    />
                    {img.is_primary && (
                      <span className="absolute top-2 right-2 bg-primary-600 text-white text-xs px-2 py-1 rounded">
                        Primary
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Ingredients</h2>
              <button
                type="button"
                onClick={addIngredient}
                className="btn-secondary text-sm"
              >
                Add Ingredient
              </button>
            </div>
            <div className="space-y-4">
              {ingredients.map((ingredient, index) => (
                <div key={index} className="grid grid-cols-12 gap-2">
                  <input
                    type="text"
                    placeholder="Ingredient name"
                    className="input col-span-5"
                    value={ingredient.name}
                    onChange={(e) => updateIngredient(index, 'name', e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="Quantity"
                    className="input col-span-3"
                    value={ingredient.quantity}
                    onChange={(e) => updateIngredient(index, 'quantity', e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="Unit"
                    className="input col-span-3"
                    value={ingredient.unit}
                    onChange={(e) => updateIngredient(index, 'unit', e.target.value)}
                  />
                  {ingredients.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeIngredient(index)}
                      className="col-span-1 text-red-600 hover:text-red-800"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Instructions</h2>
              <button
                type="button"
                onClick={addStep}
                className="btn-secondary text-sm"
              >
                Add Step
              </button>
            </div>
            <div className="space-y-4">
              {steps.map((step, index) => (
                <div key={index} className="flex gap-2">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-semibold">
                    {index + 1}
                  </span>
                  <div className="flex-1 flex gap-2">
                    <textarea
                      placeholder={`Step ${index + 1} instruction`}
                      className="input flex-1"
                      rows={3}
                      value={step.instruction}
                      onChange={(e) => updateStep(index, e.target.value)}
                    />
                    {steps.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeStep(index)}
                        className="text-red-600 hover:text-red-800"
                      >
                        ×
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary disabled:opacity-50"
            >
              {loading ? 'Updating Recipe...' : 'Update Recipe'}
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
