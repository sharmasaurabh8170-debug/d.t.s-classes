
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, UserPlus } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Brand from "../../components/Brand";

const classes = [
  "Nursery", "LKG", "UKG",
  "Class 1", "Class 2", "Class 3",
  "Class 4", "Class 5", "Class 6",
  "Class 7", "Class 8", "Class 9",
  "Class 10", "Class 11", "Class 12",
  "CUET"
];

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    className: "Class 1",
    academicYear: "2026-2027"
  });

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value
    });
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      await register(form);
      window.dispatchEvent(new CustomEvent("dts:toast", { detail: { type: "success", message: "Your student account has been created successfully." } }));
      navigate("/student/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to create your account."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-aside">
        <Brand light />

        <div>
          <span className="eyebrow">START LEARNING</span>
          <h1>Every great journey begins with a first step.</h1>
          <p>
            Create your student account and start your learning
            journey with D.T.S Classes.
          </p>
        </div>

        <span className="auth-aside-foot">
          STUDENT REGISTRATION
        </span>
      </div>

      <div className="auth-main">
        <Link className="back-home" to="/">
          <ArrowLeft size={16} />
          Back to website
        </Link>

        <form className="auth-card" onSubmit={submit}>
          <div className="auth-symbol">
            <UserPlus />
          </div>

          <span className="eyebrow blue">STUDENT ACCOUNT</span>
          <h2>Create account</h2>

          <p className="muted">
            Register using your details. Choose your own password
            and log in immediately after registration.
          </p>

          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}

          <label>
            Full name
            <input
              name="name"
              required
              minLength="2"
              maxLength="100"
              value={form.name}
              onChange={handleChange}
              placeholder="Your full name"
            />
          </label>

          <label>
            Email address
            <input
              name="email"
              type="email"
              required
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
            />
          </label>

          <label>
            Mobile number <span className="optional">(optional)</span>
            <input
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="+91"
            />
          </label>

          <label>
            Class / Course
            <select
              name="className"
              value={form.className}
              onChange={handleChange}
              required
            >
              {classes.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label>
            Academic Year
            <input
              name="academicYear"
              value={form.academicYear}
              onChange={handleChange}
              required
              placeholder="2026-2027"
            />
          </label>

          <label>
            Password
            <input
              name="password"
              type="password"
              required
              minLength="8"
              maxLength="72"
              value={form.password}
              onChange={handleChange}
              placeholder="At least 8 characters"
            />
          </label>

          <button
            className="button button-primary button-full"
            disabled={busy}
          >
            {busy ? "Creating account..." : "Create student account"}
          </button>

          <p className="auth-switch">
            Already registered? <Link to="/login">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}