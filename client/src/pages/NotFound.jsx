import { Link } from "react-router-dom";
import { ArrowLeft, Home, SearchX } from "lucide-react";
import Brand from "../components/Brand";
import "./NotFound.css";

export default function NotFound() {
  return (
    <main className="not-found-page">
      <header className="not-found-header">
        <Brand />
        <Link to="/" className="not-found-home-link"><Home size={16} /> Home</Link>
      </header>
      <section className="not-found-card" aria-labelledby="not-found-title">
        <div className="not-found-icon"><SearchX size={34} strokeWidth={1.7} /></div>
        <span className="not-found-code">ERROR 404</span>
        <h1 id="not-found-title">This page took a wrong turn.</h1>
        <p>The page you’re looking for may have moved, been removed, or never existed. Let’s get you back on track.</p>
        <div className="not-found-actions">
          <Link to="/" className="button button-primary"><Home size={16} /> Back to home</Link>
          <Link to="/courses" className="button button-outline"><ArrowLeft size={16} /> Explore courses</Link>
        </div>
        <small>D.T.S Classes · Learn · Grow · Succeed</small>
      </section>
    </main>
  );
}
