export type VoicePriority = 1 | 2 | 3 | 4;
export type VoiceCategory = "critical" | "transition" | "milestone" | "encouragement";

interface QueueEntry {
  text: string;
  priority: VoicePriority;
  category: VoiceCategory;
}

/** Same phrase won't repeat within this window. */
const TEXT_COOLDOWN_MS = 8000;

/**
 * Per-category rate limits:
 *  critical     — 6 s between any form corrections (prevents spam on shaky frames)
 *  transition   — 0   (exercise transitions always fire)
 *  milestone    — 0   (deduped by Set<number> in the caller, so cooldown not needed)
 *  encouragement— 20 s between general encouragement lines
 */
const CATEGORY_COOLDOWN_MS: Record<VoiceCategory, number> = {
  critical: 6000,
  transition: 0,
  milestone: 0,
  encouragement: 20000,
};

class VoiceCoachService {
  private readonly supported: boolean;
  private queue: QueueEntry[] = [];
  private speaking = false;
  private muted = false;
  private currentPriority: VoicePriority = 4;
  private textLastAt = new Map<string, number>();
  private categoryLastAt = new Map<string, number>();

  constructor() {
    this.supported =
      typeof window !== "undefined" && "speechSynthesis" in window;
    if (this.supported) {
      // Trigger async voice list loading (Chrome requires this call)
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {};
    }
  }

  get isSupported() {
    return this.supported;
  }

  get isMuted() {
    return this.muted;
  }

  setMuted(val: boolean) {
    this.muted = val;
    if (val && this.supported) {
      window.speechSynthesis.cancel();
      this.queue = [];
      this.speaking = false;
    }
  }

  /**
   * Must be called from a synchronous user-gesture handler (button click) to
   * satisfy iOS Safari's requirement that speech synthesis starts from a gesture.
   * Speaks a zero-volume placeholder that primes the audio context.
   */
  prime() {
    if (!this.supported) return;
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    u.rate = 10;
    window.speechSynthesis.speak(u);
  }

  /**
   * Request speech with priority and category.
   *
   * Priority 1 (critical) interrupts anything lower.
   * Priority 4 (encouragement) is dropped if something better is already speaking.
   * Same text is silenced for TEXT_COOLDOWN_MS after it last played.
   * Category cooldown provides coarser rate-limiting (e.g., no two form corrections within 6 s).
   */
  speak(
    text: string,
    priority: VoicePriority = 4,
    category: VoiceCategory = "encouragement",
  ) {
    if (!this.supported || this.muted) return;

    const now = Date.now();

    // Text-level cooldown
    if (now - (this.textLastAt.get(text) ?? 0) < TEXT_COOLDOWN_MS) return;

    // Category-level cooldown
    const catCooldown = CATEGORY_COOLDOWN_MS[category];
    if (catCooldown > 0 && now - (this.categoryLastAt.get(category) ?? 0) < catCooldown) return;

    // Prevent duplicate text in queue
    if (this.queue.some((q) => q.text === text)) return;

    if (this.speaking) {
      if (priority < this.currentPriority) {
        // Higher importance: cancel current and replace
        window.speechSynthesis.cancel();
        this.speaking = false;
        this.queue = [{ text, priority, category }];
        this.processQueue();
      } else if (priority <= 3 && this.queue.length < 2) {
        // Mid-priority: queue if there's room
        this.queue.push({ text, priority, category });
      }
      // Lower priority or full queue: drop silently
    } else {
      this.queue = [{ text, priority, category }];
      this.processQueue();
    }
  }

  /** Stop all speech immediately and clear the queue. */
  cancel() {
    if (!this.supported) return;
    window.speechSynthesis.cancel();
    this.queue = [];
    this.speaking = false;
  }

  private selectVoice(): SpeechSynthesisVoice | null {
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;

    // Preference: Google Neural/Premium > Google US > Google (any en) > Microsoft Neural US > en-US > en-*
    const tests: Array<(v: SpeechSynthesisVoice) => boolean> = [
      (v) =>
        v.lang.startsWith("en") &&
        v.name.includes("Google") &&
        (v.name.includes("Neural") || v.name.includes("Premium")),
      (v) => v.lang === "en-US" && v.name.includes("Google"),
      (v) => v.lang.startsWith("en") && v.name.includes("Google"),
      (v) =>
        v.lang === "en-US" &&
        v.name.includes("Microsoft") &&
        v.name.includes("Neural"),
      (v) => v.lang === "en-US",
      (v) => v.lang.startsWith("en"),
    ];

    for (const test of tests) {
      const match = voices.find(test);
      if (match) return match;
    }

    return voices[0] ?? null;
  }

  private processQueue() {
    if (this.speaking || this.queue.length === 0 || this.muted) return;

    const entry = this.queue.shift()!;
    const utterance = new SpeechSynthesisUtterance(entry.text);
    utterance.rate = 1.08; // slightly brisk — sounds confident, not robotic
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    const voice = this.selectVoice();
    if (voice) utterance.voice = voice;

    // Register cooldowns at actual speak time, not at enqueue time
    const now = Date.now();
    this.textLastAt.set(entry.text, now);
    this.categoryLastAt.set(entry.category, now);
    this.currentPriority = entry.priority;
    this.speaking = true;

    utterance.onend = () => {
      this.speaking = false;
      this.currentPriority = 4;
      setTimeout(() => this.processQueue(), 150);
    };

    utterance.onerror = () => {
      this.speaking = false;
      this.currentPriority = 4;
      setTimeout(() => this.processQueue(), 150);
    };

    window.speechSynthesis.speak(utterance);
  }
}

export const voiceCoach = new VoiceCoachService();
