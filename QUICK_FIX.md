# Quick Fix: Environment Variables Issue

## The Problem

If you're seeing this error:
```
Error: Your project's URL and Key are required to create a Supabase client!
```

It means Next.js can't find your environment variables.

## Most Common Issue: Wrong File Location

Based on the error, your `.env` file is likely in the **wrong location**.

### ❌ Wrong Location
If your `.env` file is in a subdirectory like:
```
recipe-sharing-platform/
├── supabase/
│   └── .env          ← WRONG! Next.js won't find it here
├── package.json
└── ...
```

### ✅ Correct Location
The `.env.local` file **must be in the root directory**:
```
recipe-sharing-platform/
├── .env.local        ← CORRECT! Same level as package.json
├── package.json
├── app/
└── ...
```

## Steps to Fix

### Step 1: Check File Location
1. Open your file explorer
2. Navigate to your project root directory
3. Look for `.env` or `.env.local` file
4. **It should be in the same folder as `package.json`**

### Step 2: Move the File (if needed)
1. If your `.env` file is in a `supabase` subdirectory:
   - **Move it to the root directory** (same level as `package.json`)
   - Rename it to `.env.local` (if it's named `.env`)

### Step 3: Verify File Contents
Make sure your `.env.local` file contains:
```env
NEXT_PUBLIC_SUPABASE_URL=https://jdbxrbpeicupaofufwfw.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpkYnhyYnBlaWN1cGFvZnVmd2Z3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI5NjQ4NDksImV4cCI6MjA3ODU0MDg0MH0.T6VC1fioiz_Iap3pJ4wMbUZSwkHVf3mBxBudCr4qF9Q
```

**Important:** 
- No quotes around values
- No spaces around `=`
- No trailing spaces

### Step 4: Restart Development Server
**This is crucial!** Next.js only loads environment variables on startup.

1. **Stop** your development server (press `Ctrl+C` in the terminal)
2. **Start** it again:
   ```bash
   npm run dev
   ```

### Step 5: Verify It Works
After restarting, the error should be gone. If you still see errors:
1. Double-check the file is in the root directory
2. Verify the file name is `.env.local`
3. Check that both variables are set correctly
4. Make sure you restarted the server

## Visual Guide

### ✅ Correct Structure
```
recipe-sharing-platform/          ← Root directory
├── .env.local                    ← Environment file HERE
├── package.json                  ← Same level as .env.local
├── app/
│   ├── layout.tsx
│   └── page.tsx
├── components/
├── lib/
│   └── supabase/
└── ...
```

### ❌ Wrong Structure
```
recipe-sharing-platform/
├── supabase/
│   └── .env                      ← WRONG! Next.js won't find it
├── package.json
└── ...
```

## Troubleshooting

### Still seeing the error?
1. **Check file location**: Is `.env.local` in the root directory?
2. **Check file name**: Is it named `.env.local` (not `.env`)?
3. **Check contents**: Do both variables have values?
4. **Restart server**: Did you restart after creating/updating the file?
5. **Check for typos**: Are variable names exactly `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`?

### File exists but still not working?
- Make sure there are no spaces in the file path
- Make sure the file is not hidden
- Try creating a new `.env.local` file in the root directory
- Copy your values into the new file

## Need More Help?

1. Check the terminal output - it should show helpful error messages
2. Verify your Supabase project is active
3. Double-check your Supabase credentials are correct
4. See `ENV_SETUP.md` for more detailed instructions

## Summary

**The fix is simple:**
1. Move `.env.local` to the root directory (same level as `package.json`)
2. Restart your development server
3. That's it! ✅

