import { useQuery } from "@tanstack/react-query";
import { apiClient } from "../lib/api";
import type { CoursesResponse } from "../types/course";

const getCourses = () => {
  return apiClient<CoursesResponse>("/api/courses");
};

export const useCourses = () => {
  return useQuery({
    queryKey: ["courses"],
    queryFn: getCourses,
    staleTime: 1000 * 60 * 5,
  });
};
