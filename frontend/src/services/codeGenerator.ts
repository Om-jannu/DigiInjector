import type { Block } from '@/types';

const DIGISPARK_TEMPLATE = `#include "DigiKeyboard.h"

void setup() {
  DigiKeyboard.delay(2000);
  // Generated code
  {CODE}
}

void loop() {
  // Empty loop
}
`;

export const codeGenerator = {
  generateFromBlocks(blocks: Block[]): string {
    const sortedBlocks = [...blocks].sort((a, b) => a.order - b.order);
    const codeLines: string[] = [];

    sortedBlocks.forEach((block) => {
      switch (block.type) {
        case 'text':
          codeLines.push(
            `DigiKeyboard.print("${block.config.text?.replace(/"/g, '\\"') || ''}");`
          );
          break;

        case 'key':
          codeLines.push(
            `DigiKeyboard.sendKeyStroke(${block.config.keyCode || 0});`
          );
          break;

        case 'keyCombo':
          const modifiers = block.config.modifiers || [];
          const key = block.config.key || 0;
          if (modifiers.length > 0) {
            codeLines.push(
              `DigiKeyboard.sendKeyStroke(${key}, ${modifiers.join(' | ')});`
            );
          } else {
            codeLines.push(`DigiKeyboard.sendKeyStroke(${key});`);
          }
          break;

        case 'delay':
          codeLines.push(`DigiKeyboard.delay(${block.config.duration || 1000});`);
          break;

        case 'loop':
          const loopBlocks = block.config.blocks || [];
          const loopCount = block.config.count || 1;
          codeLines.push(`for (int i = 0; i < ${loopCount}; i++) {`);
          loopBlocks.forEach((loopBlock: Block) => {
            // Recursively generate code for nested blocks
            const nestedCode = this.generateFromBlocks([loopBlock]);
            codeLines.push(
              nestedCode
                .split('\n')
                .map((line) => `  ${line}`)
                .join('\n')
            );
          });
          codeLines.push(`}`);
          break;

        case 'openApp':
          const appName = block.config.appName || '';
          if (block.config.os === 'windows') {
            codeLines.push(`DigiKeyboard.sendKeyStroke(KEY_R, MOD_GUI_LEFT);`);
            codeLines.push(`DigiKeyboard.delay(500);`);
            codeLines.push(`DigiKeyboard.print("${appName}");`);
            codeLines.push(`DigiKeyboard.sendKeyStroke(KEY_ENTER);`);
          } else if (block.config.os === 'mac') {
            codeLines.push(`DigiKeyboard.sendKeyStroke(KEY_SPACE, MOD_GUI_LEFT);`);
            codeLines.push(`DigiKeyboard.delay(500);`);
            codeLines.push(`DigiKeyboard.print("${appName}");`);
            codeLines.push(`DigiKeyboard.sendKeyStroke(KEY_ENTER);`);
          }
          break;

        case 'openBrowser':
          const url = block.config.url || '';
          codeLines.push(`DigiKeyboard.sendKeyStroke(KEY_R, MOD_GUI_LEFT);`);
          codeLines.push(`DigiKeyboard.delay(500);`);
          codeLines.push(`DigiKeyboard.print("${url}");`);
          codeLines.push(`DigiKeyboard.sendKeyStroke(KEY_ENTER);`);
          break;

        case 'copyPaste':
          if (block.config.operation === 'copy') {
            codeLines.push(`DigiKeyboard.sendKeyStroke(KEY_C, MOD_CONTROL_LEFT);`);
          } else if (block.config.operation === 'paste') {
            codeLines.push(`DigiKeyboard.sendKeyStroke(KEY_V, MOD_CONTROL_LEFT);`);
          }
          break;

        case 'customScript':
          codeLines.push(block.config.code || '');
          break;

        default:
          break;
      }
    });

    const generatedCode = codeLines.join('\n  ');
    return DIGISPARK_TEMPLATE.replace('{CODE}', generatedCode);
  },

  estimateExecutionTime(blocks: Block[]): number {
    let totalTime = 2000; // Initial delay
    blocks.forEach((block) => {
      if (block.type === 'delay') {
        totalTime += block.config.duration || 0;
      } else {
        totalTime += 100; // Default action time
      }
      if (block.type === 'loop') {
        const loopCount = block.config.count || 1;
        const loopTime = this.estimateExecutionTime(block.config.blocks || []);
        totalTime += loopTime * loopCount;
      }
    });
    return totalTime;
  },
};

