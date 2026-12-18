import { Link, useParams } from "react-router-dom";
import { useCourse } from "../hooks/useCourse";
import {
  categoryStyles,
  formatPrice,
  formatRatings,
} from "../lib/course-display";
import BackButton from "../components/BackButton";
import { ApiError } from "../lib/api";

const CourseDetail = () => {
  const { id } = useParams();
  const { data, isPending, isError, error } = useCourse(id);

  if (!id) {
    return <p className="text-sm text-slate-500">Invalid course id</p>;
  }
  if (isPending) {
    return <p className="text-sm text-slate-500">Loading course...</p>;
  }
  if (isError) {
    const missing =
      error instanceof ApiError &&
      (error.status === 404 || error.status === 400);
    return (
      <div className="space-y-3">
        <p className="text-slate-600">
          {missing ? "Course not found" : "Something went wrong"}
        </p>
        <Link
          to="/"
          className="inline-block text-sm font-medium text-slate-900 underline underline-offset-4 hover:text-slate-600"
        >
          Back to courses
        </Link>
      </div>
    );
  }

  const { course } = data;
  const sortedLessons = [...course.lessons].sort((a, b) => a.order - b.order);

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <BackButton />

        <div className="flex items-center justify-between gap-4">
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${categoryStyles[course.category]}`}
          >
            {course.category}
          </span>
          <p className="text-xl font-medium tracking-tight text-slate-900">
            {formatPrice(course.price)}
          </p>
        </div>

        <h1 className="mt-4 text-3xl font-medium tracking-tight text-slate-900">
          {course.title}
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          by{" "}
          <span className="font-medium text-slate-700">
            {course.instructor.name}
          </span>{" "}
          · {formatRatings(course.avgRating, course.reviewCount)}
        </p>

        <p className="mt-4 max-w-2xl leading-relaxed text-slate-600">
          {course.description}
        </p>
      </div>

      <div className="border-t border-slate-200/80 pt-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-medium text-slate-900">
            Course Content
          </h2>
          <span className="text-sm text-slate-500">
            {course.lessons.length}{" "}
            {course.lessons.length === 1 ? "lesson" : "lessons"}
          </span>
        </div>

        <ol className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-white">
          {sortedLessons.map((lesson) => (
            <li
              key={lesson._id}
              className="flex items-center gap-3.5 px-4 py-3 text-sm text-slate-700"
            >
              <span className="w-5 shrink-0 font-mono text-xs text-slate-500">
                {String(lesson.order).padStart(2, "0")}
              </span>
              <span>{lesson.title}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
};

export default CourseDetail;
