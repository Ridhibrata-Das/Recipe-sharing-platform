'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function RecipeRequestsPage() {
  const router = useRouter()
  const supabase = createClient()
  const [user, setUser] = useState<any>(null)
  const [requests, setRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'my-requests' | 'open'>('all')

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/auth/signin')
        return
      }
      setUser(user)
      fetchRequests(user.id)
    }

    getUser()
  }, [supabase, router, filter])

  const fetchRequests = async (userId: string) => {
    try {
      let query = supabase
        .from('recipe_requests')
        .select(`
          *,
          categories(name),
          cuisines(name),
          fulfilled_by_recipe:recipes(id, title)
        `)
        .order('created_at', { ascending: false })

      if (filter === 'my-requests') {
        query = query.eq('requester_id', userId)
      } else if (filter === 'open') {
        query = query.eq('status', 'open')
      }

      const { data, error } = await query

      if (error) throw error
      setRequests(data || [])
    } catch (err: any) {
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  const fulfillRequest = async (requestId: string, recipeId: string) => {
    try {
      const { error } = await supabase
        .from('recipe_requests')
        .update({
          status: 'fulfilled',
          fulfilled_by_recipe_id: recipeId,
        })
        .eq('id', requestId)

      if (error) throw error

      // Create notification
      const request = requests.find(r => r.id === requestId)
      if (request) {
        await supabase
          .from('notifications')
          .insert({
            user_id: request.requester_id,
            type: 'recipe_request_fulfilled',
            message: `Your recipe request "${request.recipe_title}" has been fulfilled!`,
          })
      }

      if (user) fetchRequests(user.id)
    } catch (err: any) {
      alert(err.message || 'Failed to fulfill request')
    }
  }

  const deleteRequest = async (requestId: string) => {
    if (!confirm('Are you sure you want to delete this request?')) return

    try {
      const { error } = await supabase
        .from('recipe_requests')
        .delete()
        .eq('id', requestId)

      if (error) throw error
      if (user) fetchRequests(user.id)
    } catch (err: any) {
      alert(err.message || 'Failed to delete request')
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
            <h1 className="text-3xl font-bold">Recipe Requests</h1>
            <p className="text-gray-600 mt-2">Request recipes or help fulfill requests from others</p>
          </div>
          <Link href="/dashboard/requests/new" className="btn-primary">
            New Request
          </Link>
        </div>

        {/* Filters */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded ${filter === 'all' ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}
          >
            All Requests
          </button>
          <button
            onClick={() => setFilter('my-requests')}
            className={`px-4 py-2 rounded ${filter === 'my-requests' ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}
          >
            My Requests
          </button>
          <button
            onClick={() => setFilter('open')}
            className={`px-4 py-2 rounded ${filter === 'open' ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}
          >
            Open Requests
          </button>
        </div>

        {/* Requests List */}
        {requests.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-gray-600 text-lg mb-4">No recipe requests found</p>
            <Link href="/dashboard/requests/new" className="btn-primary">
              Create First Request
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((request) => (
              <div key={request.id} className="card">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h2 className="text-xl font-semibold mb-2">{request.recipe_title}</h2>
                    {request.description && (
                      <p className="text-gray-600 mb-3">{request.description}</p>
                    )}
                    <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-3">
                      {request.categories?.name && (
                        <span>Category: {request.categories.name}</span>
                      )}
                      {request.cuisines?.name && (
                        <span>Cuisine: {request.cuisines.name}</span>
                      )}
                      <span>Status: 
                        <span className={`ml-1 px-2 py-1 rounded text-xs ${
                          request.status === 'open' ? 'bg-green-100 text-green-800' :
                          request.status === 'fulfilled' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {request.status}
                        </span>
                      </span>
                    </div>
                    {request.fulfilled_by_recipe && (
                      <div className="mb-3 p-3 bg-green-50 border border-green-200 rounded">
                        <p className="text-sm text-green-800">
                          Fulfilled by:{' '}
                          <Link href={`/recipes/${request.fulfilled_by_recipe.id}`} className="font-medium hover:underline">
                            {request.fulfilled_by_recipe.title}
                          </Link>
                        </p>
                      </div>
                    )}
                    <p className="text-sm text-gray-500">
                      Requested on {new Date(request.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2 ml-4">
                    {request.status === 'open' && request.requester_id === user?.id && (
                      <>
                        <Link
                          href={`/dashboard/requests/${request.id}`}
                          className="btn-secondary text-sm"
                        >
                          View
                        </Link>
                        <button
                          onClick={() => deleteRequest(request.id)}
                          className="text-red-600 hover:text-red-800 text-sm px-3 py-1 border border-red-300 rounded"
                        >
                          Delete
                        </button>
                      </>
                    )}
                    {request.status === 'open' && request.requester_id !== user?.id && (
                      <Link
                        href={`/dashboard/requests/${request.id}`}
                        className="btn-primary text-sm"
                      >
                        Fulfill Request
                      </Link>
                    )}
                    {request.status === 'fulfilled' && (
                      <Link
                        href={`/recipes/${request.fulfilled_by_recipe_id}`}
                        className="btn-secondary text-sm"
                      >
                        View Recipe
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
