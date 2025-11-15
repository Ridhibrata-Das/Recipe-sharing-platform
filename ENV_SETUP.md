# Environment Variables Setup

## Important: File Location

The `.env.local` file **must be in the root directory** of your project (same level as `package.json`), NOT in a subdirectory.

## Correct File Structure

```
recipe-sharing-platform/
├── .env.local          ← HERE (root directory)
├── package.json
├── app/
├── components/
└── ...
```

## Wrong File Structure

```
recipe-sharing-platform/
├── supabase/
│   └── .env            ← WRONG LOCATION
├── package.json
└── ...
```

## Steps to Fix

1. **Check if `.env.local` exists in root directory:**
   - The file should be at: `recipe-sharing-platform/.env.local`
   - Not at: `recipe-sharing-platform/supabase/.env`

2. **If the file is in the wrong location:**
   - Move it to the root directory
   - Rename it to `.env.local` (if it's named `.env`)

3. **File contents should be:**
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **After creating/updating `.env.local`:**
   - **Stop your development server** (Ctrl+C)
   - **Restart it** with `npm run dev`
   - Next.js only loads environment variables on startup

## Verify Setup

1. Check that `.env.local` is in the root directory
2. Verify the file contains both variables
3. Make sure there are no extra spaces or quotes
4. Restart the development server

## Common Issues

### Issue: Environment variables not loading
**Solution:** 
- Ensure file is named `.env.local` (not `.env`)
- Ensure file is in root directory
- Restart the development server

### Issue: File is in subdirectory
**Solution:**
- Move `.env.local` to root directory
- Restart the development server

### Issue: Variables have quotes
**Solution:**
- Remove quotes from values
- `NEXT_PUBLIC_SUPABASE_URL="url"` ❌
- `NEXT_PUBLIC_SUPABASE_URL=url` ✅

## Testing

After setup, the error should disappear. If you still see the error:
1. Check the file location
2. Check the file name (should be `.env.local`)
3. Verify the variables are set correctly
4. Restart the development server

