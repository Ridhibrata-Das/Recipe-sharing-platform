'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function AIChatbotPage() {
  const router = useRouter()
  const supabase = createClient()
  const [user, setUser] = useState<any>(null)
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string; timestamp: Date }>>([
    {
      role: 'assistant',
      content: 'Hello! I\'m your AI recipe assistant. I can help you with recipe suggestions, cooking tips, ingredient substitutions, and answer any questions about recipes. How can I help you today?',
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/auth/signin')
        return
      }
      setUser(user)
    }
    getUser()
  }, [supabase, router])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || loading) return

    const userMessage = input.trim()
    setInput('')
    setMessages((prev) => [...prev, { role: 'user', content: userMessage, timestamp: new Date() }])
    setLoading(true)

    try {
      // Simple AI response simulation - in production, you'd integrate with an AI API
      // For now, provide helpful responses based on keywords
      const lowerMessage = userMessage.toLowerCase()
      let aiResponse = ''

      if (lowerMessage.includes('recipe') || lowerMessage.includes('cook') || lowerMessage.includes('ingredient')) {
        aiResponse = `I'd be happy to help you with that! Here are some suggestions:\n\n1. You can search for recipes using the Search feature in the sidebar\n2. Browse the Recipe Repository to see all available recipes\n3. Create your own recipe and share it with the community\n4. Request a recipe if you're looking for something specific\n\nWhat kind of recipe are you looking for?`
      } else if (lowerMessage.includes('substitute') || lowerMessage.includes('replace')) {
        aiResponse = `I can help you with ingredient substitutions! Common substitutions include:\n\n• Butter → Oil (3/4 amount)\n• All-purpose flour → Cake flour (1 cup + 2 tbsp cake flour for 1 cup AP flour)\n• Eggs → Applesauce or mashed banana (1/4 cup per egg)\n• Buttermilk → Milk + lemon juice (1 cup milk + 1 tbsp lemon juice)\n• Heavy cream → Milk + butter (3/4 cup milk + 1/4 cup melted butter)\n\nWhat ingredient are you trying to substitute?`
      } else if (lowerMessage.includes('tip') || lowerMessage.includes('help')) {
        aiResponse = `Here are some cooking tips:\n\n• Always read the recipe completely before starting\n• Prep all ingredients before cooking (mise en place)\n• Use a kitchen scale for accurate measurements\n• Don't overcrowd the pan when cooking\n• Taste as you go and adjust seasonings\n• Let meat rest after cooking for better texture\n• Use fresh herbs when possible for better flavor\n\nIs there a specific cooking technique you'd like to learn about?`
      } else if (lowerMessage.includes('share') || lowerMessage.includes('send')) {
        aiResponse = `To share recipes with others:\n\n1. Go to any recipe page\n2. Click the "Share Recipe" button\n3. Enter the recipient's email\n4. Add an optional message\n5. The recipient will receive a notification\n\nYou can also view all your shared recipes in the "Shared Recipes" section.`
      } else {
        aiResponse = `I'm here to help you with recipes and cooking! I can assist with:\n\n• Finding recipes\n• Cooking tips and techniques\n• Ingredient substitutions\n• Recipe modifications\n• General cooking questions\n\nFeel free to ask me anything about recipes or cooking!`
      }

      // Simulate AI thinking delay
      setTimeout(() => {
        setMessages((prev) => [...prev, { role: 'assistant', content: aiResponse, timestamp: new Date() }])
        setLoading(false)
      }, 1000)
    } catch (err) {
      setMessages((prev) => [...prev, {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      }])
      setLoading(false)
    }
  }

  if (!user) {
    return null
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b bg-white">
        <h1 className="text-2xl font-bold">AI Recipe Assistant</h1>
        <p className="text-gray-600 text-sm mt-1">
          Ask me anything about recipes, cooking tips, ingredient substitutions, and more!
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-3xl rounded-lg p-4 ${
                msg.role === 'user'
                  ? 'bg-primary-600 text-white'
                  : 'bg-white border shadow-sm'
              }`}
            >
              <div className="whitespace-pre-wrap">{msg.content}</div>
              <div
                className={`text-xs mt-2 ${
                  msg.role === 'user' ? 'text-primary-100' : 'text-gray-500'
                }`}
              >
                {msg.timestamp.toLocaleTimeString()}
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border rounded-lg p-4">
              <div className="flex gap-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-6 border-t bg-white">
        <form onSubmit={handleSend} className="flex gap-4">
          <input
            type="text"
            placeholder="Ask me anything about recipes..."
            className="input flex-1"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Send
          </button>
        </form>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            onClick={() => setInput('How do I substitute eggs in a recipe?')}
            className="text-xs px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-700"
          >
            Ingredient Substitutions
          </button>
          <button
            onClick={() => setInput('What are some cooking tips for beginners?')}
            className="text-xs px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-700"
          >
            Cooking Tips
          </button>
          <button
            onClick={() => setInput('How do I share a recipe?')}
            className="text-xs px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-700"
          >
            How to Share Recipes
          </button>
        </div>
      </div>
    </div>
  )
}
