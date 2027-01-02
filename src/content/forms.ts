import { onContent } from "./live";

export type FormFieldType = "shortText" | "email" | "phone" | "longText" | "number" | "select" | "radio" | "checkbox" | "date";
export type FormField = { id: string; type: FormFieldType | string; label: string; name: string; placeholder?: string; help?: string; required?: boolean; width?: "half" | "full"; options?: string[]; min?: number; max?: number };
export type FormConfig = {
  id: string;
  key: string;
  name: string;
  usedFor?: string;
  active: boolean;
  updatedAt?: string;
  fields: FormField[];
  submitLabel?: string;
  successMessage?: string;
  notifyEmail?: string;
  /** At least one of these must be filled (e.g. ["email","phone"]). */
  requireOneOf?: string[];
};
export let forms: FormConfig[] = [];
onContent((b) => {
  forms = b.forms.forms as FormConfig[];
});
export const getForm = (key: string) => forms.find((f) => f.key === key);
