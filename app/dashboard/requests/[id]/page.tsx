'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function RequestDetailPage() {
  const params = useParams()
  const router = useRouter()
  const supabase = createClient()
  const [user, setUser] = useState<any>(null)
  const [request, setRequest] = useState<any>(null)
  const [responses, setResponses] = useState<any[]>([])
  const [userRecipes, setUserRecipes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showResponseModal, setShowResponseModal] = useState(false)
  const [selectedRecipeId, setSelectedRecipeId] = useState('')
  const [responseMessage, setResponseMessage] = useState('')

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/auth/signin')
        return
      }
      setUser(user)
      fetchRequest(user.id)
    }

    getUser()
  }, [supabase, router, params.id])

  useEffect(() => {
    // Fetch user's recipes if not the requester
    if (request && user && request.requester_id !== user.id) {
      fetchUserRecipes(user.id)
    }
  }, [request, user])

  const fetchRequest = async (userId?: string) => {
    try {
      const { data: requestData, error } = await supabase
        .from('recipe_requests')
        .select(`
          *,
          categories(name),
          cuisines(name),
          fulfilled_by_recipe:recipes(id, title)
        `)
        .eq('id', params.id)
        .single()

      if (error) throw error
      setRequest(requestData)

      // Fetch responses
      if (requestData) {
        const { data: responsesData } = await supabase
          .from('recipe_request_responses')
          .select(`
            *,
            recipe:recipes(*, users(username, full_name)),
            responder:users(username, email)
          `)
          .eq('request_id', params.id)
          .order('created_at', { ascending: false })

        if (responsesData) setResponses(responsesData)

        // Fetch user's recipes if not the requester
        if (userId && requestData.requester_id !== userId) {
          fetchUserRecipes(userId)
        }
      }
    } catch (err: any) {
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchUserRecipes = async (userId: string) => {
    try {
      const { data } = await supabase
        .from('recipes')
        .select('id, title, status')
        .eq('user_id', userId)
        .eq('status', 'published')
        .order('created_at', { ascending: false })

      if (data) setUserRecipes(data)
    } catch (err) {
      console.error('Error fetching user recipes:', err)
    }
  }

  const handleSubmitResponse = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !selectedRecipeId) return

    try {
      const { error } = await supabase
        .from('recipe_request_responses')
        .insert({
          request_id: request.id,
          responder_id: user.id,
          recipe_id: selectedRecipeId,
          message: responseMessage || null,
        })

      if (error) throw error

      // Create notification
      await supabase
        .from('notifications')
        .insert({
          user_id: request.requester_id,
          type: 'recipe_request_response',
          message: `${user.email} responded to your recipe request: "${request.recipe_title}"`,
        })

      setShowResponseModal(false)
      setSelectedRecipeId('')
      setResponseMessage('')
      fetchRequest()
    } catch (err: any) {
      alert(err.message || 'Failed to submit response')
    }
  }

  const fulfillRequest = async (recipeId: string) => {
    try {
      const { error } = await supabase
        .from('recipe_requests')
        .update({
          status: 'fulfilled',
          fulfilled_by_recipe_id: recipeId,
        })
        .eq('id', request.id)

      if (error) throw error

      // Create notification
      await supabase
        .from('notifications')
        .insert({
          user_id: request.requester_id,
          type: 'recipe_request_fulfilled',
          message: `Your recipe request "${request.recipe_title}" has been fulfilled!`,
        })

      fetchRequest()
    } catch (err: any) {
      alert(err.message || 'Failed to fulfill request')
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Loading...</div>
      </div>
    )
  }

  if (!request) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="card text-center py-12">
          <p className="text-gray-600">Request not found</p>
          <Link href="/dashboard/requests" className="btn-primary mt-4 inline-block">
            Back to Requests
          </Link>
        </div>
      </div>
    )
  }

  const isRequester = user?.id === request.requester_id
  const canFulfill = !isRequester && request.status === 'open'

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <Link href="/dashboard/requests" className="text-primary-600 hover:text-primary-700 mb-4 inline-block">
          ← Back to Requests
        </Link>

        <div className="card mb-6">
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold mb-2">{request.recipe_title}</h1>
              <span className={`inline-block px-3 py-1 rounded text-sm ${
                request.status === 'open' ? 'bg-green-100 text-green-800' :
                request.status === 'fulfilled' ? 'bg-blue-100 text-blue-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {request.status}
              </span>
            </div>
            {canFulfill && (
              <button
                onClick={() => setShowResponseModal(true)}
                className="btn-primary"
              >
                Fulfill Request
              </button>
            )}
          </div>

          {request.description && (
            <p className="text-gray-700 mb-4">{request.description}</p>
          )}

          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
            {request.categories?.name && (
              <span><strong>Category:</strong> {request.categories.name}</span>
            )}
            {request.cuisines?.name && (
              <span><strong>Cuisine:</strong> {request.cuisines.name}</span>
            )}
            <span><strong>Requested:</strong> {new Date(request.created_at).toLocaleDateString()}</span>
          </div>

          {request.fulfilled_by_recipe && (
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded">
              <p className="text-sm text-green-800 mb-2">
                <strong>Fulfilled by:</strong>
              </p>
              <Link
                href={`/recipes/${request.fulfilled_by_recipe.id}`}
                className="text-primary-600 hover:underline font-medium"
              >
                {request.fulfilled_by_recipe.title}
              </Link>
            </div>
          )}
        </div>

        {/* Responses */}
        <div className="card">
          <h2 className="text-2xl font-semibold mb-4">
            Responses ({responses.length})
          </h2>

          {responses.length === 0 ? (
            <p className="text-gray-600">No responses yet. Be the first to help!</p>
          ) : (
            <div className="space-y-4">
              {responses.map((response) => (
                <div key={response.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium">
                        {response.responder?.username || response.responder?.email}
                      </p>
                      <p className="text-sm text-gray-500">
                        {new Date(response.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    {isRequester && request.status === 'open' && (
                      <button
                        onClick={() => fulfillRequest(response.recipe_id)}
                        className="btn-primary text-sm"
                      >
                        Accept
                      </button>
                    )}
                  </div>
                  {response.message && (
                    <p className="text-gray-700 mb-3">{response.message}</p>
                  )}
                  <Link
                    href={`/recipes/${response.recipe_id}`}
                    className="text-primary-600 hover:text-primary-700 font-medium"
                  >
                    View Recipe: {response.recipe?.title}
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Response Modal */}
        {showResponseModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <h2 className="text-xl font-semibold mb-4">Fulfill Recipe Request</h2>
              <form onSubmit={handleSubmitResponse}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Your Recipe *
                    </label>
                    <select
                      required
                      className="input"
                      value={selectedRecipeId}
                      onChange={(e) => setSelectedRecipeId(e.target.value)}
                    >
                      <option value="">Choose a recipe...</option>
                      {userRecipes.map((recipe) => (
                        <option key={recipe.id} value={recipe.id}>
                          {recipe.title}
                        </option>
                      ))}
                    </select>
                    {userRecipes.length === 0 && (
                      <p className="text-sm text-gray-500 mt-1">
                        No published recipes. <Link href="/recipes/new" className="text-primary-600">Create one</Link>
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Message (Optional)
                    </label>
                    <textarea
                      className="input"
                      rows={3}
                      placeholder="Add a message..."
                      value={responseMessage}
                      onChange={(e) => setResponseMessage(e.target.value)}
                    />
                  </div>
                </div>
                <div className="flex gap-4 mt-6">
                  <button
                    type="submit"
                    disabled={!selectedRecipeId}
                    className="btn-primary disabled:opacity-50"
                  >
                    Submit Response
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowResponseModal(false)
                      setSelectedRecipeId('')
                      setResponseMessage('')
                    }}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
