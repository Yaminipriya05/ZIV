import ziv_grey from '../../assets/ziv_grey.png';
import { Link } from "react-router-dom";
import Footer from "../Shared/Footer";
function Home() {
  return (
    <div className="home-page">
      {/* Header */}
      <header className="home-header">
        <div className="brand">
          <img src={ziv_grey} alt="ZIV logo" className="brand-logo" />
          <span className="brand-title">ZIV</span>
        </div>

        <nav className="home-nav">
          <Link to="/login" className="nav-link">Sign in</Link>
          <Link to="/register" className="nav-cta">Register</Link>
        </nav>
      </header>

      {/* Full-screen Hero */}
      <main className="home-hero">
        <div className="hero-inner">
          <h1 className="hero-title">Illuminating Every Step.</h1>
          <p className="hero-sub">
            ZIV is a refined project workspace that helps teams plan, track, and deliver with clarity and calm focus.
          </p>

          <div className="hero-ctas">
            <Link to="/register" className="btn btn-primary">Get started</Link>
            <Link to="/login" className="btn btn-outline">Sign in</Link>
          </div>
        </div>
      </main>

      {/* Footer component (you said you'll manage/footer exists) */}
      <Footer />
    </div>
  );
}


export default Home;