
import { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import "./App.css";
import jsPDF from "jspdf";
import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell,
} from "recharts";

const fadeUp = (delay = 0) => ({
  initial: { y: 30, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
});

function Logo({ size = "sm" }) {
  const isLg = size === "lg";
  return (
    <div className={`logo logo--${size}`}>
      <div className="logo-icon"><span>N›</span></div>
      <div className="logo-text">
        <span className="logo-name">NextHire</span>
        <span className="logo-tag">AI Platform</span>
      </div>
    </div>
  );
}
 
function ScoreRing({ value = 0, color = "#00d4ff", size = 144 }) {
  const r = 54, cx = size / 2, cy = size / 2;
  const circ = 2 * Math.PI * r;
  const dash  = (value / 100) * circ;
  return (
    <svg width={size} height={size} style={{ display: "block", margin: "0 auto" }}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={8} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={8}
        strokeDasharray={`${dash} ${circ - dash}`} strokeLinecap="round"
        transform={`rotate(-90 ${cx} ${cy})`}
        style={{ filter: `drop-shadow(0 0 10px ${color}88)`, transition: "stroke-dasharray 0.9s ease" }}
      />
      <text x={cx} y={cy - 6} textAnchor="middle" dominantBaseline="middle" style={{ fontSize: 32, fontWeight: 900, fill: color }}>
        {value}%
      </text>
      <text x={cx} y={cy + 16} textAnchor="middle" dominantBaseline="middle" style={{ fontSize: 10, fill: "#7e9abd", letterSpacing: "1.2px" }}>
        ATS SCORE
      </text>
    </svg>
  );
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "rgba(2,10,20,0.97)",
      border: "1px solid rgba(0,212,255,0.2)",
      borderRadius: 12, padding: "10px 18px",
      fontFamily: "'Manrope',sans-serif",
    }}>
      <p style={{ margin: "0 0 2px", fontSize: 10, color: "#7e9abd", textTransform: "uppercase", letterSpacing: "1.5px" }}>{label}</p>
      <p style={{ margin: 0, fontSize: 32, fontWeight: 900, color: "#00d4ff", fontFamily: "'Urbanist',sans-serif", lineHeight: 1 }}>
        {payload[0].value}<span style={{ fontSize: 14, color: "#7e9abd" }}>%</span>
      </p>
    </div>
  );
}

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("http://127.0.0.1:8001/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.access_token) {
        localStorage.setItem("token", data.access_token);
        localStorage.setItem("user", JSON.stringify(data));
        navigate(data.role === "admin" ? "/admin-dashboard" : "/dashboard");
      } else {
        setError(data.error || "Login failed");
      }
    } catch (err) {
      setError("Connection error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
      <motion.div className="card" style={{ maxWidth: 400, padding: 40 }} {...fadeUp()}>
        <Logo size="lg" />
        <h2 style={{ textAlign: "center", marginTop: 20 }}>Login</h2>
        <form onSubmit={handleLogin} style={{ marginTop: 20 }}>
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required
            style={{ width: "100%", padding: 10, marginBottom: 15, border: "1px solid #444", borderRadius: 8, background: "rgba(0,0,0,0.3)", color: "#fff" }}
          />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required
            style={{ width: "100%", padding: 10, marginBottom: 15, border: "1px solid #444", borderRadius: 8, background: "rgba(0,0,0,0.3)", color: "#fff" }}
          />
          {error && <div style={{ color: "#ff6464", marginBottom: 15 }}>{error}</div>}
          <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
        <p style={{ textAlign: "center", marginTop: 15 }}>Don't have an account? <a href="/register" style={{ color: "#00d4ff" }}>Register</a></p>
      </motion.div>
    </div>
  );
}

function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("http://127.0.0.1:8001/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role: "user" })
      });
      const data = await res.json();
      if (data.access_token) {
        setSuccess("Registration successful!");
        setTimeout(() => {
          localStorage.setItem("token", data.access_token);
          localStorage.setItem("user", JSON.stringify(data));
          navigate("/dashboard");
        }, 1000);
      } else {
        setError(data.error || "Registration failed");
      }
    } catch (err) {
      setError("Connection error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
      <motion.div className="card" style={{ maxWidth: 400, padding: 40 }} {...fadeUp()}>
        <Logo size="lg" />
        <h2 style={{ textAlign: "center", marginTop: 20 }}>Create Account</h2>
        <form onSubmit={handleRegister} style={{ marginTop: 20 }}>
          <input type="text" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} required
            style={{ width: "100%", padding: 10, marginBottom: 15, border: "1px solid #444", borderRadius: 8, background: "rgba(0,0,0,0.3)", color: "#fff" }}
          />
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required
            style={{ width: "100%", padding: 10, marginBottom: 15, border: "1px solid #444", borderRadius: 8, background: "rgba(0,0,0,0.3)", color: "#fff" }}
          />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required
            style={{ width: "100%", padding: 10, marginBottom: 15, border: "1px solid #444", borderRadius: 8, background: "rgba(0,0,0,0.3)", color: "#fff" }}
          />
          {error && <div style={{ color: "#ff6464", marginBottom: 15 }}>{error}</div>}
          {success && <div style={{ color: "#00ff88", marginBottom: 15 }}>{success}</div>}
          <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={loading}>
            {loading ? "Creating..." : "Register"}
          </button>
        </form>
        <p style={{ textAlign: "center", marginTop: 15 }}>Already have an account? <a href="/login" style={{ color: "#00d4ff" }}>Login</a></p>
      </motion.div>
    </div>
  );
}

function HomePage() {
  const navigate = useNavigate();
  const user = localStorage.getItem("user");

  return (
    <>
      <nav className="navbar">
        <Logo size="sm" />
        <div className="navbar-actions">
          <button className="btn btn-ghost" onClick={() => navigate("/docs")}>Docs</button>
          {user ? (
            <>
              <button className="btn btn-ghost" onClick={() => navigate(JSON.parse(user).role === "admin" ? "/admin-dashboard" : "/dashboard")}>Dashboard</button>
              <button className="btn btn-danger" onClick={() => { localStorage.clear(); navigate("/login"); }}>Logout</button>
            </>
          ) : (
            <button className="btn btn-primary" onClick={() => navigate("/login")}>Login</button>
          )}
        </div>
      </nav>

      <motion.div className="hero" {...fadeUp(0.04)}>
        <motion.div style={{ display: "flex", justifyContent: "center", marginBottom: 32 }}
          initial={{ scale: 0.88, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
          <Logo size="lg" />
        </motion.div>
        <div className="hero-eyebrow">AI-Powered Resume Intelligence</div>
        <h1 className="hero-title">
          Screen Smarter.<br />
          Hire <span className="accent">Better.</span>
        </h1>
        <p className="hero-sub">
          Upload your resume · Get ATS score · Predict hiring success with AI precision
        </p>
        <div className="hero-cta">
          <button className="btn btn-primary" style={{ fontSize: 14, padding: "14px 32px" }} onClick={() => navigate(user ? "/dashboard" : "/register")}>
            Get Started →
          </button>
          <button className="btn btn-ghost" style={{ fontSize: 14, padding: "14px 28px" }} onClick={() => navigate("/docs")}>
            Learn More
          </button>
        </div>
        <div className="stats">
          {["500+ Resumes Analyzed", "95% Accuracy", "AI Powered", "Instant Results"].map(s => (
            <div className="stat-pill" key={s}>{s}</div>
          ))}
        </div>
      </motion.div>
    </>
  );
}

function DashboardPage() {
  const [report, setReport] = useState({});
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    const savedReport = localStorage.getItem("resumeReport");
    if (savedReport) {
      setReport(JSON.parse(savedReport));
    }
  }, []);

  const uploadResume = async () => {
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch("http://127.0.0.1:8001/upload-resume", { method: "POST", body: formData });
      const data = await res.json();
      setReport(data);
      localStorage.setItem("resumeReport", JSON.stringify(data));
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("NextHire Analytics Report", 20, 22);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.text(`Candidate: ${report.candidate || "N/A"}`, 20, 42);
    doc.text(`ATS Score: ${report.ats_score || 0}%`, 20, 54);
    doc.text(`Job Match: ${report.job_match || 0}%`, 20, 66);
    doc.text(`Rank: ${report.rank || "N/A"}`, 20, 78);
    doc.save("NextHire_Report.pdf");
  };

  const chartData = [
    { name: "ATS Score", value: report.ats_score || 0 },
    { name: "Job Match", value: report.job_match || 0 },
  ];

  return (
    <>
      <nav className="navbar">
        <Logo size="sm" />
        <div className="navbar-actions">
          <button className="btn btn-ghost" onClick={() => navigate("/docs")}>Docs</button>
          <span style={{ color: "#7e9abd" }}>Welcome, {user.name}!</span>
          <button className="btn btn-danger" onClick={() => { localStorage.clear(); navigate("/login"); }}>Logout</button>
        </div>
      </nav>

      <motion.div className="container" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: 0.12 }}>
        <motion.div className="card" {...fadeUp(0.18)}>
          <p className="card-label">Resume Upload</p>
          <p className="card-title">Analyze Your Resume</p>
          <p style={{ fontSize: 13, color: "var(--text-2)", margin: "6px 0 20px" }}>
            Get ATS score, job match %, skill gaps, and a personalized career roadmap instantly.
          </p>
          <input type="file" accept=".pdf,.doc,.docx" onChange={e => setFile(e.target.files[0])} />
          {file && <div className="file-badge">📄 <strong>{file.name}</strong></div>}
          <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
            <button className="btn btn-primary" onClick={uploadResume} disabled={loading}>
              {loading ? "Analyzing…" : "Analyze Resume →"}
            </button>
            <button className="btn btn-ghost" onClick={downloadPDF}>Download PDF</button>
          </div>
        </motion.div>

        <motion.div className="card" {...fadeUp(0.22)}>
          <p className="card-label">ATS Score</p>
          <ScoreRing value={report.ats_score || 0} />
          <p style={{ textAlign: "center", marginTop: 20, color: report.ats_score >= 70 ? "#00ff88" : "#ffaa00" }}>
            {report.ats_score >= 70 ? "✅ ATS Friendly — Great job!" : "⚠️ Needs improvement"}
          </p>
        </motion.div>

        <motion.div className="card card--violet" {...fadeUp(0.26)}>
          <p className="card-label">Job Match</p>
          <p className="display-num display-num--violet">{report.job_match || 0}<span className="display-unit">%</span></p>
          <p style={{ fontSize: 12, color: "var(--text-2)" }}>Match with top AI / ML roles</p>
        </motion.div>

        <motion.div className="card card--green" {...fadeUp(0.29)}>
          <p className="card-label">Candidate Rank</p>
          <p className="display-num display-num--green" style={{ fontSize: 46 }}>{report.rank || "—"}</p>
          <p style={{ fontSize: 12, color: "var(--text-2)" }}>Among all analyzed candidates</p>
        </motion.div>

        <motion.div className="card" {...fadeUp(0.32)}>
          <p className="card-label">Candidate</p>
          <p style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>{report.candidate || "No resume uploaded yet"}</p>
          <p style={{ fontSize: 12, color: "var(--text-2)" }}>AI / ML Engineer · India</p>
        </motion.div>

        <motion.div className="card" {...fadeUp(0.35)}>
          <p className="card-label">Skills Detected</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
            {report.skills?.length ? report.skills.map(s => (
              <span key={s} className="pill pill--cyan">{s}</span>
            )) : <p style={{ color: "var(--text-2)" }}>Upload a resume to see skills.</p>}
          </div>
        </motion.div>

        <motion.div className="card card--violet" {...fadeUp(0.38)}>
          <p className="card-label">Recommended Roles</p>
          {report.recommended_roles?.length ? report.recommended_roles.map((role, i) => (
            <div className="rank-item" key={role}>
              <div className="rank-badge">{i + 1}</div>
              <span>{role}</span>
            </div>
          )) : <p style={{ color: "var(--text-2)" }}>Upload resume for suggestions.</p>}
        </motion.div>

        <motion.div className="card card--green" {...fadeUp(0.41)}>
          <p className="card-label">Learning Path</p>
          {report.learning_path?.length ? report.learning_path.map((item, i) => (
            <div className="check-item" key={i}>
              <div className="check-dot">✓</div>
              <span>{item}</span>
            </div>
          )) : <p style={{ color: "var(--text-2)" }}>Upload to see path.</p>}
        </motion.div>

        <motion.div className="card card--red" {...fadeUp(0.44)}>
          <p className="card-label">Skill Gaps</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
            {report.missing_skills?.length ? report.missing_skills.map(s => (
              <span key={s} className="pill pill--red">{s}</span>
            )) : <p style={{ color: "var(--text-2)" }}>No skill gaps detected.</p>}
          </div>
        </motion.div>

        <motion.div className="card" style={{ gridColumn: "1 / -1" }} {...fadeUp(0.47)}>
          <p className="card-label">Analytics</p>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={chartData} barSize={56}>
              <defs>
                <linearGradient id="gCyan"><stop offset="0%" stopColor="#00d4ff" /></linearGradient>
                <linearGradient id="gViolet"><stop offset="0%" stopColor="#a78bfa" /></linearGradient>
              </defs>
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="value" radius={[8, 8, 3, 3]}>
                <Cell fill="url(#gCyan)" />
                <Cell fill="url(#gViolet)" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </motion.div>
    </>
  );
}

function AdminDashboard() {
  const [stats, setStats] = useState({});
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("http://127.0.0.1:8001/admin/dashboard", {
          headers: { "Authorization": `Bearer ${token}` }
        });
        const data = await res.json();
        setStats(data.stats || {});
      } catch (err) { console.error(err); }
    };
    fetchData();
  }, [token]);

  return (
    <>
      <nav className="navbar">
        <Logo size="sm" />
        <div className="navbar-actions">
          <button className="btn btn-ghost" onClick={() => navigate("/docs")}>Docs</button>
          <span style={{ color: "#00ff88", fontWeight: "bold" }}>👑 Admin - {user.name}</span>
          <button className="btn btn-danger" onClick={() => { localStorage.clear(); navigate("/login"); }}>Logout</button>
        </div>
      </nav>

      <motion.div className="container" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
        <h1 style={{ fontSize: 32, marginBottom: 30 }}>Admin Dashboard</h1>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 20, marginBottom: 40 }}>
          <motion.div className="card" {...fadeUp()}>
            <p className="card-label">Total Users</p>
            <p className="display-num">{stats.total_users || 0}</p>
          </motion.div>
          <motion.div className="card" {...fadeUp(0.1)}>
            <p className="card-label">Admins</p>
            <p className="display-num" style={{ color: "#00ff88" }}>{stats.total_admins || 0}</p>
          </motion.div>
          <motion.div className="card" {...fadeUp(0.2)}>
            <p className="card-label">Regular Users</p>
            <p className="display-num" style={{ color: "#a78bfa" }}>{stats.total_users_count || 0}</p>
          </motion.div>
        </div>
        <motion.div className="card" {...fadeUp(0.3)}>
          <p className="card-label">Latest Resume Analysis</p>
          {stats.latest_report?.candidate ? (
            <div style={{ marginTop: 20, padding: 20, background: "rgba(0,212,255,0.05)", borderRadius: 12 }}>
              <p><strong>Candidate:</strong> {stats.latest_report.candidate}</p>
              <p><strong>ATS Score:</strong> {stats.latest_report.ats_score}%</p>
              <p><strong>Job Match:</strong> {stats.latest_report.job_match}%</p>
              <p><strong>Rank:</strong> {stats.latest_report.rank}</p>
            </div>
          ) : (
            <p style={{ color: "var(--text-2)", marginTop: 20 }}>No resume analyzed yet</p>
          )}
        </motion.div>
      </motion.div>
    </>
  );
}

function DocsPage() {
  const navigate = useNavigate();
  const endpoints = [
    { method: "GET", path: "/", desc: "Home" },
    { method: "POST", path: "/register", desc: "Register user" },
    { method: "POST", path: "/login", desc: "Login user" },
    { method: "GET", path: "/me", desc: "Get current user (protected)" },
    { method: "POST", path: "/upload-resume", desc: "Upload resume" },
    { method: "GET", path: "/candidate-report", desc: "Get candidate report" },
    { method: "GET", path: "/ats-score", desc: "Get ATS score" },
    { method: "POST", path: "/analyze", desc: "Analyze resume" },
    { method: "GET", path: "/admin/users", desc: "Get all users (admin)" },
    { method: "GET", path: "/admin/dashboard", desc: "Admin dashboard (admin)" },
  ];

  return (
    <>
      <nav className="navbar">
        <Logo size="sm" />
        <div className="navbar-actions">
          <button className="btn btn-ghost" onClick={() => navigate("/")}>Home</button>
          <button className="btn btn-primary" onClick={() => navigate("/login")}>Login</button>
        </div>
      </nav>

      <motion.div className="container" style={{ maxWidth: 1000 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
        <h1 style={{ fontSize: 36, marginBottom: 40 }}>API Documentation</h1>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {endpoints.map((ep, i) => (
            <motion.div key={i} className="card" {...fadeUp(i * 0.05)} style={{ padding: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{
                  padding: "6px 12px", borderRadius: 6, fontSize: 11, fontWeight: "bold",
                  background: ep.method === "GET" ? "rgba(0,212,255,0.1)" : "rgba(0,255,136,0.1)",
                  color: ep.method === "GET" ? "#00d4ff" : "#00ff88"
                }}>
                  {ep.method}
                </span>
                <code style={{ fontSize: 14, fontWeight: "bold", color: "#a78bfa" }}>{ep.path}</code>
              </div>
              <p style={{ marginTop: 10, fontSize: 14, color: "var(--text-2)" }}>{ep.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </>
  );
}

function ProtectedRoute({ children, requiredRole = null }) {
  const token = localStorage.getItem("token");
  const user = localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user")) : null;
  if (!token) return <Navigate to="/login" />;
  if (requiredRole && user?.role !== requiredRole) return <Navigate to="/dashboard" />;
  return children;
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/docs" element={<DocsPage />} />
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/admin-dashboard" element={<ProtectedRoute requiredRole="admin"><AdminDashboard /></ProtectedRoute>} />
      </Routes>
    </Router>
  );
}