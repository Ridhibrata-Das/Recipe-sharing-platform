# Supabase Storage Setup for Recipe Images

## Quick Setup

1. **Go to Supabase Dashboard**
   - Navigate to Storage section
   - Click "New bucket"

2. **Create Bucket**
   - **Name**: `recipe-images`
   - **Public bucket**: ✅ Enable (or configure RLS)
   - **File size limit**: 5MB (or your preference)
   - **Allowed MIME types**: `image/*` (or specific: `image/jpeg, image/png, image/webp`)

3. **Set Up Storage Policies** (if not public)

Run this SQL in Supabase SQL Editor:

```sql
-- Allow authenticated users to upload images
CREATE POLICY "Users can upload recipe images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'recipe-images' AND
  auth.role() = 'authenticated'
);

-- Allow public read access
CREATE POLICY "Public can view recipe images"
ON storage.objects FOR SELECT
USING (bucket_id = 'recipe-images');

-- Allow users to update their own uploads
CREATE POLICY "Users can update their own images"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'recipe-images' AND
  auth.role() = 'authenticated'
);

-- Allow users to delete their own uploads
CREATE POLICY "Users can delete their own images"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'recipe-images' AND
  auth.role() = 'authenticated'
);
```

## Testing Image Upload

1. Create a recipe
2. Go to recipe edit page
3. Use the image upload component
4. Verify image appears in Supabase Storage
5. Check that image displays on recipe page

## Troubleshooting

### Images not uploading?
- Check bucket name is exactly `recipe-images`
- Verify bucket is public or policies are set
- Check file size limits
- Verify MIME type restrictions

### Images not displaying?
- Check image URLs in database
- Verify storage bucket is public
- Check CORS settings if needed
- Verify image URLs are correct format
