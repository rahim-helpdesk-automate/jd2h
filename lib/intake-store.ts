"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface IntakeState {
  sessionId: string | null;
  currentStep: number;
  answers: Record<string, string | string[] | number>;
  setSessionId: (id: string) => void;
  setStep: (step: number) => void;
  setAnswer: (questionId: string, value: string | string[] | number) => void;
  reset: () => void;
}

export const useIntakeStore = create<IntakeState>()(
  persist(
    (set) => ({
      sessionId: null,
      currentStep: 1,
      answers: {},
      setSessionId: (id) => set({ sessionId: id }),
      setStep: (step) => set({ currentStep: step }),
      setAnswer: (questionId, value) =>
        set((state) => ({ answers: { ...state.answers, [questionId]: value } })),
      reset: () => set({ sessionId: null, currentStep: 1, answers: {} }),
    }),
    { name: "jd2h-intake" }
  )
);
