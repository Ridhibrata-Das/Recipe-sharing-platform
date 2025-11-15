# Recipe Sharing Platform

An online recipe sharing platform built with Next.js, Supabase, and Vercel.

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Authentication, Storage)
- **Hosting**: Vercel
- **Form Validation**: Zod, React Hook Form

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A Supabase account and project
- npm or yarn package manager

### Installation

1. Clone the repository:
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

3. Set up environment variables:
```bash
cp .env.local.example .env.local
```

4. Fill in your Supabase credentials in `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

5. Run the development server:
```bash
npm run dev
# or
yarn dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
├── app/                    # Next.js app directory
│   ├── (auth)/            # Authentication routes
│   ├── (main)/            # Main application routes
│   └── layout.tsx         # Root layout
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   └── features/         # Feature-specific components
├── lib/                   # Utility functions
│   ├── supabase/         # Supabase client and helpers
│   └── utils/            # General utilities
├── types/                 # TypeScript type definitions
└── public/               # Static assets
```

## Features

- User authentication (sign up, sign in, sign out)
- Recipe creation and management
- Recipe search and discovery
- Recipe details and viewing
- Admin moderation
- User notifications
- Recipe ratings and comments

## Development

- Run development server: `npm run dev`
- Build for production: `npm run build`
- Start production server: `npm start`
- Run linter: `npm run lint`

## Deployment

The application is deployed on Vercel. Push to the main branch to trigger automatic deployments.

## License

MIT

