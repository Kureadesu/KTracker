// src/services/toast.ts
import { ToastAndroid, Platform, Alert } from "react-native";

type ToastType = "success" | "error" | "info";

// ── Internal dispatcher ───────────────────────────────────────────────────────
// On Android we use the native ToastAndroid. On iOS there is no built-in toast,
// so we fall back to a short non-blocking Alert. If you later add a library like
// react-native-toast-message or burnt, swap the _showToast body and everything
// above it stays the same.

function _showToast(type: ToastType, title: string, message?: string) {
  if (Platform.OS === "android") {
    const text = message ? `${title}: ${message}` : title;
    ToastAndroid.showWithGravity(text, ToastAndroid.SHORT, ToastAndroid.BOTTOM);
  } else {
    // iOS fallback — non-blocking, auto-dismissed by tapping OK.
    // Replace this with a proper toast library for production iOS.
    Alert.alert(title, message);
  }
}

// ── Public API ────────────────────────────────────────────────────────────────

/** Green / positive confirmation (e.g. "Clocked In", "Note Saved") */
export function showSuccess(title: string, message?: string) {
  _showToast("success", title, message);
}

/** Red / failure feedback (e.g. "Export Failed", "Clock Out Failed") */
export function showError(title: string, message?: string) {
  _showToast("error", title, message);
}

/** Neutral / informational (e.g. "Break Started", "No Breaks Left") */
export function showInfo(title: string, message?: string) {
  _showToast("info", title, message);
}
