import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const tokenInput = z.object({ accessToken: z.string() });

const saveInput = z.object({
  accessToken: z.string(),
  age: z.number().int().positive(),
  gender: z.string().min(1),
  height_cm: z.number().positive(),
  weight_kg: z.number().positive(),
  fitness_level: z.enum(["beginner", "intermediate", "advanced"]),
  fitness_goal: z.enum(["fat_loss", "muscle_gain", "endurance", "general_fitness"]),
});

export const getFitnessProfile = createServerFn({ method: "POST" })
  .inputValidator(tokenInput)
  .handler(async ({ data }) => {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(
      process.env.VITE_SUPABASE_URL!,
      process.env.VITE_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: `Bearer ${data.accessToken}` } } },
    );

    const { data: profile, error } = await supabase
      .from("user_fitness_profiles")
      .select("*")
      .single();

    // PGRST116 = no rows found — treat as empty profile
    if (error && error.code !== "PGRST116") throw new Error(error.message);
    return profile ?? null;
  });

export const saveFitnessProfile = createServerFn({ method: "POST" })
  .inputValidator(saveInput)
  .handler(async ({ data }) => {
    const { accessToken, ...fields } = data;
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(
      process.env.VITE_SUPABASE_URL!,
      process.env.VITE_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: `Bearer ${accessToken}` } } },
    );

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) throw new Error("Unauthorized");

    const { data: profile, error } = await supabase
      .from("user_fitness_profiles")
      .upsert(
        { user_id: user.id, ...fields, updated_at: new Date().toISOString() },
        { onConflict: "user_id" },
      )
      .select()
      .single();

    if (error) throw new Error(error.message);
    return profile;
  });
