# OAuth Setup Guide

This guide will help you configure OAuth providers (Google and GitHub) for your recipe sharing platform.

## Prerequisites

- Supabase project created
- Supabase Dashboard access
- Google Cloud Console account (for Google OAuth)
- GitHub account (for GitHub OAuth)

---

## 1. Configure Google OAuth

### Step 1: Create Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable Google+ API:
   - Go to "APIs & Services" > "Library"
   - Search for "Google+ API"
   - Click "Enable"
4. Create OAuth 2.0 credentials:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth client ID"
   - Select "Web application"
   - Add Authorized JavaScript origins:
     - `http://localhost:3000` (for development)
     - `https://your-domain.com` (for production)
   - Add Authorized redirect URIs:
     - `https://YOUR_SUPABASE_PROJECT_ID.supabase.co/auth/v1/callback`
     - You can find your Supabase project ID in your Supabase dashboard URL
   - Click "Create"
   - Copy the **Client ID** and **Client Secret**

### Step 2: Configure in Supabase

1. Go to your Supabase Dashboard
2. Navigate to **Authentication** > **Providers**
3. Find **Google** in the list
4. Click to enable it
5. Enter:
   - **Client ID**: Your Google OAuth Client ID
   - **Client Secret**: Your Google OAuth Client Secret
6. Click **Save**

---

## 2. Configure GitHub OAuth

### Step 1: Create GitHub OAuth App

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Click "New OAuth App"
3. Fill in the form:
   - **Application name**: Recipe Sharing Platform (or your choice)
   - **Homepage URL**: `http://localhost:3000` (for development) or your production URL
   - **Authorization callback URL**: 
     - `https://YOUR_SUPABASE_PROJECT_ID.supabase.co/auth/v1/callback`
     - Replace `YOUR_SUPABASE_PROJECT_ID` with your actual Supabase project ID
4. Click "Register application"
5. Copy the **Client ID** and create a **Client Secret**:
   - Click "Generate a new client secret"
   - Copy the secret immediately (it won't be shown again)

### Step 2: Configure in Supabase

1. Go to your Supabase Dashboard
2. Navigate to **Authentication** > **Providers**
3. Find **GitHub** in the list
4. Click to enable it
5. Enter:
   - **Client ID**: Your GitHub OAuth Client ID
   - **Client Secret**: Your GitHub OAuth Client Secret
6. Click **Save**

---

## 3. Update Redirect URLs

Make sure your redirect URLs are correctly configured:

### For Development:
```
http://localhost:3000/auth/callback
```

### For Production:
```
https://your-domain.com/auth/callback
```

### Supabase Callback URL:
```
https://YOUR_SUPABASE_PROJECT_ID.supabase.co/auth/v1/callback
```

---

## 4. Environment Variables (Optional)

If you want to customize OAuth redirects, you can add these to your `.env.local`:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
# For production:
# NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

---

## 5. Testing OAuth

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Go to `/auth/signin` or `/auth/signup`
3. Click "Sign in with Google" or "Sign in with GitHub"
4. Complete the OAuth flow
5. You should be redirected back to your app

---

## Troubleshooting

### OAuth redirect error
- **Problem**: "redirect_uri_mismatch"
- **Solution**: Make sure your redirect URI in Google/GitHub matches exactly:
  - `https://YOUR_SUPABASE_PROJECT_ID.supabase.co/auth/v1/callback`

### User not created in database
- **Problem**: User signs in but profile doesn't exist
- **Solution**: The auth callback route automatically creates user profiles. Check:
  - The `handle_new_user()` trigger is working
  - The callback route is being hit correctly

### Missing user metadata
- **Problem**: Username/name not populated after OAuth
- **Solution**: OAuth providers return different metadata:
  - Google: `name`, `picture`
  - GitHub: `preferred_username`, `avatar_url`
  - The callback route handles this automatically

### CORS errors
- **Problem**: CORS errors when signing in
- **Solution**: 
  - Make sure your site URL is added to Supabase allowed origins
  - Check Supabase Dashboard > Settings > API > Allowed Origins

---

## Additional OAuth Providers

You can add more OAuth providers following the same pattern:

1. Configure provider in Supabase Dashboard
2. Add provider button to sign in/sign up pages
3. Use the same `handleOAuthSignIn` function with provider name

Supported providers include:
- Google ✅
- GitHub ✅
- Facebook
- Twitter
- Apple
- Discord
- And more...

---

## Security Best Practices

1. **Never commit secrets**: Keep Client IDs and Secrets in environment variables
2. **Use HTTPS in production**: OAuth requires secure connections
3. **Validate redirect URIs**: Only allow trusted domains
4. **Review OAuth scopes**: Request only necessary permissions
5. **Monitor OAuth usage**: Check Supabase logs for suspicious activity

---

## Next Steps

After setting up OAuth:
1. Test both Google and GitHub sign-in
2. Verify user profiles are created correctly
3. Check that users can access all features
4. Test on production URL (if applicable)

Your OAuth authentication is now ready! 🎉
