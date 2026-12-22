export function read(key: string): string | null {
  try {
    return localStorage.getItem("tabstorm:v1:" + key);
  } catch {
    return null;
  }
}

export function save(key: string, value: string) {
  try {
    localStorage.setItem("tabstorm:v1:" + key, value);
    return true;
  } catch {
    return false;
  }
}
