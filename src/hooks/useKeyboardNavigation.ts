import { useEffect, useCallback, useRef } from 'react';

interface UseKeyboardNavigationOptions {
  onEnter?: () => void;
  onEscape?: () => void;
  onArrowUp?: () => void;
  onArrowDown?: () => void;
  onArrowLeft?: () => void;
  onArrowRight?: () => void;
  onTab?: (event: KeyboardEvent) => void;
  enabled?: boolean;
  preventDefault?: boolean;
}

/**
 * Custom hook for handling keyboard navigation and shortcuts
 * Provides accessible keyboard interactions for components
 */
export const useKeyboardNavigation = ({
  onEnter,
  onEscape,
  onArrowUp,
  onArrowDown,
  onArrowLeft,
  onArrowRight,
  onTab,
  enabled = true,
  preventDefault = true
}: UseKeyboardNavigationOptions = {}) => {
  const handlersRef = useRef({
    onEnter,
    onEscape,
    onArrowUp,
    onArrowDown,
    onArrowLeft,
    onArrowRight,
    onTab
  });

  // Update handlers ref when props change
  handlersRef.current = {
    onEnter,
    onEscape,
    onArrowUp,
    onArrowDown,
    onArrowLeft,
    onArrowRight,
    onTab
  };

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!enabled) return;

    const { key } = event;
    const handlers = handlersRef.current;

    switch (key) {
      case 'Enter':
        if (handlers.onEnter) {
          if (preventDefault) event.preventDefault();
          handlers.onEnter();
        }
        break;

      case 'Escape':
        if (handlers.onEscape) {
          if (preventDefault) event.preventDefault();
          handlers.onEscape();
        }
        break;

      case 'ArrowUp':
        if (handlers.onArrowUp) {
          if (preventDefault) event.preventDefault();
          handlers.onArrowUp();
        }
        break;

      case 'ArrowDown':
        if (handlers.onArrowDown) {
          if (preventDefault) event.preventDefault();
          handlers.onArrowDown();
        }
        break;

      case 'ArrowLeft':
        if (handlers.onArrowLeft) {
          if (preventDefault) event.preventDefault();
          handlers.onArrowLeft();
        }
        break;

      case 'ArrowRight':
        if (handlers.onArrowRight) {
          if (preventDefault) event.preventDefault();
          handlers.onArrowRight();
        }
        break;

      case 'Tab':
        if (handlers.onTab) {
          handlers.onTab(event);
        }
        break;
    }
  }, [enabled, preventDefault]);

  useEffect(() => {
    if (!enabled) return;

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown, enabled]);

  return {
    handleKeyDown
  };
};

/**
 * Hook for managing focus within a container (focus trap)
 * Useful for modals, dropdowns, and other overlay components
 */
export const useFocusTrap = (containerRef: React.RefObject<HTMLElement>, enabled = true) => {
  useEffect(() => {
    if (!enabled || !containerRef.current) return;

    const container = containerRef.current;
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

    const handleTabKey = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;

      if (event.shiftKey) {
        // Shift + Tab
        if (document.activeElement === firstElement) {
          event.preventDefault();
          lastElement?.focus();
        }
      } else {
        // Tab
        if (document.activeElement === lastElement) {
          event.preventDefault();
          firstElement?.focus();
        }
      }
    };

    // Focus the first element when trap is enabled
    firstElement?.focus();

    container.addEventListener('keydown', handleTabKey);
    return () => container.removeEventListener('keydown', handleTabKey);
  }, [containerRef, enabled]);
};

/**
 * Hook for managing focus restoration
 * Saves the currently focused element and restores it later
 */
export const useFocusRestore = (shouldRestore = true) => {
  const previousActiveElement = useRef<HTMLElement | null>(null);

  const saveFocus = useCallback(() => {
    previousActiveElement.current = document.activeElement as HTMLElement;
  }, []);

  const restoreFocus = useCallback(() => {
    if (shouldRestore && previousActiveElement.current) {
      previousActiveElement.current.focus();
      previousActiveElement.current = null;
    }
  }, [shouldRestore]);

  return { saveFocus, restoreFocus };
};