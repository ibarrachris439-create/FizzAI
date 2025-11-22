import { useEffect } from 'react';

export interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  meta?: boolean;
  callback: () => void;
  description: string;
}

export function useKeyboardShortcuts(shortcuts: KeyboardShortcut[], enabled = true) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      for (const shortcut of shortcuts) {
        const ctrlMatch = shortcut.ctrl === undefined || shortcut.ctrl === (event.ctrlKey || event.metaKey);
        const shiftMatch = shortcut.shift === undefined || shortcut.shift === event.shiftKey;
        const altMatch = shortcut.alt === undefined || shortcut.alt === event.altKey;
        const metaMatch = shortcut.meta === undefined || shortcut.meta === event.metaKey;
        const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase();

        if (ctrlMatch && shiftMatch && altMatch && metaMatch && keyMatch) {
          // Don't trigger if user is typing in an input/textarea (unless it's Escape)
          const target = event.target as HTMLElement;
          const isInputField = target.tagName === 'INPUT' || 
                              target.tagName === 'TEXTAREA' || 
                              target.isContentEditable;
          
          if (event.key !== 'Escape' && isInputField) {
            continue;
          }

          event.preventDefault();
          shortcut.callback();
          break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcuts, enabled]);
}

export const KEYBOARD_SHORTCUTS_LIST: Array<{ keys: string; description: string }> = [
  { keys: 'Ctrl+K', description: 'Search conversations' },
  { keys: 'Ctrl+N', description: 'New conversation' },
  { keys: 'Ctrl+/', description: 'Focus message input' },
  { keys: 'Ctrl+Shift+C', description: 'Copy entire conversation' },
  { keys: 'Ctrl+Shift+D', description: 'Start AI debate' },
  { keys: 'Ctrl+Shift+P', description: 'Change AI persona' },
  { keys: 'Ctrl+Shift+A', description: 'View analytics' },
  { keys: 'Ctrl+Shift+T', description: 'Open prompt templates' },
  { keys: 'Escape', description: 'Close dialogs' },
];
