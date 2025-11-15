'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function SharedRecipesPage() {
  const router = useRouter()
  const supabase = createClient()
  const [user, setUser] = useState<any>(null)
  const [receivedShares, setReceivedShares] = useState<any[]>([])
  const [sentShares, setSentShares] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState<'received' | 'sent'>('received')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/auth/signin')
        return
      }
      setUser(user)
      fetchShares(user.id)
    }

    getUser()
  }, [supabase, router])

  const fetchShares = async (userId: string) => {
    // Fetch received shares
    const { data: received } = await supabase
      .from('recipe_shares')
      .select(`
        *,
        recipe:recipes(*, users(username, full_name)),
        sender:users!recipe_shares_sender_id_fkey(username, full_name, email)
      `)
      .eq('recipient_id', userId)
      .order('created_at', { ascending: false })

    // Fetch sent shares
    const { data: sent } = await supabase
      .from('recipe_shares')
      .select(`
        *,
        recipe:recipes(*, users(username, full_name)),
        recipient:users!recipe_shares_recipient_id_fkey(username, full_name, email)
      `)
      .eq('sender_id', userId)
      .order('created_at', { ascending: false })

    if (received) setReceivedShares(received)
    if (sent) setSentShares(sent)
    setLoading(false)
  }

  const markAsRead = async (shareId: string) => {
    await supabase
      .from('recipe_shares')
      .update({ read: true })
      .eq('id', shareId)

    fetchShares(user!.id)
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
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Shared Recipes</h1>
          <Link href="/recipes" className="btn-primary">
            Browse Recipes
          </Link>
        </div>

        <div className="flex gap-4 mb-6 border-b">
          <button
            onClick={() => setActiveTab('received')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'received'
                ? 'border-b-2 border-primary-600 text-primary-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Received ({receivedShares.length})
          </button>
          <button
            onClick={() => setActiveTab('sent')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'sent'
                ? 'border-b-2 border-primary-600 text-primary-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Sent ({sentShares.length})
          </button>
        </div>

        {activeTab === 'received' ? (
          <div className="space-y-4">
            {receivedShares.length === 0 ? (
              <div className="card text-center py-12">
                <p className="text-gray-600">No recipes shared with you yet.</p>
              </div>
            ) : (
              receivedShares.map((share) => (
                <div
                  key={share.id}
                  className={`card ${!share.read ? 'bg-blue-50 border-blue-200' : ''}`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-semibold">
                          {share.sender?.username || share.sender?.full_name || share.sender?.email}
                        </span>
                        <span className="text-gray-500">shared a recipe with you</span>
                        {!share.read && (
                          <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded">
                            New
                          </span>
                        )}
                      </div>
                      {share.message && (
                        <p className="text-gray-600 mb-3 italic">"{share.message}"</p>
                      )}
                      <Link
                        href={`/recipes/${share.recipe_id}`}
                        className="text-primary-600 hover:text-primary-700 font-semibold"
                      >
                        {share.recipe?.title || 'Recipe'}
                      </Link>
                      <p className="text-sm text-gray-500 mt-2">
                        {new Date(share.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    {!share.read && (
                      <button
                        onClick={() => markAsRead(share.id)}
                        className="btn-secondary text-sm"
                      >
                        Mark as Read
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {sentShares.length === 0 ? (
              <div className="card text-center py-12">
                <p className="text-gray-600">You haven't shared any recipes yet.</p>
              </div>
            ) : (
              sentShares.map((share) => (
                <div key={share.id} className="card">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="mb-2">
                        You shared a recipe with{' '}
                        <span className="font-semibold">
                          {share.recipient?.username || share.recipient?.full_name || share.recipient?.email}
                        </span>
                      </p>
                      {share.message && (
                        <p className="text-gray-600 mb-3 italic">"{share.message}"</p>
                      )}
                      <Link
                        href={`/recipes/${share.recipe_id}`}
                        className="text-primary-600 hover:text-primary-700 font-semibold"
                      >
                        {share.recipe?.title || 'Recipe'}
                      </Link>
                      <p className="text-sm text-gray-500 mt-2">
                        {new Date(share.created_at).toLocaleDateString()}
                        {share.read && ' • Read'}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}
