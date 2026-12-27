const SEEN = "atlas-hello";

// Only until the tab closes. Some browsers refuse storage: then it may greet again.
export function hasSeenHello() {
  try {
    return sessionStorage.getItem(SEEN) !== null;
  } catch {
    return false;
  }
}

export function rememberHello() {
  try {
    sessionStorage.setItem(SEEN, "1");
  } catch {
    // Nothing to do
  }
}
