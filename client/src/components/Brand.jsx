import { Link } from "react-router-dom";

export default function Brand({ light = false, compact = false }) {
  return (
    <Link className={`brand ${light ? "brand-light" : ""} ${compact ? "brand-compact" : ""}`} to="/" aria-label="D.T.S Classes home">
      <img className="brand-logo" src="/assets/dts-saraswati-logo.webp" alt="D.T.S Classes Saraswati logo" />
      <span className="brand-copy"><strong>D.T.S Classes</strong><small>LEARN · GROW · SUCCEED</small></span>
    </Link>
  );
}
