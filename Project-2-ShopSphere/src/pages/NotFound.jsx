
import { Link } from "react-router-dom";

function NotFound() {
  return (
    <main className="not-found-page">
      <div className="not-found-content">
        <h1>404</h1>
        <h2>Oops! Page Not Found</h2>
        <p>
          The page you are looking for doesn't exist
          or may have been moved.
        </p>

        <Link to="/" className="home-button">
          Back to Home
        </Link>
      </div>
    </main>
  );
}

export default NotFound;
