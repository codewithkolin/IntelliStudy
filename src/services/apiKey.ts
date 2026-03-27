const STORAGE_KEY = "intellistudy_gemini_api_key";

export function getStoredApiKey() {
  return localStorage.getItem(STORAGE_KEY) ?? "";
}

export function setStoredApiKey(value: string) {
  localStorage.setItem(STORAGE_KEY, value.trim());
}

export function clearStoredApiKey() {
  localStorage.removeItem(STORAGE_KEY);
}
