// Core types for the Digispark IDE

export type EditorMode = 'nocode' | 'code';

export type BlockType =
  | 'text'
  | 'key'
  | 'keyCombo'
  | 'delay'
  | 'loop'
  | 'condition'
  | 'openApp'
  | 'writeFile'
  | 'openBrowser'
  | 'copyPaste'
  | 'customScript';

export interface Block {
  id: string;
  type: BlockType;
  label: string;
  config: Record<string, any>;
  order: number;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  blocks: Block[];
  code: string;
  createdAt: number;
  updatedAt: number;
}

export interface CompileJob {
  id: string;
  status: 'queued' | 'running' | 'success' | 'failed';
  code: string;
  hexUrl?: string;
  error?: string;
  createdAt: number;
}

export interface CompanionStatus {
  connected: boolean;
  digisparkDetected: boolean;
  flashing: boolean;
  error?: string;
}

export interface CodePreview {
  generatedCode: string;
  estimatedTime: number;
  actionCount: number;
  sequence: Block[];
}

