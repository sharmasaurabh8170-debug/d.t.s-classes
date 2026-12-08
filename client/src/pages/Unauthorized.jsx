
import { Link } from "react-router-dom";
export default function Unauthorized() {
  return <main className="simple-page container"><span className="eyebrow blue">ACCESS RESTRICTED</span><h1>You don't have permission to view this page.</h1><p>Please sign in with an account that has the required access.</p><Link className="button button-primary" to="/">Return to home</Link></main>;
}
