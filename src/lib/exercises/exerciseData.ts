import type { ExerciseType } from "@/lib/pose/types";
import type {
  WorkoutCategory,
  DifficultyLevel,
  FitnessGoal,
  FitnessLevel,
} from "@/lib/supabase/types";

export interface ExerciseDetailMetadata {
  id: ExerciseType;
  title: string;
  category: WorkoutCategory;
  difficulty: DifficultyLevel;
  estimatedCaloriesPerMinute: number;
  recommendedDurationMinutes: number;
  isTimeBased: boolean;
  aiTrackingType: string;
  intensity: "Low" | "Medium" | "High";
  description: string;
  targetMuscles: string[];
  benefits: string[];
  aiFormTips: string[];
  commonMistakes: string[];
  goalMessages: Record<FitnessGoal, string>;
  levelNotes: Record<FitnessLevel, string>;
}

export const EXERCISE_DETAIL_DATA: Record<ExerciseType, ExerciseDetailMetadata> = {
  squats: {
    id: "squats",
    title: "Squats",
    category: "Full Body",
    difficulty: "Beginner",
    estimatedCaloriesPerMinute: 5,
    recommendedDurationMinutes: 8,
    isTimeBased: false,
    aiTrackingType: "Knee Angle Tracking",
    intensity: "Medium",
    description:
      "Squats are the king of compound movements — engaging your entire lower body simultaneously. FORMAI's AI tracks your knee angle in real-time, ensuring you hit proper depth and maintain safe joint alignment on every single rep.",
    targetMuscles: ["Quadriceps", "Glutes", "Hamstrings", "Core", "Calves"],
    benefits: [
      "Builds comprehensive lower body strength in one movement",
      "Boosts calorie burn through large compound muscle engagement",
      "Improves hip and ankle mobility over time",
      "Enhances athletic performance and functional daily movement",
    ],
    aiFormTips: [
      "Keep your chest up and back straight throughout the movement",
      "Drive your knees outward — in line with your toes",
      "Lower until your thighs are parallel to the floor",
      "Drive through your heels as you stand back up",
      "Brace your core and breathe steadily on each rep",
    ],
    commonMistakes: [
      "Knees caving inward (valgus collapse) under load",
      "Not reaching parallel depth — cutting the rep short",
      "Rounding the lower back at the bottom",
      "Heels lifting off the floor",
      "Excessive forward torso lean",
    ],
    goalMessages: {
      fat_loss:
        "High-rep squats are a fat loss powerhouse — this compound movement burns more calories per minute than any isolation exercise.",
      muscle_gain:
        "Squats drive quad and glute hypertrophy like nothing else. Focus on progressive overload with controlled tempo.",
      endurance:
        "Long squat sets build exceptional lower body muscular endurance. Target higher reps with shorter rest periods.",
      general_fitness:
        "Squats are the single most complete lower body exercise. An essential in any well-rounded fitness program.",
    },
    levelNotes: {
      beginner:
        "Start with bodyweight only. Target 2–3 sets of 8–10 reps. Focus on depth and knee alignment before adding load.",
      intermediate:
        "Add progressive weight each week. Target 3–4 sets of 12–15 reps with 60-second rest between sets.",
      advanced:
        "Prioritize depth, speed, and load. Pause squats, single-leg variations, and tempo work increase the stimulus.",
    },
  },

  pushups: {
    id: "pushups",
    title: "Push-ups",
    category: "Strength",
    difficulty: "Intermediate",
    estimatedCaloriesPerMinute: 4,
    recommendedDurationMinutes: 6,
    isTimeBased: false,
    aiTrackingType: "Elbow Angle Tracking",
    intensity: "Medium",
    description:
      "Push-ups are the benchmark upper body exercise — no equipment, no excuses. FORMAI's AI monitors your elbow angle and hip position frame by frame, ensuring your chest reaches full depth and your body holds a perfect plank throughout every rep.",
    targetMuscles: [
      "Chest (Pectoralis Major)",
      "Triceps",
      "Anterior Deltoids",
      "Core",
      "Serratus Anterior",
    ],
    benefits: [
      "Builds upper body pushing strength with zero equipment",
      "Trains multiple muscle groups in a single movement",
      "Improves core stability and total body tension",
      "Infinitely scalable from beginner to elite variations",
    ],
    aiFormTips: [
      "Maintain a rigid plank — straight line from head to heels",
      "Lower your chest to within an inch of the floor",
      "Keep elbows at roughly 45° from your torso",
      "Engage your core to prevent hip sag or piking",
      "Fully lock out your arms at the top of each rep",
    ],
    commonMistakes: [
      "Hips sagging toward the floor through the set",
      "Elbows flaring out too wide — increases shoulder injury risk",
      "Short-reping — not descending to full depth",
      "Head dropping forward or neck jutting out",
      "Not locking out arms at the top of each rep",
    ],
    goalMessages: {
      fat_loss:
        "Push-ups engage multiple large muscle groups simultaneously, burning more calories than chest isolations alone.",
      muscle_gain:
        "For chest and tricep hypertrophy, focus on slow eccentrics and weighted progressions. Full depth is non-negotiable.",
      endurance:
        "High-rep push-up sets build serious upper body muscular endurance. Target max reps per set with clean form.",
      general_fitness:
        "Push-ups are one of the most complete bodyweight movements — strength, core, and endurance in a single exercise.",
    },
    levelNotes: {
      beginner:
        "Knee push-ups are a great starting point. Focus on keeping core engaged and chest reaching full depth.",
      intermediate:
        "Target 3 sets of 15–20 reps. Slow the descent to 3 seconds for added time under tension.",
      advanced:
        "Archer push-ups, decline variations, and plyometric push-ups significantly increase the training stimulus.",
    },
  },

  lunges: {
    id: "lunges",
    title: "Lunges",
    category: "Full Body",
    difficulty: "Intermediate",
    estimatedCaloriesPerMinute: 5,
    recommendedDurationMinutes: 8,
    isTimeBased: false,
    aiTrackingType: "Bilateral Knee Angle Tracking",
    intensity: "Medium",
    description:
      "Lunges train each leg independently, exposing and correcting strength imbalances that bilateral squats can mask. FORMAI's AI uses bilateral knee angle tracking to monitor both legs simultaneously, protecting your joints while accurately counting each alternating rep.",
    targetMuscles: ["Quadriceps", "Glutes", "Hamstrings", "Hip Flexors", "Calves"],
    benefits: [
      "Identifies and corrects left-right leg strength imbalances",
      "Improves single-leg balance, stability, and coordination",
      "Greater glute activation compared to standard squats",
      "Functional movement that directly transfers to sport and daily life",
    ],
    aiFormTips: [
      "Keep your front knee directly above your ankle — never past your toes",
      "Lower your back knee toward the floor with control",
      "Keep your torso upright and core braced throughout",
      "Push through your front heel to return to the starting position",
      "Step the same distance each rep for consistent mechanics",
    ],
    commonMistakes: [
      "Front knee collapsing inward on the descent",
      "Torso leaning too far forward to compensate",
      "Taking too short a step — causing the back leg to over-bend",
      "Letting the back knee drop and slam the floor",
      "Using momentum to bounce up instead of muscle control",
    ],
    goalMessages: {
      fat_loss:
        "Alternating lunges keep your heart rate elevated — excellent for combining cardio with strength in a fat-burning circuit.",
      muscle_gain:
        "Lunges isolate each glute and quad independently, making them essential for balanced lower body hypertrophy.",
      endurance:
        "Walking lunges over distance build simultaneous leg endurance and dynamic balance. Perfect for your goal.",
      general_fitness:
        "Lunges improve functional strength for stairs, hiking, and uneven terrain — movement that matters in real life.",
    },
    levelNotes: {
      beginner:
        "Hold a wall for balance support if needed. Start with bodyweight and 8 reps per leg per set.",
      intermediate:
        "Add dumbbells and target 12 reps per leg for 3 sets. Focus on knee alignment throughout.",
      advanced:
        "Reverse lunges, Bulgarian split squats, and weighted walking lunges add significant challenge.",
    },
  },

  "jumping-jacks": {
    id: "jumping-jacks",
    title: "Jumping Jacks",
    category: "HIIT",
    difficulty: "Beginner",
    estimatedCaloriesPerMinute: 9,
    recommendedDurationMinutes: 5,
    isTimeBased: false,
    aiTrackingType: "Arm & Leg Spread Ratio Detection",
    intensity: "High",
    description:
      "Jumping jacks are a classic full-body cardio exercise that spikes your heart rate rapidly. FORMAI's AI uses spread-ratio detection across your arms and legs to confirm every rep reaches full extension — half-reps simply don't count toward your total.",
    targetMuscles: ["Hip Abductors", "Deltoids", "Calves", "Core", "Cardiovascular System"],
    benefits: [
      "Rapidly elevates heart rate for cardio conditioning",
      "Burns among the highest calories per minute of any bodyweight exercise",
      "Improves full-body coordination and rhythmic movement",
      "Zero equipment, minimal space — effective anywhere",
    ],
    aiFormTips: [
      "Fully extend arms overhead — touch hands or come close at the top",
      "Jump feet to at least shoulder-width on every rep",
      "Land softly on the balls of your feet — avoid flat-footed landings",
      "Maintain a consistent rhythm rather than rushing and breaking form",
      "Keep your core engaged to protect your lower back throughout",
    ],
    commonMistakes: [
      "Arms not reaching full overhead extension — partial rep",
      "Feet not jumping wide enough for a valid rep count",
      "Landing with straight knees — increases joint impact force",
      "Uncontrolled pace causing progressive form breakdown",
      "Arms dropping before completing the full overhead position",
    ],
    goalMessages: {
      fat_loss:
        "Jumping jacks are one of the highest calorie-per-minute bodyweight exercises available. Essential for fat loss HIIT circuits.",
      muscle_gain:
        "Use jumping jacks as active recovery between strength sets to keep metabolism elevated without fatiguing target muscles.",
      endurance:
        "Jumping jacks build cardiovascular endurance efficiently. Perfect for interval training at your endurance goal.",
      general_fitness:
        "Fast, effective, equipment-free cardio that improves heart health and coordination simultaneously.",
    },
    levelNotes: {
      beginner:
        "Start at a comfortable pace with clear, controlled movements. Aim for 30–50 reps with full arm extension.",
      intermediate:
        "Target 100 reps without stopping. Focus on maintaining full arm and leg extension each rep.",
      advanced:
        "Maximum speed with full range of motion. Add to HIIT circuits with 30-second work intervals.",
    },
  },

  "mountain-climbers": {
    id: "mountain-climbers",
    title: "Mountain Climbers",
    category: "HIIT",
    difficulty: "Advanced",
    estimatedCaloriesPerMinute: 9,
    recommendedDurationMinutes: 5,
    isTimeBased: false,
    aiTrackingType: "Per-Leg Knee Drive Detection",
    intensity: "High",
    description:
      "Mountain climbers are a full-body powerhouse combining core stability with explosive cardio. FORMAI tracks each knee drive independently with per-leg rep counting, while continuously monitoring your plank alignment to ensure every rep works — not just moves.",
    targetMuscles: [
      "Core (Transverse Abdominis)",
      "Hip Flexors",
      "Shoulders",
      "Chest",
      "Glutes",
      "Quadriceps",
    ],
    benefits: [
      "Maximum calorie burn in minimum time",
      "Simultaneously builds core strength and cardiovascular capacity",
      "Trains explosive power and fast-twitch muscle fibers",
      "Complete full-body engagement from a single movement",
    ],
    aiFormTips: [
      "Start in a solid plank — straight line from head to heels",
      "Drive each knee explosively toward your chest on every rep",
      "Keep your hips level — don't let them rise as you fatigue",
      "Maintain shoulders stacked over your wrists throughout",
      "Alternate legs at a fast but controlled cadence",
    ],
    commonMistakes: [
      "Hips rising into a pike position as fatigue sets in",
      "Not driving the knee far enough forward for a full rep",
      "Losing core tension — hips start to sag between drives",
      "Slowing to a crawl — losing the cardio benefit entirely",
      "Rounded upper back with shoulders shifting forward",
    ],
    goalMessages: {
      fat_loss:
        "Mountain climbers burn more calories per minute than almost any other bodyweight exercise. A cornerstone of fat loss training.",
      muscle_gain:
        "Use mountain climbers for core conditioning between strength sets to maximize total work volume without fatiguing prime movers.",
      endurance:
        "Mountain climbers push muscular and cardiovascular endurance simultaneously — perfectly aligned with your endurance goal.",
      general_fitness:
        "One of the most complete movements in existence — strengthens, conditions, and burns at the same time.",
    },
    levelNotes: {
      beginner:
        "Start slow with deliberate form. Keep hips low and fully drive each knee forward with control.",
      intermediate:
        "Increase pace while maintaining a flat plank. Target 30–40 reps per set with 45-second rest.",
      advanced:
        "Maximum speed with perfect form. Incorporate into HIIT circuits with 30-second work intervals.",
    },
  },

  plank: {
    id: "plank",
    title: "Plank",
    category: "Core",
    difficulty: "Beginner",
    estimatedCaloriesPerMinute: 4,
    recommendedDurationMinutes: 3,
    isTimeBased: true,
    aiTrackingType: "Body Alignment Angle Monitoring",
    intensity: "Low",
    description:
      "The plank is the gold standard for core endurance. FORMAI's AI monitors your body alignment angle in real-time, immediately detecting hip sag and pike errors — ensuring every second of your hold is genuinely effective, not just time served.",
    targetMuscles: ["Transverse Abdominis", "Obliques", "Erector Spinae", "Shoulders", "Glutes"],
    benefits: [
      "Builds deep core endurance and spinal stability",
      "Protects and strengthens the lower back over time",
      "Improves posture with consistent practice",
      "No equipment — effective anywhere, any time",
    ],
    aiFormTips: [
      "Position forearms directly below your shoulders",
      "Create a straight line from your head through your heels",
      "Squeeze your glutes and brace your core simultaneously",
      "Keep your neck neutral — look at the floor, not forward",
      "Breathe steadily — holding your breath limits hold time",
    ],
    commonMistakes: [
      "Hips sagging toward the floor — the most common error",
      "Hips piking up into an inverted V shape",
      "Holding breath — creates unnecessary tension and fatigue",
      "Head cranking up or chin dropping to the chest",
      "Arms placed too wide or too narrow for stable support",
    ],
    goalMessages: {
      fat_loss:
        "A strong core from planks powers your HIIT and strength training — directly enabling higher intensity and more calorie burn.",
      muscle_gain:
        "Core strength from plank training improves your brace on compound lifts — directly increasing the weight you can move.",
      endurance:
        "Core endurance from planks transfers to running, cycling, swimming, and every sport. Essential for your endurance goal.",
      general_fitness:
        "Core stability underpins everything else — posture, strength, movement quality, and pain prevention.",
    },
    levelNotes: {
      beginner:
        "Target 20–30 second holds with perfect form. Rest 30 seconds between attempts and repeat 3 times.",
      intermediate:
        "Work toward 60-second unbroken holds. Add side plank variations for oblique development.",
      advanced:
        "Target 90-second holds. Add weight on your back or progress to RKC plank and Copenhagen plank.",
    },
  },

  situps: {
    id: "situps",
    title: "Sit-ups",
    category: "Core",
    difficulty: "Beginner",
    estimatedCaloriesPerMinute: 4,
    recommendedDurationMinutes: 7,
    isTimeBased: false,
    aiTrackingType: "Torso Angle Measurement",
    intensity: "Low",
    description:
      "Sit-ups build abdominal strength through a full range of motion. FORMAI's AI measures your torso angle on every rep, confirming you rise all the way from flat to fully upright — partial reps are filtered out so your count reflects real, complete work.",
    targetMuscles: ["Rectus Abdominis", "Hip Flexors", "Obliques"],
    benefits: [
      "Builds abdominal strength through complete range of motion",
      "Improves spinal flexion strength and mobility",
      "Simple and easy to track progress over time",
      "Effective core training with no equipment required",
    ],
    aiFormTips: [
      "Lower slowly and with control — don't just drop down",
      "Rise all the way up until your torso is fully vertical",
      "Keep your feet anchored and knees bent at 90°",
      "Rest hands lightly behind your head — never pull on your neck",
      "Exhale as you rise, inhale as you lower",
    ],
    commonMistakes: [
      "Using momentum to swing up instead of contracting your abs",
      "Partial range of motion — not rising to full upright",
      "Pulling the neck forward with clasped hands",
      "Lowering too quickly — skipping the valuable eccentric phase",
      "Feet lifting off the floor instead of remaining anchored",
    ],
    goalMessages: {
      fat_loss:
        "Pair sit-ups with HIIT exercises in a circuit to maximize ab training while keeping your heart rate elevated.",
      muscle_gain:
        "Weighted sit-ups build visible abdominal definition. Slow, controlled reps with added resistance accelerate results.",
      endurance:
        "High-rep sit-up sets build serious abdominal endurance. Target 50+ reps per set for your endurance goal.",
      general_fitness:
        "Sit-ups build the core strength that supports every other movement pattern — an essential in general fitness.",
    },
    levelNotes: {
      beginner:
        "Start with 10–15 reps per set. Focus on full range of motion and avoiding neck strain.",
      intermediate:
        "Target 3 sets of 20–25 reps. Add a small weight plate on your chest for added resistance.",
      advanced:
        "Decline sit-ups or weighted variations with 30+ reps per set push abdominal development further.",
    },
  },

  "shoulder-press": {
    id: "shoulder-press",
    title: "Shoulder Press",
    category: "Strength",
    difficulty: "Intermediate",
    estimatedCaloriesPerMinute: 4,
    recommendedDurationMinutes: 6,
    isTimeBased: false,
    aiTrackingType: "Bilateral Elbow Extension Tracking",
    intensity: "Medium",
    description:
      "The shoulder press builds overhead pushing strength and shoulder stability. FORMAI's AI checks bilateral symmetry — tracking both arms simultaneously to ensure balanced development and full lockout on every overhead rep.",
    targetMuscles: [
      "Anterior Deltoids",
      "Lateral Deltoids",
      "Triceps",
      "Upper Trapezius",
      "Serratus Anterior",
    ],
    benefits: [
      "Builds shoulder mass, strength, and joint stability",
      "Improves overhead mobility and range of motion",
      "Strengthens scapular stabilizers for better posture",
      "Directly transfers to sports and overhead functional tasks",
    ],
    aiFormTips: [
      "Start with weights at shoulder height, palms facing forward",
      "Press directly overhead — not forward or in front of your head",
      "Fully lock out your elbows at the top of each rep",
      "Keep your core braced — avoid excessive lower back arching",
      "Lower the weights slowly under full control on every rep",
    ],
    commonMistakes: [
      "Not reaching full lockout at the top — cutting the rep short",
      "Pressing forward instead of straight overhead",
      "Excessive lower back arch compensating for limited shoulder mobility",
      "One arm extending more than the other — bilateral asymmetry",
      "Dropping weights quickly instead of a controlled descent",
    ],
    goalMessages: {
      fat_loss:
        "Compound shoulder pressing burns significantly more calories than lateral raises. Supersets increase the fat-burning effect.",
      muscle_gain:
        "Shoulder press is the primary driver of deltoid and tricep mass. Essential for balanced upper body development.",
      endurance:
        "Moderate-weight high-rep pressing builds shoulder endurance for sports, swimming, and overhead activities.",
      general_fitness:
        "Strong shoulders improve posture, reduce injury risk, and make everyday overhead tasks effortless.",
    },
    levelNotes: {
      beginner:
        "Use light dumbbells where you can do 10–12 reps with full overhead extension. Never sacrifice form for weight.",
      intermediate:
        "Progress weight weekly. Target 3–4 sets of 10–12 reps with a controlled 2-second descent.",
      advanced:
        "Arnold press, single-arm press, and Z-press variations significantly increase the training stimulus.",
    },
  },

  "bicep-curl": {
    id: "bicep-curl",
    title: "Bicep Curl",
    category: "Strength",
    difficulty: "Beginner",
    estimatedCaloriesPerMinute: 4,
    recommendedDurationMinutes: 6,
    isTimeBased: false,
    aiTrackingType: "Elbow Angle & Shoulder Drift Detection",
    intensity: "Low",
    description:
      "Bicep curls isolate your biceps for direct strength and hypertrophy. FORMAI's AI tracks your elbow angle and actively detects shoulder swinging — the most common cheat that shifts load off your biceps and significantly increases injury risk.",
    targetMuscles: ["Biceps Brachii", "Brachialis", "Brachioradialis"],
    benefits: [
      "Directly isolates and builds bicep strength",
      "Improves elbow flexor strength for all pulling movements",
      "Builds arm definition and aesthetic development",
      "Foundational accessory exercise in any strength program",
    ],
    aiFormTips: [
      "Keep your elbows pinned to your sides — don't let them drift forward",
      "Curl all the way up until your forearm is fully vertical",
      "Lower slowly with full control through the entire range",
      "Don't swing your torso or shoulders to generate momentum",
      "Squeeze your bicep at the top for maximum contraction",
    ],
    commonMistakes: [
      "Swinging shoulders to lift heavier weight — removes bicep load",
      "Incomplete curl range — not reaching the full top position",
      "Elbows drifting forward as fatigue increases",
      "Dropping the weight quickly instead of a slow controlled descent",
      "Wrists curling inward — keep them straight and neutral",
    ],
    goalMessages: {
      fat_loss:
        "Pair curls with compound movements in circuits to keep heart rate elevated while training arms effectively.",
      muscle_gain:
        "Bicep curls are essential for arm hypertrophy. Full range of motion and progressive overload drive results.",
      endurance:
        "High-rep curls with lighter weight build bicep endurance and improve forearm grip strength over time.",
      general_fitness:
        "Strong biceps support all pulling exercises — rows, pull-ups, and carries — a key part of balanced training.",
    },
    levelNotes: {
      beginner:
        "Choose a weight where 10–12 reps is challenging but possible with perfect form. Never use momentum.",
      intermediate:
        "Progress weight weekly. Target 3–4 sets of 12–15 reps. Add hammer curls for brachialis development.",
      advanced:
        "Incline curls, concentration curls, and 21s are advanced techniques that maximize muscle fiber recruitment.",
    },
  },

  burpees: {
    id: "burpees",
    title: "Burpees",
    category: "Full Body",
    difficulty: "Advanced",
    estimatedCaloriesPerMinute: 12,
    recommendedDurationMinutes: 5,
    isTimeBased: false,
    aiTrackingType: "Full-Body State Tracking",
    intensity: "High",
    description:
      "Burpees are the ultimate full-body conditioning exercise — combining a squat, floor reach, plank, push, and explosive jump in one continuous movement. FORMAI's AI tracks your knee angle and hip extension through each phase, only counting reps after you've completed the full cycle back to standing.",
    targetMuscles: [
      "Quadriceps",
      "Glutes",
      "Hamstrings",
      "Chest",
      "Triceps",
      "Shoulders",
      "Core",
      "Cardiovascular System",
    ],
    benefits: [
      "Burns the highest calories per minute of any bodyweight exercise",
      "Trains strength, power, and cardiovascular capacity simultaneously",
      "Builds explosive full-body coordination and functional fitness",
      "Zero equipment — maximum intensity in minimum space",
    ],
    aiFormTips: [
      "Squat deep and place hands flat on the floor before kicking back",
      "Hold a rigid plank during the horizontal phase — don't let hips sag",
      "Jump feet back to your hands explosively before standing",
      "Fully extend at the top — stand tall and lock out your hips on every rep",
      "Land softly on the balls of your feet after the jump",
    ],
    commonMistakes: [
      "Shallow squat — hands never reach the floor properly",
      "Hips sagging in plank phase — losing core tension mid-rep",
      "Incomplete extension at the top — cutting the standing phase short",
      "Slow, disjointed movement — breaking the cycle into pauses",
      "Knees caving inward during the squat phase",
    ],
    goalMessages: {
      fat_loss:
        "Burpees deliver the highest calorie burn per minute of any bodyweight exercise — a cornerstone of any serious fat-loss program.",
      muscle_gain:
        "Use burpees as a metabolic finisher after strength work to elevate post-workout calorie burn without fatiguing prime movers.",
      endurance:
        "Burpees push your VO2 max and muscular endurance simultaneously — perfectly designed for your endurance goal.",
      general_fitness:
        "No single exercise builds functional fitness across more dimensions simultaneously. An elite full-body benchmark.",
    },
    levelNotes: {
      beginner:
        "Not recommended for beginners — build a squat and push-up base first. Step-back burpees (no jump) are a safer entry point.",
      intermediate:
        "Target 3 sets of 10–12 reps with 90-second rest. Focus on maintaining full range of motion as fatigue builds.",
      advanced:
        "Max-effort sets of 15–20 reps with 60-second rest. Add a push-up at the bottom for increased upper-body demand.",
    },
  },
};

export function getExerciseById(id: string): ExerciseDetailMetadata | null {
  return (EXERCISE_DETAIL_DATA as Record<string, ExerciseDetailMetadata>)[id] ?? null;
}

export function getPersonalizedRecommendation(
  exercise: ExerciseDetailMetadata,
  goal: FitnessGoal | null,
  level: FitnessLevel | null,
): { goalMessage: string; levelNote: string; headline: string } {
  const goalLabel: Record<FitnessGoal, string> = {
    fat_loss: "Fat Loss",
    muscle_gain: "Muscle Gain",
    endurance: "Endurance",
    general_fitness: "General Fitness",
  };

  const levelLabel: Record<FitnessLevel, string> = {
    beginner: "Beginner-Friendly",
    intermediate: "Intermediate Level",
    advanced: "Advanced Challenge",
  };

  const goalMessage = goal
    ? exercise.goalMessages[goal]
    : "Complete your fitness profile to unlock personalized exercise recommendations.";

  const levelNote = level
    ? exercise.levelNotes[level]
    : "Set your fitness level in your profile to see tailored coaching guidance.";

  const headline =
    goal && level
      ? `${levelLabel[level]} — Optimized for ${goalLabel[goal]}`
      : "Personalize your experience";

  return { goalMessage, levelNote, headline };
}
