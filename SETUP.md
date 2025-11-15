# Setup Guide

This guide will help you set up the Recipe Sharing Platform project.

## Prerequisites

- Node.js 18+ installed
- A Supabase account (sign up at https://supabase.com)
- npm or yarn package manager

## Step 1: Clone and Install

1. Clone the repository (if not already done):
```bash
git clone <repository-url>
cd recipe-sharing-platform
```

2. Install dependencies:
```bash
npm install
# or
yarn install
```

## Step 2: Set Up Supabase

1. Create a new project on Supabase:
   - Go to https://supabase.com
   - Click "New Project"
   - Fill in project details (name, database password, region)
   - Wait for the project to be created

2. Get your Supabase credentials:
   - Go to Project Settings > API
   - Copy your `Project URL` and `anon/public` key

3. Set up the database:
   - Go to SQL Editor in Supabase
   - Copy the contents of `supabase/schema.sql`
   - Paste and run the SQL script
   - This will create all the necessary tables, indexes, and RLS policies

4. Set up Storage (for recipe images):
   - Go to Storage in Supabase
   - Create a new bucket named `recipe-images`
   - Set it to public (if you want images to be publicly accessible)
   - Or keep it private and use signed URLs

5. Configure Authentication:
   - Go to Authentication > Settings
   - Enable Email authentication
   - Configure email templates (optional)
   - Set up redirect URLs:
     - Add `http://localhost:3000/auth/callback` for development
     - Add your production URL for production

## Step 3: Configure Environment Variables

1. Create `.env.local` file in the root directory:
```bash
cp .env.local.example .env.local
```

2. Fill in your Supabase credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Step 4: Run the Development Server

1. Start the development server:
```bash
npm run dev
# or
yarn dev
```

2. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Step 5: Create Your First Admin User

1. Sign up for an account through the app
2. Go to Supabase SQL Editor
3. Run this SQL to make your user an admin:
```sql
UPDATE public.users
SET role = 'admin'
WHERE email = 'your-email@example.com';
```

## Step 6: Test the Application

1. Test user registration:
   - Go to `/auth/signup`
   - Create a new account
   - Verify email (if email verification is enabled)

2. Test user login:
   - Go to `/auth/signin`
   - Sign in with your credentials

3. Test recipe creation:
   - Sign in to your account
   - Go to `/recipes/new`
   - Create a test recipe

## Troubleshooting

### Database Connection Issues
- Verify your Supabase credentials in `.env.local`
- Check that your Supabase project is active
- Ensure the SQL schema has been executed successfully

### Authentication Issues
- Check that email authentication is enabled in Supabase
- Verify redirect URLs are configured correctly
- Check browser console for errors

### Image Upload Issues
- Verify the `recipe-images` bucket exists in Supabase Storage
- Check bucket permissions (public or private)
- Verify file size limits in Supabase Storage settings

## Next Steps

1. Customize the application:
   - Update branding and colors in `tailwind.config.js`
   - Modify components in `components/` directory
   - Add more features as needed

2. Deploy to Vercel:
   - Push your code to GitHub
   - Connect your repository to Vercel
   - Add environment variables in Vercel
   - Deploy!

3. Set up production environment:
   - Update redirect URLs in Supabase
   - Configure production domain in Vercel
   - Set up custom domain (optional)

## Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Vercel Documentation](https://vercel.com/docs)

