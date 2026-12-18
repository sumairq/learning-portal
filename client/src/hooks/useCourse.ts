import { useQuery, skipToken } from "@tanstack/react-query";
import { apiClient } from "../lib/api";
import type { CourseDetailResponse } from "../types/course";

const getCourse = (id: string) => {
  return apiClient<CourseDetailResponse>(`/api/courses/${id}`);
};

export const useCourse = (id: string | undefined) => {
  return useQuery({
    queryKey: ["courses", id],
    queryFn: id ? () => getCourse(id) : skipToken,
    staleTime: 1000 * 60 * 5,
  });
};
