import type { CourseSummary } from "../types/course";
import {
  formatPrice,
  formatRatings,
  categoryStyles,
} from "../lib/course-display";

const CourseCard = ({ course }: { course: CourseSummary }) => {
  return (
    <article className="flex flex-col h-full gap-2 border border-slate-200 shadow-sm hover:shadow-md transition p-5 rounded-md bg-white">
      <div className="flex justify-between gap-4">
        <span
          className={`text-sm capitalize rounded-2xl px-2.5 py-1 ${categoryStyles[course.category]}`}
        >
          {course.category}
        </span>{" "}
        <span className="text-black font-medium">
          {formatPrice(course.price)}
        </span>
      </div>
      <h3 className="text-lg font-medium line-clamp-2">{course.title}</h3>
      <p className="line-clamp-2 text-slate-500">{course.description}</p>
      <p className="text-slate-500 mt-auto">
        {formatRatings(course.avgRating, course.reviewCount)}
      </p>
    </article>
  );
};

export default CourseCard;
