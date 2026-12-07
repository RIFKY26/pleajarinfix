"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ACTIVITY_HISTORY, type ActivityHistory } from "./data";
import type { Difficulty } from "./gamification";

export type Theme = "light" | "dark" | "auto";
export type TextSize = "sm" | "md" | "lg";
export type HomeMode = "seimbang" | "fokus" | "eksplorasi";
export type ToastTone = "success" | "info" | "warning";

export type AdaptationSettings = {
  theme: boolean;
  layout: boolean;
  content: boolean;
  context: boolean;
};

export type AppSettings = {
  theme: Theme;
  textSize: TextSize;
  homeMode: HomeMode;
  adaptations: AdaptationSettings;
};

export type StudentProfile = {
  name: string;
  school: string;
  level: "SMP" | "SMA";
  grade: string;
  goal: string;
  interests: string[];
  habit: string;
  onboarded: boolean;
};

export type ActivityResult = {
  subjectSlug: string;
  subjectName: string;
  activity: string;
  difficulty: Difficulty;
  xp: number;
  accuracy: number;
  correct: number;
  total: number;
  minutes: number;
};

type PersistedState = {
  settings: AppSettings;
  profile: StudentProfile;
  xp: number;
  streak: number;
  todayMinutes: number;
  dailyGoal: number;
  completedActivities: number;
  subjectXp: Record<string, number>;
  joinedSubjects: string[];
  parentCode: string;
  history: ActivityHistory[];
};

type Toast = { id: number; message: string; tone: ToastTone };

type AppContextValue = {
  mounted: boolean;
  settings: AppSettings;
  profile: StudentProfile;
  xp: number;
  streak: number;
  todayMinutes: number;
  dailyGoal: number;
  completedActivities: number;
  subjectXp: Record<string, number>;
  joinedSubjects: string[];
  parentCode: string;
  history: ActivityHistory[];
  resolvedTheme: "light" | "dark";
  isNight: boolean;
  toast: Toast | null;
  setTheme: (theme: Theme) => void;
  setTextSize: (size: TextSize) => void;
  setHomeMode: (mode: HomeMode) => void;
  toggleAdaptation: (key: keyof AdaptationSettings) => void;
  setDailyGoal: (minutes: number) => void;
  resetSettings: () => void;
  completeOnboarding: (payload: {
    name: string;
    school: string;
    level: "SMP" | "SMA";
    grade: string;
    goal: string;
    interests: string[];
    habit: string;
    theme: Theme;
    textSize: TextSize;
    dailyGoal: number;
  }) => void;
  recordActivity: (result: ActivityResult) => void;
  joinSubject: (subject: string) => boolean;
  regenerateParentCode: () => void;
  notify: (message: string, tone?: ToastTone) => void;
  clearToast: () => void;
};

const DEFAULT_SETTINGS: AppSettings = {
  theme: "light",
  textSize: "md",
  homeMode: "seimbang",
  adaptations: { theme: true, layout: true, content: true, context: true },
};

const DEFAULT_PROFILE: StudentProfile = {
  name: "Raka Pratama",
  school: "SMAN 3 Bandung",
  level: "SMA",
  grade: "11",
  goal: "Persiapan ujian",
  interests: ["Matematika", "IPA", "Bahasa Inggris"],
  habit: "Malam di rumah",
  onboarded: true,
};

const DEFAULT_STATE: PersistedState = {
  settings: DEFAULT_SETTINGS,
  profile: DEFAULT_PROFILE,
  xp: 2280,
  streak: 6,
  todayMinutes: 12,
  dailyGoal: 15,
  completedActivities: 23,
  subjectXp: {
    matematika: 620,
    ipa: 380,
    "bahasa-inggris": 300,
    "bahasa-indonesia": 170,
    ips: 110,
    informatika: 60,
  },
  joinedSubjects: ["Matematika", "IPA"],
  parentCode: "RAKA-2X7K",
  history: ACTIVITY_HISTORY,
};

const STORAGE_KEY = "pelajarin:v1";

function isDarkHour(hour: number) {
  return hour >= 18 || hour < 6;
}

function resolveTheme(theme: Theme, contextAdaptation: boolean, hour: number): "light" | "dark" {
  if (theme === "light" || theme === "dark") return theme;
  return contextAdaptation && isDarkHour(hour) ? "dark" : "light";
}

function mergeState(raw: unknown): PersistedState {
  if (!raw || typeof raw !== "object") return DEFAULT_STATE;
  const value = raw as Partial<PersistedState>;
  return {
    ...DEFAULT_STATE,
    ...value,
    settings: {
      ...DEFAULT_SETTINGS,
      ...(value.settings ?? {}),
      adaptations: {
        ...DEFAULT_SETTINGS.adaptations,
        ...(value.settings?.adaptations ?? {}),
      },
    },
    profile: { ...DEFAULT_PROFILE, ...(value.profile ?? {}) },
    subjectXp: { ...DEFAULT_STATE.subjectXp, ...(value.subjectXp ?? {}) },
    history: Array.isArray(value.history) && value.history.length ? value.history : DEFAULT_STATE.history,
    joinedSubjects: Array.isArray(value.joinedSubjects) ? value.joinedSubjects : DEFAULT_STATE.joinedSubjects,
  };
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(DEFAULT_STATE);
  const [mounted, setMounted] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [hour, setHour] = useState(10);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setState(mergeState(JSON.parse(raw)));
    } catch {
      setState(DEFAULT_STATE);
    }
    setHour(new Date().getHours());
    setMounted(true);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota / privacy mode
    }
  }, [state, hydrated]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const resolved = resolveTheme(state.settings.theme, state.settings.adaptations.context, hour);
    document.documentElement.dataset.theme = resolved;
    document.documentElement.dataset.text = state.settings.textSize;
  }, [state.settings.theme, state.settings.textSize, state.settings.adaptations.context, hour]);

  const notify = useCallback((message: string, tone: ToastTone = "success") => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    const id = Date.now();
    setToast({ id, message, tone });
    toastTimer.current = setTimeout(() => setToast(null), 4200);
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((current) => ({
      ...current,
      settings: {
        ...current.settings,
        ...patch,
        adaptations: { ...current.settings.adaptations, ...(patch.adaptations ?? {}) },
      },
    }));
  }, []);

  const setTheme = useCallback(
    (theme: Theme) => updateSettings({ theme }),
    [updateSettings]
  );

  const setTextSize = useCallback(
    (textSize: TextSize) => updateSettings({ textSize }),
    [updateSettings]
  );

  const setHomeMode = useCallback(
    (homeMode: HomeMode) => updateSettings({ homeMode }),
    [updateSettings]
  );

  const toggleAdaptation = useCallback(
    (key: keyof AdaptationSettings) => {
      setState((current) => ({
        ...current,
        settings: {
          ...current.settings,
          adaptations: {
            ...current.settings.adaptations,
            [key]: !current.settings.adaptations[key],
          },
        },
      }));
    },
    []
  );

  const setDailyGoal = useCallback(
    (minutes: number) => {
      setState((current) => ({ ...current, dailyGoal: minutes }));
      notify(`Target harian diatur ke ${minutes} menit.`, "info");
    },
    [notify]
  );

  const resetSettings = useCallback(() => {
    setState((current) => ({ ...current, settings: DEFAULT_SETTINGS }));
    notify("Tampilan dikembalikan ke pengaturan awal.", "info");
  }, [notify]);

  const completeOnboarding = useCallback<AppContextValue["completeOnboarding"]>(
    (payload) => {
      setState((current) => ({
        ...current,
        profile: {
          name: payload.name || current.profile.name,
          school: payload.school || current.profile.school,
          level: payload.level,
          grade: payload.grade,
          goal: payload.goal,
          interests: payload.interests,
          habit: payload.habit,
          onboarded: true,
        },
        settings: {
          ...current.settings,
          theme: payload.theme,
          textSize: payload.textSize,
        },
        dailyGoal: payload.dailyGoal,
      }));
    },
    []
  );

  const recordActivity = useCallback<AppContextValue["recordActivity"]>(
    (result) => {
      const stamp = new Date();
      const hourLabel = `${String(stamp.getHours()).padStart(2, "0")}.${String(
        stamp.getMinutes()
      ).padStart(2, "0")}`;
      setState((current) => ({
        ...current,
        xp: current.xp + result.xp,
        streak: Math.max(current.streak, 1),
        todayMinutes: current.todayMinutes + result.minutes,
        completedActivities: current.completedActivities + 1,
        subjectXp: {
          ...current.subjectXp,
          [result.subjectSlug]: (current.subjectXp[result.subjectSlug] ?? 0) + result.xp,
        },
        history: [
          {
            id: `local-${stamp.getTime()}`,
            subject: result.subjectName,
            activity: result.activity,
            date: `Hari ini, ${hourLabel}`,
            xp: result.xp,
            accuracy: result.accuracy,
            difficulty: result.difficulty,
          },
          ...current.history,
        ].slice(0, 12),
      }));
    },
    []
  );

  const joinSubject = useCallback<AppContextValue["joinSubject"]>(
    (subject) => {
      if (state.joinedSubjects.includes(subject)) return false;
      setState((current) => ({
        ...current,
        joinedSubjects: [...current.joinedSubjects, subject],
      }));
      return true;
    },
    [state.joinedSubjects]
  );

  const regenerateParentCode = useCallback(() => {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let suffix = "";
    for (let i = 0; i < 4; i += 1) {
      suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    const firstName = state.profile.name.split(" ")[0].toUpperCase();
    setState((current) => ({ ...current, parentCode: `${firstName}-${suffix}` }));
    notify("Kode tautan orang tua baru dibuat. Kode lama tidak berlaku lagi.", "success");
  }, [notify, state.profile.name]);

  const clearToast = useCallback(() => setToast(null), []);

  const resolvedTheme = resolveTheme(
    state.settings.theme,
    state.settings.adaptations.context,
    hour
  );

  const value = useMemo<AppContextValue>(
    () => ({
      mounted,
      settings: state.settings,
      profile: state.profile,
      xp: state.xp,
      streak: state.streak,
      todayMinutes: state.todayMinutes,
      dailyGoal: state.dailyGoal,
      completedActivities: state.completedActivities,
      subjectXp: state.subjectXp,
      joinedSubjects: state.joinedSubjects,
      parentCode: state.parentCode,
      history: state.history,
      resolvedTheme,
      isNight: isDarkHour(hour),
      toast,
      setTheme,
      setTextSize,
      setHomeMode,
      toggleAdaptation,
      setDailyGoal,
      resetSettings,
      completeOnboarding,
      recordActivity,
      joinSubject,
      regenerateParentCode,
      notify,
      clearToast,
    }),
    [
      mounted,
      state,
      resolvedTheme,
      hour,
      toast,
      setTheme,
      setTextSize,
      setHomeMode,
      toggleAdaptation,
      setDailyGoal,
      resetSettings,
      completeOnboarding,
      recordActivity,
      joinSubject,
      regenerateParentCode,
      notify,
      clearToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
}

export { DEFAULT_SETTINGS };
