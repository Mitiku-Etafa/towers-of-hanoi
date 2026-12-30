import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="dashboard-page">
      <section className="welcome-section">
        <div>
          <p className="eyebrow">PLAYER DASHBOARD</p>
          <h1>Welcome back, {user?.name}! 👋</h1>
          <p>Ready to challenge your mind and solve the Tower of Hanoi?</p>
          <Link to="/game" className="primary-button">
            Start Playing →
          </Link>
        </div>

        <div className="welcome-art" aria-hidden="true">
          <div className="art-peg peg-one">
            <span />
            <span />
            <span />
          </div>
          <div className="art-peg peg-two">
            <span />
          </div>
          <div className="art-peg peg-three" />
        </div>
      </section>

      <section className="stats-grid">
        <article className="stat-card">
          <span className="stat-icon">🎮</span>
          <p>Games Played</p>
          <h2>0</h2>
        </article>

        <article className="stat-card">
          <span className="stat-icon">🏆</span>
          <p>Games Completed</p>
          <h2>0</h2>
        </article>

        <article className="stat-card">
          <span className="stat-icon">⭐</span>
          <p>Best Score</p>
          <h2>--</h2>
        </article>

        <article className="stat-card">
          <span className="stat-icon">🔥</span>
          <p>Current Streak</p>
          <h2>0</h2>
        </article>
      </section>

      <section className="dashboard-grid">
        <article className="content-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">YOUR NEXT CHALLENGE</p>
              <h2>Start a New Game</h2>
            </div>
            <span className="card-symbol">♜</span>
          </div>

          <p>
            Move all the disks from the first tower to the last tower.
            Choose your difficulty and try to solve the puzzle in the fewest moves.
          </p>

          <Link to="/game" className="text-link">Play Tower of Hanoi →</Link>
        </article>

        <article className="content-card rules-card">
          <p className="eyebrow">HOW TO PLAY</p>
          <h2>Three Simple Rules</h2>

          <ol>
            <li>Move only one disk at a time.</li>
            <li>Only move the top disk of a tower.</li>
            <li>Never place a larger disk on a smaller disk.</li>
          </ol>
        </article>
      </section>
    </div>
  );
}
