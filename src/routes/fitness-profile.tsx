import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
  User,
  Flame,
  Dumbbell,
  Wind,
  Zap,
  Save,
  CheckCircle2,
  ChevronDown,
  Loader2,
} from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/lib/auth/AuthProvider";
import { getFitnessProfile, saveFitnessProfile } from "@/lib/api/fitness-profile.functions";
import Sidebar from "@/components/dashboard/Sidebar";
import TopNavbar from "@/components/dashboard/TopNavbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/fitness-profile")({
  head: () => ({
    meta: [
      { title: "Fitness Profile — FORMAI" },
      {
        name: "description",
        content: "Set up your fitness profile for AI-personalized workout recommendations.",
      },
    ],
  }),
  component: FitnessProfilePage,
});

// ── Schema ────────────────────────────────────────────────────────────────────

const schema = z.object({
  age: z.coerce
    .number({ invalid_type_error: "Age must be a number" })
    .int("Must be a whole number")
    .min(1, "Must be at least 1")
    .max(120, "Cannot exceed 120"),
  gender: z.string().min(1, "Gender is required"),
  height_cm: z.coerce
    .number({ invalid_type_error: "Height must be a number" })
    .positive("Must be a positive number")
    .min(50, "Minimum 50 cm")
    .max(300, "Maximum 300 cm"),
  weight_kg: z.coerce
    .number({ invalid_type_error: "Weight must be a number" })
    .positive("Must be a positive number")
    .min(10, "Minimum 10 kg")
    .max(500, "Maximum 500 kg"),
  fitness_level: z.enum(["beginner", "intermediate", "advanced"], {
    required_error: "Please select a fitness level",
  }),
  fitness_goal: z.enum(["fat_loss", "muscle_gain", "endurance", "general_fitness"], {
    required_error: "Please select a primary goal",
  }),
});

type FormValues = z.infer<typeof schema>;

// ── Data ──────────────────────────────────────────────────────────────────────

const FITNESS_LEVELS: { value: FormValues["fitness_level"]; label: string; sub: string }[] = [
  { value: "beginner", label: "Beginner", sub: "New to fitness" },
  { value: "intermediate", label: "Intermediate", sub: "6 + months training" },
  { value: "advanced", label: "Advanced", sub: "2 + years training" },
];

const FITNESS_GOALS: {
  value: FormValues["fitness_goal"];
  label: string;
  sub: string;
  icon: typeof Flame;
  color: string;
}[] = [
  {
    value: "fat_loss",
    label: "Fat Loss",
    sub: "Burn fat, get lean",
    icon: Flame,
    color: "text-orange-400",
  },
  {
    value: "muscle_gain",
    label: "Muscle Gain",
    sub: "Build strength & size",
    icon: Dumbbell,
    color: "text-[#00D084]",
  },
  {
    value: "endurance",
    label: "Endurance",
    sub: "Boost stamina & cardio",
    icon: Wind,
    color: "text-blue-400",
  },
  {
    value: "general_fitness",
    label: "General Fitness",
    sub: "Stay healthy & active",
    icon: Zap,
    color: "text-yellow-400",
  },
];

const GENDER_OPTIONS = ["Male", "Female", "Non-binary", "Prefer not to say"];

// ── Skeleton ──────────────────────────────────────────────────────────────────

function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-[#2A2A2A]", className)} />;
}

// ── Field wrapper ─────────────────────────────────────────────────────────────

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-xs text-red-400">{message}</p>;
}

// ── Page shell ────────────────────────────────────────────────────────────────

function FitnessProfilePage() {
  return (
    <ProtectedRoute>
      <FitnessProfileContent />
    </ProtectedRoute>
  );
}

// ── Content ───────────────────────────────────────────────────────────────────

function FitnessProfileContent() {
  const { session } = useAuth();
  const token = session?.access_token ?? "";
  const queryClient = useQueryClient();

  const { data: existingProfile, isLoading } = useQuery({
    queryKey: ["fitness-profile"],
    queryFn: () => getFitnessProfile({ data: { accessToken: token } }),
    enabled: !!token,
    staleTime: 300_000,
  });

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      age: undefined,
      gender: "",
      height_cm: undefined,
      weight_kg: undefined,
      fitness_level: undefined,
      fitness_goal: undefined,
    },
  });

  // Pre-fill form when existing profile loads
  useEffect(() => {
    if (existingProfile) {
      reset({
        age: existingProfile.age,
        gender: existingProfile.gender,
        height_cm: existingProfile.height_cm,
        weight_kg: existingProfile.weight_kg,
        fitness_level: existingProfile.fitness_level,
        fitness_goal: existingProfile.fitness_goal,
      });
    }
  }, [existingProfile, reset]);

  const { mutate: save, isPending } = useMutation({
    mutationFn: (values: FormValues) =>
      saveFitnessProfile({ data: { accessToken: token, ...values } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fitness-profile"] });
      toast.success("Profile saved!", { description: "Your fitness profile has been updated." });
    },
    onError: (err: Error) => {
      toast.error("Failed to save profile", { description: err.message });
    },
  });

  const onSubmit = (values: FormValues) => save(values);

  const isExisting = !!existingProfile;

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-[#F5F5F5] antialiased">
      <Sidebar activeLabel="Profile" />
      <div className="md:pl-[280px]">
        <TopNavbar />
        <main className="px-4 md:px-8 py-6 md:py-8 max-w-3xl mx-auto space-y-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center gap-3 mb-1">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00D084]/10 ring-1 ring-[#00D084]/30">
                <User className="h-5 w-5 text-[#00D084]" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Fitness Profile</h1>
                <p className="text-sm text-[#B0B0B0]">
                  {isExisting
                    ? "Update your profile to refine AI recommendations"
                    : "Set up your profile for personalized AI coaching"}
                </p>
              </div>
            </div>
            {isExisting && (
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#00D084]/10 border border-[#00D084]/30 px-3 py-1 text-xs text-[#00D084]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Profile configured — editing existing data
              </div>
            )}
          </motion.div>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
            {/* ── Personal Information ── */}
            <motion.section
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="rounded-2xl border border-[#2A2A2A] bg-[#1A1A1A] p-6 space-y-5"
            >
              <h2 className="text-base font-semibold text-[#F5F5F5]">Personal Information</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Age */}
                <div>
                  <Label htmlFor="age" className="text-sm text-[#B0B0B0] mb-1.5 block">
                    Age <span className="text-red-400">*</span>
                  </Label>
                  {isLoading ? (
                    <Skeleton className="h-11 w-full" />
                  ) : (
                    <Input
                      id="age"
                      type="number"
                      min={1}
                      max={120}
                      placeholder="e.g. 28"
                      {...register("age")}
                      className="h-11 bg-[#1E1E1E] border-[#2A2A2A] text-[#F5F5F5] placeholder:text-[#555] focus-visible:ring-[#00D084]/40 focus-visible:border-[#00D084]/60"
                    />
                  )}
                  <FieldError message={errors.age?.message} />
                </div>

                {/* Gender */}
                <div>
                  <Label htmlFor="gender" className="text-sm text-[#B0B0B0] mb-1.5 block">
                    Gender <span className="text-red-400">*</span>
                  </Label>
                  {isLoading ? (
                    <Skeleton className="h-11 w-full" />
                  ) : (
                    <div className="relative">
                      <select
                        id="gender"
                        {...register("gender")}
                        className="h-11 w-full appearance-none rounded-md border border-[#2A2A2A] bg-[#1E1E1E] px-3 pr-9 text-sm text-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#00D084]/40 focus:border-[#00D084]/60 transition"
                      >
                        <option value="" disabled>
                          Select gender
                        </option>
                        {GENDER_OPTIONS.map((g) => (
                          <option key={g} value={g} className="bg-[#1E1E1E]">
                            {g}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#555]" />
                    </div>
                  )}
                  <FieldError message={errors.gender?.message} />
                </div>

                {/* Height */}
                <div>
                  <Label htmlFor="height_cm" className="text-sm text-[#B0B0B0] mb-1.5 block">
                    Height (cm) <span className="text-red-400">*</span>
                  </Label>
                  {isLoading ? (
                    <Skeleton className="h-11 w-full" />
                  ) : (
                    <Input
                      id="height_cm"
                      type="number"
                      min={50}
                      max={300}
                      step="0.1"
                      placeholder="e.g. 175"
                      {...register("height_cm")}
                      className="h-11 bg-[#1E1E1E] border-[#2A2A2A] text-[#F5F5F5] placeholder:text-[#555] focus-visible:ring-[#00D084]/40 focus-visible:border-[#00D084]/60"
                    />
                  )}
                  <FieldError message={errors.height_cm?.message} />
                </div>

                {/* Weight */}
                <div>
                  <Label htmlFor="weight_kg" className="text-sm text-[#B0B0B0] mb-1.5 block">
                    Weight (kg) <span className="text-red-400">*</span>
                  </Label>
                  {isLoading ? (
                    <Skeleton className="h-11 w-full" />
                  ) : (
                    <Input
                      id="weight_kg"
                      type="number"
                      min={10}
                      max={500}
                      step="0.1"
                      placeholder="e.g. 72"
                      {...register("weight_kg")}
                      className="h-11 bg-[#1E1E1E] border-[#2A2A2A] text-[#F5F5F5] placeholder:text-[#555] focus-visible:ring-[#00D084]/40 focus-visible:border-[#00D084]/60"
                    />
                  )}
                  <FieldError message={errors.weight_kg?.message} />
                </div>
              </div>
            </motion.section>

            {/* ── Fitness Level ── */}
            <motion.section
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="rounded-2xl border border-[#2A2A2A] bg-[#1A1A1A] p-6 space-y-4"
            >
              <div>
                <h2 className="text-base font-semibold text-[#F5F5F5]">
                  Fitness Level <span className="text-red-400">*</span>
                </h2>
                <p className="text-xs text-[#B0B0B0] mt-0.5">
                  How would you describe your current training experience?
                </p>
              </div>
              {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-20" />
                  ))}
                </div>
              ) : (
                <Controller
                  name="fitness_level"
                  control={control}
                  render={({ field }) => (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {FITNESS_LEVELS.map((lvl) => {
                        const active = field.value === lvl.value;
                        return (
                          <button
                            key={lvl.value}
                            type="button"
                            onClick={() => field.onChange(lvl.value)}
                            className={cn(
                              "relative rounded-xl border p-4 text-left transition-all duration-200",
                              active
                                ? "border-[#00D084]/60 bg-[#00D084]/10 shadow-[0_0_20px_-8px_#00D084]"
                                : "border-[#2A2A2A] bg-[#1E1E1E] hover:border-[#00D084]/30 hover:bg-[#00D084]/5",
                            )}
                          >
                            {active && (
                              <span className="absolute top-3 right-3">
                                <CheckCircle2 className="h-4 w-4 text-[#00D084]" />
                              </span>
                            )}
                            <p
                              className={cn(
                                "text-sm font-semibold",
                                active ? "text-[#00D084]" : "text-[#F5F5F5]",
                              )}
                            >
                              {lvl.label}
                            </p>
                            <p className="mt-0.5 text-xs text-[#B0B0B0]">{lvl.sub}</p>
                          </button>
                        );
                      })}
                    </div>
                  )}
                />
              )}
              <FieldError message={errors.fitness_level?.message} />
            </motion.section>

            {/* ── Primary Goal ── */}
            <motion.section
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24 }}
              className="rounded-2xl border border-[#2A2A2A] bg-[#1A1A1A] p-6 space-y-4"
            >
              <div>
                <h2 className="text-base font-semibold text-[#F5F5F5]">
                  Primary Goal <span className="text-red-400">*</span>
                </h2>
                <p className="text-xs text-[#B0B0B0] mt-0.5">What do you most want to achieve?</p>
              </div>
              {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-24" />
                  ))}
                </div>
              ) : (
                <Controller
                  name="fitness_goal"
                  control={control}
                  render={({ field }) => (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {FITNESS_GOALS.map((goal) => {
                        const Icon = goal.icon;
                        const active = field.value === goal.value;
                        return (
                          <button
                            key={goal.value}
                            type="button"
                            onClick={() => field.onChange(goal.value)}
                            className={cn(
                              "relative rounded-xl border p-4 text-left transition-all duration-200",
                              active
                                ? "border-[#00D084]/60 bg-[#00D084]/10 shadow-[0_0_20px_-8px_#00D084]"
                                : "border-[#2A2A2A] bg-[#1E1E1E] hover:border-[#00D084]/30 hover:bg-[#00D084]/5",
                            )}
                          >
                            {active && (
                              <span className="absolute top-3 right-3">
                                <CheckCircle2 className="h-4 w-4 text-[#00D084]" />
                              </span>
                            )}
                            <Icon
                              className={cn("h-5 w-5 mb-2", active ? "text-[#00D084]" : goal.color)}
                            />
                            <p
                              className={cn(
                                "text-sm font-semibold",
                                active ? "text-[#00D084]" : "text-[#F5F5F5]",
                              )}
                            >
                              {goal.label}
                            </p>
                            <p className="mt-0.5 text-xs text-[#B0B0B0]">{goal.sub}</p>
                          </button>
                        );
                      })}
                    </div>
                  )}
                />
              )}
              <FieldError message={errors.fitness_goal?.message} />
            </motion.section>

            {/* ── Submit ── */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.32 }}
              className="flex justify-end pb-8"
            >
              <Button
                type="submit"
                disabled={isPending || isLoading}
                className="h-12 px-8 bg-[#00D084] text-[#0D0D0D] font-semibold hover:bg-[#00D084]/90 shadow-[0_0_32px_-8px_#00D084] disabled:opacity-60 disabled:shadow-none transition-all"
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving…
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    {isExisting ? "Update Profile" : "Save Profile"}
                  </>
                )}
              </Button>
            </motion.div>
          </form>
        </main>
      </div>
    </div>
  );
}
