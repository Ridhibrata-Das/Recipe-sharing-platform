'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function ChatPage() {
  const router = useRouter()
  const supabase = createClient()
  const [user, setUser] = useState<any>(null)
  const [conversations, setConversations] = useState<any[]>([])
  const [selectedConversation, setSelectedConversation] = useState<any>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [message, setMessage] = useState('')
  const [recipientEmail, setRecipientEmail] = useState('')
  const [showNewChat, setShowNewChat] = useState(false)

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/auth/signin')
        return
      }
      setUser(user)
      fetchConversations(user.id)
    }

    getUser()
  }, [supabase, router])

  const fetchConversations = async (userId: string) => {
    try {
      // Get all unique conversations (users you've shared with or received from)
      const { data: sentShares } = await supabase
        .from('recipe_shares')
        .select('recipient_id, recipe:recipes(title)')
        .eq('sender_id', userId)

      const { data: receivedShares } = await supabase
        .from('recipe_shares')
        .select('sender_id, recipe:recipes(title)')
        .eq('recipient_id', userId)

      // Combine and get unique users
      const userMap = new Map()
      
      sentShares?.forEach((share: any) => {
        if (!userMap.has(share.recipient_id)) {
          userMap.set(share.recipient_id, { user_id: share.recipient_id, type: 'sent' })
        }
      })

      receivedShares?.forEach((share: any) => {
        if (!userMap.has(share.sender_id)) {
          userMap.set(share.sender_id, { user_id: share.sender_id, type: 'received' })
        }
      })

      // Get user details
      const userIds = Array.from(userMap.keys())
      if (userIds.length > 0) {
        const { data: users } = await supabase
          .from('users')
          .select('id, username, email, full_name')
          .in('id', userIds)

        if (users) {
          const convos = users.map(u => ({
            id: u.id,
            name: u.full_name || u.username || u.email,
            email: u.email,
            lastMessage: 'Recipe shared',
          }))
          setConversations(convos)
        }
      }
    } catch (err) {
      console.error('Error fetching conversations:', err)
    }
  }

  const fetchMessages = async (conversationId: string) => {
    try {
      const { data: shares } = await supabase
        .from('recipe_shares')
        .select(`
          *,
          recipe:recipes(title, id)
        `)
        .or(`sender_id.eq.${user?.id},recipient_id.eq.${user?.id}`)
        .or(`sender_id.eq.${conversationId},recipient_id.eq.${conversationId}`)
        .order('created_at', { ascending: true })

      if (shares) {
        const formattedMessages = shares.map((share: any) => ({
          id: share.id,
          sender_id: share.sender_id,
          recipient_id: share.recipient_id,
          recipe_id: share.recipe_id,
          recipe_title: share.recipe?.title,
          message: share.message,
          created_at: share.created_at,
          isMe: share.sender_id === user?.id,
        }))
        setMessages(formattedMessages)
      }
    } catch (err) {
      console.error('Error fetching messages:', err)
    }
  }

  const sendMessage = async (recipeId?: string) => {
    if (!user || !message.trim()) return

    try {
      // Find or create recipe to share
      let targetRecipeId = recipeId
      if (!targetRecipeId && message) {
        // For now, just show message - in full implementation, you'd select a recipe
        alert('Please select a recipe to share or go to recipe page to share')
        return
      }

      // Find recipient
      const { data: recipient } = await supabase
        .from('users')
        .select('id')
        .eq('email', recipientEmail)
        .single()

      if (!recipient) {
        alert('User not found')
        return
      }

      if (targetRecipeId) {
        // Create share
        const { error } = await supabase
          .from('recipe_shares')
          .insert({
            recipe_id: targetRecipeId,
            sender_id: user.id,
            recipient_id: recipient.id,
            message: message || null,
          })

        if (error) throw error

        setMessage('')
        setShowNewChat(false)
        fetchConversations(user.id)
        if (selectedConversation?.id === recipient.id) {
          fetchMessages(recipient.id)
        }
      }
    } catch (err: any) {
      alert(err.message || 'Failed to send message')
    }
  }

  const handleSelectConversation = (conversation: any) => {
    setSelectedConversation(conversation)
    fetchMessages(conversation.id)
  }

  if (!user) {
    return null
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b bg-white">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Chat & Messages</h1>
          <button
            onClick={() => setShowNewChat(true)}
            className="btn-primary"
          >
            New Message
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Conversations List */}
        <div className="w-80 border-r bg-white overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              <p>No conversations yet</p>
              <button
                onClick={() => setShowNewChat(true)}
                className="mt-4 text-primary-600 hover:text-primary-700"
              >
                Start a conversation
              </button>
            </div>
          ) : (
            <div className="p-4 space-y-2">
              {conversations.map((conversation) => (
                <button
                  key={conversation.id}
                  onClick={() => handleSelectConversation(conversation)}
                  className={`w-full text-left p-4 rounded-lg transition-colors ${
                    selectedConversation?.id === conversation.id
                      ? 'bg-primary-100 text-primary-700'
                      : 'hover:bg-gray-100'
                  }`}
                >
                  <div className="font-medium">{conversation.name}</div>
                  <div className="text-sm text-gray-500 truncate">
                    {conversation.lastMessage}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-gray-50">
          {selectedConversation ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b bg-white">
                <h2 className="font-semibold">{selectedConversation.name}</h2>
                <p className="text-sm text-gray-500">{selectedConversation.email}</p>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    No messages yet. Start the conversation!
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.isMe ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-md rounded-lg p-4 ${
                          msg.isMe
                            ? 'bg-primary-600 text-white'
                            : 'bg-white border'
                        }`}
                      >
                        {msg.message && (
                          <p className="mb-2">{msg.message}</p>
                        )}
                        <Link
                          href={`/recipes/${msg.recipe_id}`}
                          className={`text-sm underline ${
                            msg.isMe ? 'text-primary-100' : 'text-primary-600'
                          }`}
                        >
                          Recipe: {msg.recipe_title}
                        </Link>
                        <p className={`text-xs mt-2 ${
                          msg.isMe ? 'text-primary-100' : 'text-gray-500'
                        }`}>
                          {new Date(msg.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Message Input */}
              <div className="p-4 border-t bg-white">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Type a message..."
                    className="input flex-1"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        sendMessage()
                      }
                    }}
                  />
                  <button
                    onClick={() => sendMessage()}
                    className="btn-primary"
                  >
                    Send
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Tip: Go to a recipe page and use "Share Recipe" to send recipes
                </p>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <p className="text-lg mb-2">Select a conversation</p>
                <p className="text-sm">or start a new one</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* New Chat Modal */}
      {showNewChat && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h2 className="text-xl font-semibold mb-4">Start New Conversation</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Recipient Email
                </label>
                <input
                  type="email"
                  className="input"
                  placeholder="user@example.com"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message (Optional)
                </label>
                <textarea
                  className="input"
                  rows={3}
                  placeholder="Type a message..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>
              <p className="text-sm text-gray-600">
                To share a recipe, go to the recipe page and click "Share Recipe"
              </p>
            </div>
            <div className="flex gap-4 mt-6">
              <button
                onClick={() => {
                  setShowNewChat(false)
                  setRecipientEmail('')
                  setMessage('')
                }}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <Link
                href="/recipes/search"
                className="btn-primary flex-1 text-center"
              >
                Browse Recipes to Share
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
