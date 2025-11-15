'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

interface ImageUploadProps {
  recipeId: string
  onUploadComplete?: () => void
}

export function ImageUpload({ recipeId, onUploadComplete }: ImageUploadProps) {
  const supabase = createClient()
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setError(null)
      if (!e.target.files || e.target.files.length === 0) return

      const file = e.target.files[0]
      const fileExt = file.name.split('.').pop()
      const fileName = `${recipeId}-${Math.random()}.${fileExt}`
      const filePath = `recipe-images/${fileName}`

      setUploading(true)

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('recipe-images')
        .upload(filePath, file)

      if (uploadError) throw uploadError

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('recipe-images')
        .getPublicUrl(filePath)

      // Check if this is the first image (make it primary)
      const { data: existingImages } = await supabase
        .from('recipe_images')
        .select('id')
        .eq('recipe_id', recipeId)

      const isPrimary = !existingImages || existingImages.length === 0

      // Save image reference to database
      const { error: dbError } = await supabase
        .from('recipe_images')
        .insert({
          recipe_id: recipeId,
          image_url: publicUrl,
          is_primary: isPrimary,
        })

      if (dbError) throw dbError

      if (onUploadComplete) {
        onUploadComplete()
      }
    } catch (err: any) {
      setError(err.message || 'Failed to upload image')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Upload Recipe Image
      </label>
      <input
        type="file"
        accept="image/*"
        onChange={handleUpload}
        disabled={uploading}
        className="input disabled:opacity-50"
      />
      {error && (
        <p className="text-red-600 text-sm mt-2">{error}</p>
      )}
      {uploading && (
        <p className="text-gray-600 text-sm mt-2">Uploading...</p>
      )}
    </div>
  )
}
