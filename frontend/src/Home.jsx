
import "./App.css";
import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="website">
      {/* NAVBAR */}
      <header className="navbar">
        <Link to="/" className="brand">
          <span className="brand-icon">H</span>
          hue<span>space.</span>
        </Link>

        <nav className="nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#about">About</a>
        </nav>

        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "12px"
        }}>
          <Link to="/login" className="secondary-button">
            Login
          </Link>

          <Link to="/register" className="nav-button">
            Sign Up ↗
          </Link>
        </div>
      </header>

      <main>
        {/* HERO SECTION */}
        <section className="hero-section" id="home">
          <div className="hero-content">
            <span className="eyebrow">
              <span className="eyebrow-dot"></span>
              YOUR SPACE, YOUR COLOURS
            </span>

            <h1>
              A fresh coat of
              <br />
              <em>inspiration.</em>
            </h1>

            <p className="hero-description">
              Give your walls a new story. Explore beautiful colours,
              experiment with shades and imagine your dream space
              before picking up a paintbrush.
            </p>

            <div className="hero-actions">
              <Link to="/register" className="primary-button">
                Get Started <span>↗</span>
              </Link>

              <Link to="/login" className="secondary-button">
                Login to your account <span>→</span>
              </Link>
            </div>

            <div className="hero-note">
              <span className="note-line"></span>
              <span>DESIGN YOUR SPACE WITH CONFIDENCE</span>
            </div>
          </div>

          <div className="hero-visual">
            <img
              src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85"
              alt="Beautiful modern living room interior"
              className="hero-image"
            />

            <div className="image-label">
              <span className="label-dot"></span>
              A SPACE THAT FEELS LIKE YOU
            </div>

            <div className="colour-card">
              <p>INSPIRED PALETTE</p>

              <div className="colour-swatches">
                <span className="swatch swatch-one"></span>
                <span className="swatch swatch-two"></span>
                <span className="swatch swatch-three"></span>
                <span className="swatch swatch-four"></span>
                <span className="swatch swatch-five"></span>
              </div>

              <span className="palette-name">Earthy & Calm</span>
            </div>
          </div>
        </section>

        {/* INTRO SECTION */}
        <section className="intro-strip" id="about">
          <p>MORE THAN JUST PAINT.</p>

          <h2>
            Turn your imagination into
            <span> your interior.</span>
          </h2>
        </section>

        {/* FEATURES */}
        <section className="features-section" id="features">
          <div className="section-heading">
            <div>
              <span className="section-tag">WHAT YOU CAN DO</span>
              <h2>
                Design begins with <em>you.</em>
              </h2>
            </div>

            <p>
              Everything you need to explore the right look
              for your walls, all in one place.
            </p>
          </div>

          <div className="feature-grid">
            <article className="feature-card">
              <div className="feature-number">01</div>
              <div className="feature-icon">↥</div>

              <h3>Upload your room</h3>

              <p>
                Bring your own room photo and start planning
                your next interior transformation.
              </p>
            </article>

            <article className="feature-card feature-highlight">
              <div className="feature-number">02</div>
              <div className="feature-icon">✳</div>

              <h3>Select your walls</h3>

              <p>
                Choose the wall area you want to transform
                using simple selection tools.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-number">03</div>
              <div className="feature-icon">◉</div>

              <h3>Explore colours</h3>

              <p>
                Try different shades and preview how they
                could look in your own space.
              </p>
            </article>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="how-section" id="how-it-works">
          <span className="section-tag">A SIMPLE PROCESS</span>

          <h2>
            Your dream walls, in <em>three steps.</em>
          </h2>

          <div className="steps">
            <div>
              <span>01</span>
              <p>Upload a room photo</p>
            </div>

            <div>
              <span>02</span>
              <p>Select the wall area</p>
            </div>

            <div>
              <span>03</span>
              <p>Preview your colours</p>
            </div>
          </div>
        </section>

        {/* CTA SECTION */}
        <section className="cta-section" id="start">
          <span className="section-tag">READY FOR A CHANGE?</span>

          <h2>
            Let's make room for <em>beautiful.</em>
          </h2>

          <p>Your next favourite space starts with a colour.</p>

          <Link to="/register" className="primary-button">
            Create Your Account <span>↗</span>
          </Link>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="footer">
        <Link to="/" className="brand">
          <span className="brand-icon">H</span>
          hue<span>space.</span>
        </Link>

        <p>Designed for spaces that feel like home.</p>

        <span>© 2026 HueSpace</span>
      </footer>
    </div>
  );
}

export default Home;
