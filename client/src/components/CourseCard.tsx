import type { CourseSummary } from "../types/course";

const categoryStyles: Record<CourseSummary["category"], string> = {
  programming: "bg-indigo-50 text-indigo-800",
  design: "bg-rose-50 text-rose-800",
  business: "bg-amber-50 text-amber-800",
};
const formatRatings = (ratings: number, reviewCount: number) => {
  if (ratings === 0) {
    return "No ratings yet";
  } else {
    return `★ ${ratings} (${reviewCount} reviews)`;
  }
};

const formatPrice = (price: number) => {
  if (price === 0) {
    return "Free";
  } else {
    return `$${price.toFixed(2)}`;
  }
};

const CourseCard = ({ course }: { course: CourseSummary }) => {
  return (
    <article className="flex flex-col h-full gap-2 border border-gray-200 shadow-sm p-5 rounded-md bg-white">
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
      <p className="line-clamp-2 text-gray-500">{course.description}</p>
      <p className="text-gray-500 mt-auto">
        {formatRatings(course.avgRating, course.reviewCount)}
      </p>
    </article>
  );
};

export default CourseCard;
