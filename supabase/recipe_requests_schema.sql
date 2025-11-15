-- Recipe Requests Schema
-- Run this after schema.sql and sharing_schema.sql to add recipe requests functionality

-- Recipe Requests table - users can request recipes from others
CREATE TABLE IF NOT EXISTS public.recipe_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  requester_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  recipe_title TEXT NOT NULL,
  description TEXT,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  cuisine_id UUID REFERENCES public.cuisines(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'open' NOT NULL CHECK (status IN ('open', 'fulfilled', 'closed')),
  fulfilled_by_recipe_id UUID REFERENCES public.recipes(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Recipe Request Responses table - users can respond to requests with recipes
CREATE TABLE IF NOT EXISTS public.recipe_request_responses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  request_id UUID NOT NULL REFERENCES public.recipe_requests(id) ON DELETE CASCADE,
  responder_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  recipe_id UUID NOT NULL REFERENCES public.recipes(id) ON DELETE CASCADE,
  message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  UNIQUE(request_id, responder_id, recipe_id)
);

-- Indexes for recipe requests
CREATE INDEX IF NOT EXISTS idx_recipe_requests_requester_id ON public.recipe_requests(requester_id);
CREATE INDEX IF NOT EXISTS idx_recipe_requests_status ON public.recipe_requests(status);
CREATE INDEX IF NOT EXISTS idx_recipe_requests_created_at ON public.recipe_requests(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_recipe_request_responses_request_id ON public.recipe_request_responses(request_id);
CREATE INDEX IF NOT EXISTS idx_recipe_request_responses_responder_id ON public.recipe_request_responses(responder_id);
CREATE INDEX IF NOT EXISTS idx_recipe_request_responses_recipe_id ON public.recipe_request_responses(recipe_id);

-- RLS Policies for recipe_requests
ALTER TABLE public.recipe_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view open recipe requests"
  ON public.recipe_requests FOR SELECT
  USING (status = 'open' OR auth.uid() = requester_id);

CREATE POLICY "Authenticated users can create recipe requests"
  ON public.recipe_requests FOR INSERT
  WITH CHECK (auth.uid() = requester_id);

CREATE POLICY "Users can update their own requests"
  ON public.recipe_requests FOR UPDATE
  USING (auth.uid() = requester_id)
  WITH CHECK (auth.uid() = requester_id);

CREATE POLICY "Users can delete their own requests"
  ON public.recipe_requests FOR DELETE
  USING (auth.uid() = requester_id);

-- RLS Policies for recipe_request_responses
ALTER TABLE public.recipe_request_responses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view responses to open requests"
  ON public.recipe_request_responses FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.recipe_requests
      WHERE recipe_requests.id = recipe_request_responses.request_id
      AND (recipe_requests.status = 'open' OR recipe_requests.requester_id = auth.uid())
    )
  );

CREATE POLICY "Authenticated users can create responses"
  ON public.recipe_request_responses FOR INSERT
  WITH CHECK (auth.uid() = responder_id);

CREATE POLICY "Users can update their own responses"
  ON public.recipe_request_responses FOR UPDATE
  USING (auth.uid() = responder_id)
  WITH CHECK (auth.uid() = responder_id);

CREATE POLICY "Users can delete their own responses"
  ON public.recipe_request_responses FOR DELETE
  USING (auth.uid() = responder_id);

-- Trigger to update updated_at
CREATE TRIGGER update_recipe_requests_updated_at BEFORE UPDATE ON public.recipe_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Update notification_type enum to include recipe requests
ALTER TYPE notification_type ADD VALUE IF NOT EXISTS 'recipe_request_fulfilled';
ALTER TYPE notification_type ADD VALUE IF NOT EXISTS 'recipe_request_response';
