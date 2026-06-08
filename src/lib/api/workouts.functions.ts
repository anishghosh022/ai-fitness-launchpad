import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const paginatedInput = z.object({ accessToken: z.string(), limit: z.number().default(20) });

export const getWorkouts = createServerFn({ method: "POST" })
  .inputValidator(z.object({ accessToken: z.string(), category: z.string().optional() }))
  .handler(async ({ data }) => {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(
      process.env.VITE_SUPABASE_URL!,
      process.env.VITE_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: `Bearer ${data.accessToken}` } } },
    );

    let query = supabase.from("workouts").select("*").order("is_ai_pick", { ascending: false });
    if (data.category) query = query.eq("category", data.category);

    const { data: workouts, error } = await query;
    if (error) throw new Error(error.message);
    return workouts ?? [];
  });

export const getRecentSessions = createServerFn({ method: "POST" })
  .inputValidator(paginatedInput)
  .handler(async ({ data }) => {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(
      process.env.VITE_SUPABASE_URL!,
      process.env.VITE_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: `Bearer ${data.accessToken}` } } },
    );

    const { data: sessions, error } = await supabase
      .from("workout_sessions")
      .select("*")
      .not("completed_at", "is", null)
      .order("completed_at", { ascending: false })
      .limit(data.limit);

    if (error) throw new Error(error.message);
    return sessions ?? [];
  });

export const createWorkoutSession = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      accessToken: z.string(),
      workoutId: z.string().nullable(),
      workoutTitle: z.string(),
    }),
  )
  .handler(async ({ data }) => {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(
      process.env.VITE_SUPABASE_URL!,
      process.env.VITE_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: `Bearer ${data.accessToken}` } } },
    );

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");

    console.log("[createWorkoutSession] Inserting session", {
      userId: user.id,
      workoutTitle: data.workoutTitle,
    });

    const { data: session, error } = await supabase
      .from("workout_sessions")
      .insert({
        user_id: user.id,
        workout_id: data.workoutId,
        workout_title: data.workoutTitle,
      })
      .select()
      .single();

    if (error) {
      console.error("[createWorkoutSession] Supabase error:", error.message, error);
      throw new Error(error.message);
    }
    console.log("[createWorkoutSession] Session created", { id: session.id });
    return session;
  });

export const completeWorkoutSession = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      accessToken: z.string(),
      sessionId: z.string(),
      durationMinutes: z.number(),
      caloriesBurned: z.number().nullable(),
      completionPct: z.number(),
      aiFormScore: z.number().nullable(),
    }),
  )
  .handler(async ({ data }) => {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(
      process.env.VITE_SUPABASE_URL!,
      process.env.VITE_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: `Bearer ${data.accessToken}` } } },
    );

    const completedAt = new Date().toISOString();
    console.log("[completeWorkoutSession] Updating session", {
      sessionId: data.sessionId,
      durationMinutes: data.durationMinutes,
      caloriesBurned: data.caloriesBurned,
      completionPct: data.completionPct,
      aiFormScore: data.aiFormScore,
      completedAt,
    });

    // .select().single() ensures we detect when 0 rows were updated (e.g. RLS block or
    // session ID mismatch). Without .select(), Supabase returns {error:null} on 0 rows.
    const { data: updated, error } = await supabase
      .from("workout_sessions")
      .update({
        duration_minutes: data.durationMinutes,
        calories_burned: data.caloriesBurned,
        completion_pct: data.completionPct,
        ai_form_score: data.aiFormScore,
        completed_at: completedAt,
      })
      .eq("id", data.sessionId)
      .select()
      .single();

    if (error) {
      console.error("[completeWorkoutSession] Supabase error:", error.message, error);
      throw new Error(error.message);
    }
    if (!updated) {
      console.error(
        "[completeWorkoutSession] 0 rows updated — session not found or RLS blocked update",
        { sessionId: data.sessionId },
      );
      throw new Error(
        `Session update returned no data for id=${data.sessionId}. Check RLS policies and session ownership.`,
      );
    }

    console.log("[completeWorkoutSession] SESSION SAVED", {
      id: updated.id,
      completedAt: updated.completed_at,
    });
    return updated;
  });

export const saveAIAnalysis = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      accessToken: z.string(),
      sessionId: z.string(),
      exerciseName: z.string(),
      repCount: z.number(),
      formScore: z.number().nullable(),
      feedback: z.array(z.string()),
    }),
  )
  .handler(async ({ data }) => {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(
      process.env.VITE_SUPABASE_URL!,
      process.env.VITE_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: `Bearer ${data.accessToken}` } } },
    );

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");

    console.log("[saveAIAnalysis] Inserting analysis", {
      sessionId: data.sessionId,
      exerciseName: data.exerciseName,
      repCount: data.repCount,
      formScore: data.formScore,
    });

    const { data: inserted, error } = await supabase
      .from("ai_analysis_results")
      .insert({
        session_id: data.sessionId,
        user_id: user.id,
        exercise_name: data.exerciseName,
        rep_count: data.repCount,
        form_score: data.formScore,
        feedback: data.feedback,
      })
      .select()
      .single();

    if (error) {
      console.error("[saveAIAnalysis] Supabase error:", error.message, error);
      throw new Error(error.message);
    }
    console.log("[saveAIAnalysis] AI ANALYSIS SAVED", {
      id: inserted.id,
      sessionId: inserted.session_id,
    });
    return inserted;
  });
