/**
 * Key constants offered in the builder. Starts from the original CodeEditor.jsx list, limited to
 * names the vendored DigiKeyboard.h actually defines (tests/templates-hex.test.ts compiles every
 * one). The old list used names that never compiled; MOD_CTRL_* and KEY_LEFT are renamed to the
 * real MOD_CONTROL_* and KEY_ARROW_LEFT, the rest are removed.
 */
export const KEY_OPTIONS = [
  "KEY_A", "KEY_B", "KEY_C", "KEY_D",
  "KEY_E", "KEY_F", "KEY_G", "KEY_H",
  "KEY_I", "KEY_J", "KEY_K", "KEY_L",
  "KEY_M", "KEY_N", "KEY_O", "KEY_P",
  "KEY_Q", "KEY_R", "KEY_S", "KEY_T",
  "KEY_U", "KEY_V", "KEY_W", "KEY_X",
  "KEY_Y", "KEY_Z", "KEY_1", "KEY_2",
  "KEY_3", "KEY_4", "KEY_5", "KEY_6",
  "KEY_7", "KEY_8", "KEY_9", "KEY_0",
  "KEY_ENTER", "KEY_SPACE", "KEY_F1", "KEY_F2",
  "KEY_F3", "KEY_F4", "KEY_F5", "KEY_F6",
  "KEY_F7", "KEY_F8", "KEY_F9", "KEY_F10",
  "KEY_F11", "KEY_F12", "KEY_ARROW_LEFT",
] as const;

export const MOD_OPTIONS = [
  "MOD_CONTROL_LEFT", "MOD_SHIFT_LEFT", "MOD_ALT_LEFT", "MOD_GUI_LEFT",
  "MOD_CONTROL_RIGHT", "MOD_SHIFT_RIGHT", "MOD_ALT_RIGHT", "MOD_GUI_RIGHT",
] as const;
