import { useCourses } from "../hooks/useCourses";
import CourseCard from "../components/CourseCard";

const Home = () => {
  const { data, isPending, isError } = useCourses();
  if (isPending) {
    return <p>Pending...</p>;
  }
  if (isError) {
    return <p>Error...</p>;
  }
  if (data.courses.length === 0) {
    return <p>Course catalogue is empty</p>;
  }
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-medium">Courses</h1>
      <div className="grid lg:grid-cols-3 sm:grid-cols-2 gap-4">
        {data.courses.map((course) => (
          <CourseCard key={course._id} course={course} />
        ))}
      </div>
    </div>
  );
};

export default Home;
