import { create } from 'zustand';
import type { CompanionStatus } from '@/types';

interface CompanionState {
  status: CompanionStatus;
  setStatus: (status: Partial<CompanionStatus>) => void;
  reset: () => void;
}

const initialStatus: CompanionStatus = {
  connected: false,
  digisparkDetected: false,
  flashing: false,
};

export const useCompanionStore = create<CompanionState>((set) => ({
  status: initialStatus,
  setStatus: (updates) =>
    set((state) => ({
      status: { ...state.status, ...updates },
    })),
  reset: () => set({ status: initialStatus }),
}));

