const KEY = "locale";

/** Language picked in the switcher, kept in localStorage (never sent to any server). Only set on an explicit choice. */
export function getLocalePreference(): null | string {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function setLocalePreference(code: string) {
  try {
    localStorage.setItem(KEY, code);
  } catch {
    // Storage blocked (private mode, settings): the choice just isn't remembered.
  }
}
