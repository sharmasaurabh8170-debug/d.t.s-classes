import { Link } from "react-router-dom";
import Brand from "../../components/Brand";

export default function InfoPage({ title, description }) {
  const isContact = title.toLowerCase().includes("contact");
  return (
    <div className="public-site">
      <header className="public-nav container">
        <Brand />
        <Link className="button button-primary button-small" to="/">Back to home</Link>
      </header>
      <main className="simple-page container">
        <span className="eyebrow blue">D.T.S CLASSES</span>
        <h1>{title}</h1>
        <p>{description}</p>
        <Link className="button button-primary" to={isContact ? "/#admission" : "/register"}>
          {isContact ? "Go to admission enquiry" : "Enquire about admissions"}
        </Link>
      </main>
    </div>
  );
}
