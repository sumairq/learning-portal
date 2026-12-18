export interface Course extends CourseSummary {
  instructor: { _id: string; name: string };
  lessons: Lesson[];
}

export interface Lesson {
  _id: string;
  title: string;
  videoUrl: string;
  order: number;
}

export interface CourseSummary {
  _id: string;
  title: string;
  description: string;
  category: "programming" | "design" | "business";
  price: number;
  avgRating: number;
  reviewCount: number;
}

export interface CourseListResponse {
  courses: CourseSummary[];
  page: number;
  totalPages: number;
  total: number;
}

export interface CourseDetailResponse {
  course: Course;
}
