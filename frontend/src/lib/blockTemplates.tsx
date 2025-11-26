import { Keyboard, Clock, Repeat, FileText, Globe, Copy, Code2, MousePointerClick } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { BlockType } from '@/types';

export interface BlockTemplate {
  type: BlockType;
  label: string;
  description?: string;
  icon?: LucideIcon;
  defaultConfig: Record<string, any>;
}

export const BLOCK_TEMPLATES: BlockTemplate[] = [
  {
    type: 'text',
    label: 'Type Text',
    description: 'Type a string of text',
    icon: Keyboard,
    defaultConfig: { text: '' },
  },
  {
    type: 'key',
    label: 'Press Key',
    description: 'Press a single key',
    icon: MousePointerClick,
    defaultConfig: { keyCode: 0 },
  },
  {
    type: 'keyCombo',
    label: 'Key Combination',
    description: 'Press multiple keys together',
    icon: Keyboard,
    defaultConfig: { key: 0, modifiers: [] },
  },
  {
    type: 'delay',
    label: 'Delay',
    description: 'Wait for a specified time',
    icon: Clock,
    defaultConfig: { duration: 1000 },
  },
  {
    type: 'loop',
    label: 'Loop',
    description: 'Repeat actions multiple times',
    icon: Repeat,
    defaultConfig: { count: 1, blocks: [] },
  },
  {
    type: 'openApp',
    label: 'Open Application',
    description: 'Launch an application',
    icon: FileText,
    defaultConfig: { appName: '', os: 'windows' },
  },
  {
    type: 'openBrowser',
    label: 'Open Browser',
    description: 'Navigate to a URL',
    icon: Globe,
    defaultConfig: { url: '' },
  },
  {
    type: 'copyPaste',
    label: 'Copy/Paste',
    description: 'Copy or paste text',
    icon: Copy,
    defaultConfig: { operation: 'paste', text: '' },
  },
  {
    type: 'customScript',
    label: 'Custom Script',
    description: 'Add custom Arduino code',
    icon: Code2,
    defaultConfig: { code: '' },
  },
];

