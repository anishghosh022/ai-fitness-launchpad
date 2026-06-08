-- ============================================================
-- FORMAI Database Schema
-- Run this in the Supabase SQL editor for your project.
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- PROFILES
-- One row per user, auto-created by trigger on auth.users insert.
-- ────────────────────────────────────────────────────────────
CREATE TABLE public.profiles (
  id              UUID        REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name       TEXT,
  avatar_url      TEXT,
  plan            TEXT        NOT NULL DEFAULT 'free'
                              CHECK (plan IN ('free', 'pro', 'elite')),
  total_workouts  INTEGER     NOT NULL DEFAULT 0,
  total_minutes   INTEGER     NOT NULL DEFAULT 0,
  current_streak  INTEGER     NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ────────────────────────────────────────────────────────────
-- WORKOUTS  (global library — no user_id)
-- ────────────────────────────────────────────────────────────
CREATE TABLE public.workouts (
  id                UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  title             TEXT        NOT NULL,
  category          TEXT        NOT NULL
                                CHECK (category IN ('Strength','HIIT','Core','Full Body','Mobility','Recovery','Beginner')),
  duration_minutes  INTEGER     NOT NULL,
  calories_estimate INTEGER,
  difficulty        TEXT        NOT NULL
                                CHECK (difficulty IN ('Beginner','Intermediate','Advanced')),
  description       TEXT,
  is_ai_pick        BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ────────────────────────────────────────────────────────────
-- WORKOUT SESSIONS  (per-user workout history)
-- ────────────────────────────────────────────────────────────
CREATE TABLE public.workout_sessions (
  id               UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id          UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  workout_id       UUID        REFERENCES public.workouts(id) ON DELETE SET NULL,
  workout_title    TEXT        NOT NULL,
  duration_minutes INTEGER,
  calories_burned  INTEGER,
  completion_pct   INTEGER     NOT NULL DEFAULT 0
                               CHECK (completion_pct BETWEEN 0 AND 100),
  ai_form_score    INTEGER     CHECK (ai_form_score BETWEEN 0 AND 100),
  notes            TEXT,
  started_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at     TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ────────────────────────────────────────────────────────────
-- AI ANALYSIS RESULTS  (per-exercise pose analysis)
-- ────────────────────────────────────────────────────────────
CREATE TABLE public.ai_analysis_results (
  id              UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id      UUID        NOT NULL REFERENCES public.workout_sessions(id) ON DELETE CASCADE,
  user_id         UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  exercise_name   TEXT        NOT NULL,
  rep_count       INTEGER     NOT NULL DEFAULT 0,
  form_score      INTEGER     CHECK (form_score BETWEEN 0 AND 100),
  feedback        TEXT[],
  pose_landmarks  JSONB,
  recorded_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ────────────────────────────────────────────────────────────
-- ROW LEVEL SECURITY
-- ────────────────────────────────────────────────────────────
ALTER TABLE public.profiles          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workouts          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_sessions  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_analysis_results ENABLE ROW LEVEL SECURITY;

-- profiles: each user reads/updates only their own row
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- workouts: readable by everyone (global library)
CREATE POLICY "workouts_select_all" ON public.workouts
  FOR SELECT USING (true);

-- workout_sessions: full CRUD on own rows
CREATE POLICY "sessions_select_own" ON public.workout_sessions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "sessions_insert_own" ON public.workout_sessions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "sessions_update_own" ON public.workout_sessions
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "sessions_delete_own" ON public.workout_sessions
  FOR DELETE USING (auth.uid() = user_id);

-- ai_analysis_results: full CRUD on own rows
CREATE POLICY "ai_results_select_own" ON public.ai_analysis_results
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "ai_results_insert_own" ON public.ai_analysis_results
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ────────────────────────────────────────────────────────────
-- TRIGGER: auto-create profile on signup
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data ->> 'full_name',
    NEW.raw_user_meta_data ->> 'avatar_url'
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ────────────────────────────────────────────────────────────
-- TRIGGER: keep profiles.updated_at current
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();

-- ────────────────────────────────────────────────────────────
-- INDEXES for common query patterns
-- ────────────────────────────────────────────────────────────
CREATE INDEX idx_workout_sessions_user_id     ON public.workout_sessions (user_id);
CREATE INDEX idx_workout_sessions_completed   ON public.workout_sessions (user_id, completed_at DESC);
CREATE INDEX idx_ai_results_session_id        ON public.ai_analysis_results (session_id);
CREATE INDEX idx_ai_results_user_id           ON public.ai_analysis_results (user_id);

-- ────────────────────────────────────────────────────────────
-- SEED: workout library (12 templates matching existing UI)
-- ────────────────────────────────────────────────────────────
INSERT INTO public.workouts (title, category, duration_minutes, calories_estimate, difficulty, is_ai_pick) VALUES
  ('Push Day Elite',          'Strength',  45, 380, 'Advanced',     TRUE),
  ('Full Body Burn',          'Full Body', 30, 290, 'Intermediate', TRUE),
  ('Squat Master Pro',        'Strength',  35, 310, 'Intermediate', FALSE),
  ('Core Crusher',            'Core',      20, 180, 'Intermediate', TRUE),
  ('HIIT Extreme',            'HIIT',      25, 340, 'Advanced',     FALSE),
  ('Strength Builder',        'Strength',  50, 420, 'Advanced',     FALSE),
  ('Athletic Conditioning',   'Full Body', 40, 360, 'Advanced',     TRUE),
  ('Recovery Flow',           'Recovery',  20,  90, 'Beginner',     FALSE),
  ('Plank Power',             'Core',      15, 120, 'Beginner',     FALSE),
  ('Jumping Jack Blast',      'HIIT',      18, 220, 'Beginner',     FALSE),
  ('Lunge Architect',         'Strength',  32, 280, 'Intermediate', TRUE),
  ('Mountain Climber Rush',   'HIIT',      22, 260, 'Intermediate', FALSE);
