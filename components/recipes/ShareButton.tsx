'use client'

import { useRouter } from 'next/navigation'

interface ShareButtonProps {
  recipeId: string
}

export function ShareButton({ recipeId }: ShareButtonProps) {
  const router = useRouter()

  const handleShare = () => {
    router.push(`/recipes/share?recipeId=${recipeId}`)
  }

  return (
    <button
      onClick={handleShare}
      className="btn-secondary"
    >
      Share Recipe
    </button>
  )
}
