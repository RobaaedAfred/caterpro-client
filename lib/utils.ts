import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
export const taka = (amount: number) => `৳${amount.toLocaleString("en-IN")}`;
export const label = (value: string) => value.replace("_", " ").replace(/^./, (c) => c.toUpperCase());
export const FOOD_CATEGORIES = ["Appetizer", "Main Course", "Dessert", "Beverage"];
