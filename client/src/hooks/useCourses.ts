import { useQuery } from "@tanstack/react-query";
import { apiClient } from "../lib/api";
import type { CourseListResponse } from "../types/course";

const getCourses = () => {
  return apiClient<CourseListResponse>("/api/courses");
};

export const useCourses = () => {
  return useQuery({
    queryKey: ["courses"],
    queryFn: getCourses,
    staleTime: 1000 * 60 * 5,
  });
};
