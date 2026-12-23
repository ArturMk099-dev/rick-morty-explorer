import { Link, useSearchParams } from "react-router-dom";
function NotFoundPage() {
  const [searchParams] = useSearchParams();
  return (
    <main>
      <h1>404 — Not found</h1>
      <p>The page or character you are looking for could not be found.</p>
      <Link to={`/?${searchParams.toString()}`}>Back to list</Link>
    </main>
  );
}

export default NotFoundPage;
