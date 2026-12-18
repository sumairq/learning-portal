import type { CourseSummary } from "../types/course";

export const categoryStyles: Record<CourseSummary["category"], string> = {
  programming: "bg-indigo-50 text-indigo-800",
  design: "bg-rose-50 text-rose-800",
  business: "bg-amber-50 text-amber-800",
};
export const formatRatings = (ratings: number, reviewCount: number) => {
  if (ratings === 0) {
    return "No ratings yet";
  } else {
    return `★ ${ratings} (${reviewCount} reviews)`;
  }
};

export const formatPrice = (price: number) => {
  if (price === 0) {
    return "Free";
  } else {
    return `$${price.toFixed(2)}`;
  }
};
