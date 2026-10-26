import { Link } from "react-router-dom";

function NotFound() {
  return (
    <main>
      <h1>404 - Page Not Found</h1>
      <p>The page you requested does not exist.</p>
      <Link to="/">Go to Home</Link>
    </main>
  );
}

export default NotFound;