import { ShortcutAction } from "@/types";

export const DEFAULT_SHORTCUT_ACTIONS: ShortcutAction[] = [
  {
    id: "toggle_dashboard",
    name: "Toggle Dashboard",
    description: "Open/Close the dashboard window",
    defaultKey: {
      macos: "cmd+alt+d",
      windows: "ctrl+alt+d",
      linux: "ctrl+alt+d",
    },
  },
  {
    id: "toggle_window",
    name: "Toggle Window",
    description: "Show/Hide the main window",
    defaultKey: {
      macos: "cmd+alt+backslash",
      windows: "ctrl+alt+backslash",
      linux: "ctrl+alt+backslash",
    },
  },
  {
    id: "focus_input",
    name: "Refocus Input Box",
    description: "Bring Pluely forward and place the cursor in the input area",
    defaultKey: {
      macos: "cmd+alt+i",
      windows: "ctrl+alt+i",
      linux: "ctrl+alt+i",
    },
  },
  {
    id: "move_window",
    name: "Move Window",
    description: "Move overlay with arrow keys (hold to move continuously)",
    defaultKey: {
      macos: "cmd+alt",
      windows: "ctrl+alt",
      linux: "ctrl+alt",
    },
  },
  {
    id: "system_audio",
    name: "System Audio",
    description: "Toggle system audio capture",
    defaultKey: {
      macos: "cmd+alt+m",
      windows: "ctrl+alt+m",
      linux: "ctrl+alt+m",
    },
  },
  {
    id: "audio_recording",
    name: "Voice Input",
    description: "Start voice recording",
    defaultKey: {
      macos: "cmd+alt+a",
      windows: "ctrl+alt+a",
      linux: "ctrl+alt+a",
    },
  },
  {
    id: "screenshot",
    name: "Screenshot",
    description: "Capture screenshot",
    defaultKey: {
      macos: "cmd+alt+s",
      windows: "ctrl+alt+s",
      linux: "ctrl+alt+s",
    },
  },
];
