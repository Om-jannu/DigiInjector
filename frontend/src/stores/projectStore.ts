import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Project, Block } from '@/types';
import { BOILERPLATE_CODE } from '@/lib/codeTemplates';
import { codeGenerator } from '@/services/codeGenerator';
import { codeParser } from '@/services/codeParser';

interface ProjectState {
  currentProject: Project | null;
  projects: Project[];
  setCurrentProject: (project: Project | null) => void;
  createProject: (name: string) => void;
  updateProject: (updates: Partial<Project>) => void;
  addBlock: (block: Block) => void;
  removeBlock: (blockId: string) => void;
  updateBlock: (blockId: string, updates: Partial<Block>) => void;
  reorderBlocks: (blocks: Block[]) => void;
  setCode: (code: string) => void;
  setBlocks: (blocks: Block[]) => void;
  syncCodeFromBlocks: () => void;
  syncBlocksFromCode: () => void;
  loadProject: (projectId: string) => void;
  deleteProject: (projectId: string) => void;
  exportProject: () => string;
  importProject: (json: string) => void;
}

export const useProjectStore = create<ProjectState>()(
  persist(
    (set, get) => ({
      currentProject: null,
      projects: [],

      setCurrentProject: (project) => set({ currentProject: project }),

      createProject: (name) => {
        const newProject: Project = {
          id: `project-${Date.now()}`,
          name,
          blocks: [],
          code: BOILERPLATE_CODE,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        set((state) => ({
          projects: [...state.projects, newProject],
          currentProject: newProject,
        }));
      },

      updateProject: (updates) =>
        set((state) => {
          if (!state.currentProject) return state;
          const updated = {
            ...state.currentProject,
            ...updates,
            updatedAt: Date.now(),
          };
          return {
            currentProject: updated,
            projects: state.projects.map((p) =>
              p.id === updated.id ? updated : p
            ),
          };
        }),

      addBlock: (block) =>
        set((state) => {
          if (!state.currentProject) return state;
          const blocks = [...state.currentProject.blocks, block];
          return {
            currentProject: {
              ...state.currentProject,
              blocks,
              updatedAt: Date.now(),
            },
          };
        }),

      removeBlock: (blockId) =>
        set((state) => {
          if (!state.currentProject) return state;
          const blocks = state.currentProject.blocks.filter(
            (b) => b.id !== blockId
          );
          return {
            currentProject: {
              ...state.currentProject,
              blocks,
              updatedAt: Date.now(),
            },
          };
        }),

      updateBlock: (blockId, updates) =>
        set((state) => {
          if (!state.currentProject) return state;
          const blocks = state.currentProject.blocks.map((b) =>
            b.id === blockId ? { ...b, ...updates } : b
          );
          return {
            currentProject: {
              ...state.currentProject,
              blocks,
              updatedAt: Date.now(),
            },
          };
        }),

      reorderBlocks: (blocks) =>
        set((state) => {
          if (!state.currentProject) return state;
          return {
            currentProject: {
              ...state.currentProject,
              blocks,
              updatedAt: Date.now(),
            },
          };
        }),

      setCode: (code) =>
        set((state) => {
          if (!state.currentProject) return state;
          return {
            currentProject: {
              ...state.currentProject,
              code,
              updatedAt: Date.now(),
            },
          };
        }),

      setBlocks: (blocks) =>
        set((state) => {
          if (!state.currentProject) return state;
          return {
            currentProject: {
              ...state.currentProject,
              blocks,
              updatedAt: Date.now(),
            },
          };
        }),

      syncCodeFromBlocks: () => {
        const state = get();
        if (!state.currentProject) return;
        const generatedCode = codeGenerator.generateFromBlocks(state.currentProject.blocks);
        set({
          currentProject: {
            ...state.currentProject,
            code: generatedCode,
            updatedAt: Date.now(),
          },
          projects: state.projects.map((p) =>
            p.id === state.currentProject!.id
              ? { ...state.currentProject!, code: generatedCode, updatedAt: Date.now() }
              : p
          ),
        });
      },

      syncBlocksFromCode: () => {
        const state = get();
        if (!state.currentProject) return;
        const parsedBlocks = codeParser.parseToBlocks(state.currentProject.code);
        set({
          currentProject: {
            ...state.currentProject,
            blocks: parsedBlocks.length > 0 ? parsedBlocks : state.currentProject.blocks,
            updatedAt: Date.now(),
          },
          projects: state.projects.map((p) =>
            p.id === state.currentProject!.id
              ? {
                  ...state.currentProject!,
                  blocks: parsedBlocks.length > 0 ? parsedBlocks : state.currentProject!.blocks,
                  updatedAt: Date.now(),
                }
              : p
          ),
        });
      },

      loadProject: (projectId) =>
        set((state) => {
          const project = state.projects.find((p) => p.id === projectId);
          if (project) {
            return { currentProject: project };
          }
          return state;
        }),

      deleteProject: (projectId) =>
        set((state) => ({
          projects: state.projects.filter((p) => p.id !== projectId),
          currentProject:
            state.currentProject?.id === projectId
              ? null
              : state.currentProject,
        })),

      exportProject: () => {
        const project = get().currentProject;
        return JSON.stringify(project, null, 2);
      },

      importProject: (json) => {
        try {
          const project = JSON.parse(json) as Project;
          set((state) => ({
            projects: [...state.projects, project],
            currentProject: project,
          }));
        } catch (error) {
          console.error('Failed to import project:', error);
        }
      },
    }),
    {
      name: 'digispark-projects',
      storage: createJSONStorage(() => localStorage),
    }
  )
);

