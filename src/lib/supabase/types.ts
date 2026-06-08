export type WorkoutCategory =
  | "Strength"
  | "HIIT"
  | "Core"
  | "Full Body"
  | "Mobility"
  | "Recovery"
  | "Beginner";
export type DifficultyLevel = "Beginner" | "Intermediate" | "Advanced";
export type UserPlan = "free" | "pro" | "elite";
export type FitnessLevel = "beginner" | "intermediate" | "advanced";
export type FitnessGoal = "fat_loss" | "muscle_gain" | "endurance" | "general_fitness";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          avatar_url: string | null;
          plan: UserPlan;
          total_workouts: number;
          total_minutes: number;
          current_streak: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          avatar_url?: string | null;
          plan?: UserPlan;
          total_workouts?: number;
          total_minutes?: number;
          current_streak?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          full_name?: string | null;
          avatar_url?: string | null;
          plan?: UserPlan;
          total_workouts?: number;
          total_minutes?: number;
          current_streak?: number;
          updated_at?: string;
        };
      };
      workouts: {
        Row: {
          id: string;
          title: string;
          category: WorkoutCategory;
          duration_minutes: number;
          calories_estimate: number | null;
          difficulty: DifficultyLevel;
          description: string | null;
          is_ai_pick: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          category: WorkoutCategory;
          duration_minutes: number;
          calories_estimate?: number | null;
          difficulty: DifficultyLevel;
          description?: string | null;
          is_ai_pick?: boolean;
          created_at?: string;
        };
        Update: {
          title?: string;
          category?: WorkoutCategory;
          duration_minutes?: number;
          calories_estimate?: number | null;
          difficulty?: DifficultyLevel;
          description?: string | null;
          is_ai_pick?: boolean;
        };
      };
      workout_sessions: {
        Row: {
          id: string;
          user_id: string;
          workout_id: string | null;
          workout_title: string;
          duration_minutes: number | null;
          calories_burned: number | null;
          completion_pct: number;
          ai_form_score: number | null;
          notes: string | null;
          started_at: string;
          completed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          workout_id?: string | null;
          workout_title: string;
          duration_minutes?: number | null;
          calories_burned?: number | null;
          completion_pct?: number;
          ai_form_score?: number | null;
          notes?: string | null;
          started_at?: string;
          completed_at?: string | null;
          created_at?: string;
        };
        Update: {
          duration_minutes?: number | null;
          calories_burned?: number | null;
          completion_pct?: number;
          ai_form_score?: number | null;
          notes?: string | null;
          completed_at?: string | null;
        };
      };
      user_fitness_profiles: {
        Row: {
          id: string;
          user_id: string;
          age: number;
          gender: string;
          height_cm: number;
          weight_kg: number;
          fitness_level: FitnessLevel;
          fitness_goal: FitnessGoal;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          age: number;
          gender: string;
          height_cm: number;
          weight_kg: number;
          fitness_level: FitnessLevel;
          fitness_goal: FitnessGoal;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          age?: number;
          gender?: string;
          height_cm?: number;
          weight_kg?: number;
          fitness_level?: FitnessLevel;
          fitness_goal?: FitnessGoal;
          updated_at?: string;
        };
      };
      ai_analysis_results: {
        Row: {
          id: string;
          session_id: string;
          user_id: string;
          exercise_name: string;
          rep_count: number;
          form_score: number | null;
          feedback: string[] | null;
          pose_landmarks: Record<string, unknown> | null;
          recorded_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          user_id: string;
          exercise_name: string;
          rep_count?: number;
          form_score?: number | null;
          feedback?: string[] | null;
          pose_landmarks?: Record<string, unknown> | null;
          recorded_at?: string;
        };
        Update: {
          rep_count?: number;
          form_score?: number | null;
          feedback?: string[] | null;
          pose_landmarks?: Record<string, unknown> | null;
        };
      };
    };
  };
}

// Convenience row types
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Workout = Database["public"]["Tables"]["workouts"]["Row"];
export type WorkoutSession = Database["public"]["Tables"]["workout_sessions"]["Row"];
export type AIAnalysisResult = Database["public"]["Tables"]["ai_analysis_results"]["Row"];
export type FitnessProfile = Database["public"]["Tables"]["user_fitness_profiles"]["Row"];
