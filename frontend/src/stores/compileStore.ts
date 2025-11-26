import { create } from 'zustand';
import type { CompileJob } from '@/types';

interface CompileState {
  currentJob: CompileJob | null;
  setJob: (job: CompileJob | null) => void;
  updateJobStatus: (status: CompileJob['status'], hexUrl?: string, error?: string) => void;
}

export const useCompileStore = create<CompileState>((set) => ({
  currentJob: null,
  setJob: (job) => set({ currentJob: job }),
  updateJobStatus: (status, hexUrl, error) =>
    set((state) => ({
      currentJob: state.currentJob
        ? {
            ...state.currentJob,
            status,
            hexUrl,
            error,
          }
        : null,
    })),
}));

