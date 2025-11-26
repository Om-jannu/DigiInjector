// Service to parse Arduino code and convert to blocks

import type { Block } from '@/types';
import { BLOCK_TEMPLATES } from '@/lib/blockTemplates';

export const codeParser = {
  parseToBlocks(code: string): Block[] {
    const blocks: Block[] = [];
    const lines = code.split('\n');

    let blockId = 0;
    let inSetup = false;
    let braceCount = 0;
    let foundInitialDelay = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      // Detect setup() function
      if (line.includes('void setup()')) {
        inSetup = true;
        continue;
      }

      // Track braces
      if (inSetup) {
        braceCount += (line.match(/{/g) || []).length;
        braceCount -= (line.match(/}/g) || []).length;

        if (braceCount <= 0 && line.includes('}')) {
          inSetup = false;
          break;
        }

        // Skip the initial delay(2000) - it's boilerplate
        const delayMatch = line.match(/DigiKeyboard\.delay\((\d+)\)/);
        if (delayMatch && !foundInitialDelay) {
          foundInitialDelay = true;
          continue; // Skip the first delay as it's boilerplate
        }

        // Parse DigiKeyboard.print
        const printMatch = line.match(/DigiKeyboard\.print\(["']([^"']+)["']\)/);
        if (printMatch) {
          const text = printMatch[1];
          const template = BLOCK_TEMPLATES.find((t) => t.type === 'text');
          if (template) {
            blocks.push({
              id: `block-${blockId++}`,
              type: 'text',
              label: template.label,
              config: { text },
              order: blockId,
            });
          }
          continue;
        }

        // Parse DigiKeyboard.delay (after initial delay)
        if (delayMatch && foundInitialDelay) {
          const duration = parseInt(delayMatch[1]);
          const template = BLOCK_TEMPLATES.find((t) => t.type === 'delay');
          if (template) {
            blocks.push({
              id: `block-${blockId++}`,
              type: 'delay',
              label: template.label,
              config: { duration },
              order: blockId,
            });
          }
          continue;
        }

        // Parse DigiKeyboard.sendKeyStroke
        const keyStrokeMatch = line.match(/DigiKeyboard\.sendKeyStroke\(([^)]+)\)/);
        if (keyStrokeMatch) {
          const params = keyStrokeMatch[1];
          const template = BLOCK_TEMPLATES.find((t) => t.type === 'key');
          if (template) {
            const keyCodeMatch = params.match(/(\d+)/);
            const keyCode = keyCodeMatch ? parseInt(keyCodeMatch[1]) : 0;
            blocks.push({
              id: `block-${blockId++}`,
              type: 'key',
              label: template.label,
              config: { keyCode },
              order: blockId,
            });
          }
          continue;
        }
      }
    }

    return blocks;
  },
};

