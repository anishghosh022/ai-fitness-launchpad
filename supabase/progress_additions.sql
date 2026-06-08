-- ============================================================
-- FORMAI Progress System — Supplemental Schema
-- Run this in the Supabase SQL editor AFTER schema.sql.
-- These additions are ADDITIVE — they do not modify existing tables.
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- INDICES: Optimise per-user-per-exercise progress queries
-- getProgressData() queries ai_analysis_results filtered by
-- user_id and ordered by recorded_at. A composite index covers
-- both the filter and the sort in a single index scan.
-- ────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_ai_results_user_exercise
  ON public.ai_analysis_results (user_id, exercise_name);

CREATE INDEX IF NOT EXISTS idx_ai_results_user_recorded
  ON public.ai_analysis_results (user_id, recorded_at DESC);

-- ────────────────────────────────────────────────────────────
-- user_fitness_profiles table (if not already created)
-- This table was added after the initial schema.sql.
-- Running CREATE TABLE IF NOT EXISTS is safe to re-run.
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.user_fitness_profiles (
  id           UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id      UUID        NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  age          INTEGER     NOT NULL CHECK (age > 0),
  gender       TEXT        NOT NULL,
  height_cm    FLOAT       NOT NULL CHECK (height_cm > 0),
  weight_kg    FLOAT       NOT NULL CHECK (weight_kg > 0),
  fitness_level TEXT       NOT NULL CHECK (fitness_level IN ('beginner','intermediate','advanced')),
  fitness_goal TEXT        NOT NULL CHECK (fitness_goal IN ('fat_loss','muscle_gain','endurance','general_fitness')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.user_fitness_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY IF NOT EXISTS "fitness_profiles_select_own" ON public.user_fitness_profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "fitness_profiles_insert_own" ON public.user_fitness_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "fitness_profiles_update_own" ON public.user_fitness_profiles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_fitness_profiles_user_id
  ON public.user_fitness_profiles (user_id);
