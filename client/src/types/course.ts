export interface CourseSummary {
  _id: string;
  title: string;
  description: string;
  category: "programming" | "design" | "business";
  price: number;
  avgRating: number;
  reviewCount: number;
}

export interface CoursesResponse {
  courses: CourseSummary[];
  page: number;
  totalPages: number;
  total: number;
}
