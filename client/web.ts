import { Platform } from "react-native";

type WebElement = {
  readonly isConnected: boolean;
  closest(selector: string): WebElement | null;
  querySelector(selector: string): WebElement | null;
  getClientRects(): { readonly length: number };
  click(): void;
};

type WebEvent = { readonly target: unknown };
type KeyEvent = WebEvent & {
  readonly key: string;
  readonly code: string;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
  readonly altKey: boolean;
  readonly shiftKey: boolean;
  readonly repeat: boolean;
  readonly isComposing: boolean;
  readonly defaultPrevented: boolean;
  preventDefault(): void;
  stopImmediatePropagation(): void;
};
type WebEvents = { keydown: KeyEvent; pointerdown: WebEvent; focusin: WebEvent };

declare const document: {
  readonly activeElement: unknown;
  querySelectorAll(selector: string): Iterable<WebElement>;
  addEventListener<K extends keyof WebEvents>(
    type: K,
    listener: (event: WebEvents[K]) => void,
    capture: boolean,
  ): void;
  removeEventListener<K extends keyof WebEvents>(
    type: K,
    listener: (event: WebEvents[K]) => void,
    capture: boolean,
  ): void;
};
declare const window: {
  localStorage: {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
  };
};

type Shortcut = {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  label: string;
};

const storageKey: string = "paseo-maximize-pane.shortcut.v1";
const defaultShortcut: string = "Ctrl+Shift+M";
const paneSelector: string = '[data-testid^="workspace-pane-"]';
const maximizeSelector: string = '[data-testid="workspace-maximize-pane"]';
const restoreSelector: string = '[data-testid="workspace-restore-pane"]';
const overlaySelector: string =
  '[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]';

function parseShortcut(input: string): Shortcut {
  const parts: string[] = input.toLowerCase().split("+").map((part: string): string => part.trim());
  const key: string = parts.pop() ?? "";
  const modifiers: Set<string> = new Set(parts);
  if (
    !/^(?:[a-z0-9]|enter|space|f(?:[1-9]|1[0-2]))$/.test(key) ||
    modifiers.size !== parts.length ||
    parts.some((part: string): boolean => !["ctrl", "meta", "alt", "shift"].includes(part)) ||
    !["ctrl", "meta", "alt"].some((part: string): boolean => modifiers.has(part))
  ) {
    throw new Error("Use Ctrl, Meta, or Alt with a key, for example Ctrl+Shift+M.");
  }
  const labels: string[] = ["Ctrl", "Meta", "Alt", "Shift"].filter(
    (modifier: string): boolean => modifiers.has(modifier.toLowerCase()),
  );
  labels.push(key.length === 1 ? key.toUpperCase() : key[0].toUpperCase() + key.slice(1));
  return {
    key: key === "space" ? " " : key,
    ctrlKey: modifiers.has("ctrl"),
    metaKey: modifiers.has("meta"),
    altKey: modifiers.has("alt"),
    shiftKey: modifiers.has("shift"),
    label: labels.join("+"),
  };
}

function isElement(value: unknown): value is WebElement {
  return typeof value === "object" && value !== null && "closest" in value;
}

function isVisible(element: WebElement): boolean {
  return element.isConnected && element.getClientRects().length > 0 &&
    !element.closest('[inert], [aria-hidden="true"]');
}

export function supportsShortcut(): boolean {
  return Platform.OS === "web";
}

export function getShortcut(): string {
  if (Platform.OS !== "web") return defaultShortcut;
  try {
    return parseShortcut(window.localStorage.getItem(storageKey) ?? defaultShortcut).label;
  } catch {
    return defaultShortcut;
  }
}

export function saveShortcut(input: string): string {
  if (Platform.OS !== "web") return defaultShortcut;
  const shortcut: Shortcut = parseShortcut(input);
  window.localStorage.setItem(storageKey, shortcut.label);
  return shortcut.label;
}

export function installShortcut(): () => void {
  if (Platform.OS !== "web") return (): void => {};
  let lastPane: WebElement | null = null;
  let shortcut: Shortcut = parseShortcut(getShortcut());

  const rememberPane = ({ target }: WebEvent): void => {
    const pane: WebElement | null = isElement(target) ? target.closest(paneSelector) : null;
    if (pane && isVisible(pane)) lastPane = pane;
  };
  const onKeyDown = (event: KeyEvent): void => {
    if (event.defaultPrevented || event.repeat || event.isComposing) return;
    if (!(event.ctrlKey || event.metaKey || event.altKey)) return;
    const saved: string = getShortcut();
    if (saved !== shortcut.label) shortcut = parseShortcut(saved);
    if (
      (event.key.toLowerCase() !== shortcut.key && event.code !== `Digit${shortcut.key}`) ||
      event.ctrlKey !== shortcut.ctrlKey || event.metaKey !== shortcut.metaKey ||
      event.altKey !== shortcut.altKey || event.shiftKey !== shortcut.shiftKey
    ) return;
    if ([...document.querySelectorAll(overlaySelector)].some(isVisible)) return;

    const active: unknown = document.activeElement;
    const focusedPane: WebElement | null = isElement(active) ? active.closest(paneSelector) : null;
    const pane: WebElement | null = focusedPane && isVisible(focusedPane) ? focusedPane : lastPane;
    const restores: WebElement[] = [...document.querySelectorAll(restoreSelector)].filter(isVisible);
    let button: WebElement | null = restores.length === 1 ? restores[0] : null;
    if (!button && pane && isVisible(pane)) button = pane.querySelector(maximizeSelector);
    if (!button || !isVisible(button) || button.closest('[disabled], [aria-disabled="true"]')) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    button.click();
  };
  document.addEventListener("pointerdown", rememberPane, true);
  document.addEventListener("focusin", rememberPane, true);
  document.addEventListener("keydown", onKeyDown, true);
  return (): void => {
    document.removeEventListener("pointerdown", rememberPane, true);
    document.removeEventListener("focusin", rememberPane, true);
    document.removeEventListener("keydown", onKeyDown, true);
    lastPane = null;
  };
}
