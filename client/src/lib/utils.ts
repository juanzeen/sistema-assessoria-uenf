import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function isJson(str: string) {
  try {
    JSON.parse(str)
    return true
  } catch {
    return false
  }
}
