-- Recipe Sharing Schema Additions
-- Run this after schema.sql to add recipe sharing functionality

-- Recipe Shares table - tracks recipes shared between users
CREATE TABLE IF NOT EXISTS public.recipe_shares (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  recipe_id UUID NOT NULL REFERENCES public.recipes(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  recipient_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  message TEXT,
  read BOOLEAN DEFAULT FALSE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  UNIQUE(recipe_id, sender_id, recipient_id)
);

-- Indexes for recipe shares
CREATE INDEX IF NOT EXISTS idx_recipe_shares_recipe_id ON public.recipe_shares(recipe_id);
CREATE INDEX IF NOT EXISTS idx_recipe_shares_sender_id ON public.recipe_shares(sender_id);
CREATE INDEX IF NOT EXISTS idx_recipe_shares_recipient_id ON public.recipe_shares(recipient_id);
CREATE INDEX IF NOT EXISTS idx_recipe_shares_read ON public.recipe_shares(read);

-- RLS Policies for recipe_shares
ALTER TABLE public.recipe_shares ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view shares they sent or received"
  ON public.recipe_shares FOR SELECT
  USING (auth.uid() = sender_id OR auth.uid() = recipient_id);

CREATE POLICY "Users can create shares"
  ON public.recipe_shares FOR INSERT
  WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Recipients can update read status"
  ON public.recipe_shares FOR UPDATE
  USING (auth.uid() = recipient_id)
  WITH CHECK (auth.uid() = recipient_id);

-- Comments table (if not already exists)
CREATE TABLE IF NOT EXISTS public.comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  recipe_id UUID NOT NULL REFERENCES public.recipes(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  comment TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Indexes for comments
CREATE INDEX IF NOT EXISTS idx_comments_recipe_id ON public.comments(recipe_id);
CREATE INDEX IF NOT EXISTS idx_comments_user_id ON public.comments(user_id);

-- RLS Policies for comments
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view comments for published recipes"
  ON public.comments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.recipes
      WHERE recipes.id = comments.recipe_id
      AND recipes.status = 'published'
    )
  );

CREATE POLICY "Authenticated users can create comments"
  ON public.comments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own comments"
  ON public.comments FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own comments"
  ON public.comments FOR DELETE
  USING (auth.uid() = user_id);

-- Update notification_type enum to include sharing
ALTER TYPE notification_type ADD VALUE IF NOT EXISTS 'recipe_shared';
ALTER TYPE notification_type ADD VALUE IF NOT EXISTS 'recipe_received';
