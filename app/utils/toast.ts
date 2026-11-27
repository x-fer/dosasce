import { createToastManager } from "reka-ui";

export type ToastVariant = "success" | "error" | "warning" | "info" | "loading";

export const toast = createToastManager();
