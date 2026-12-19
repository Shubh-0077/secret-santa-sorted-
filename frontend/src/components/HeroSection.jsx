import { Sparkles, ArrowRight, Gift } from 'lucide-react';

export default function HeroSection({ onNavigate, onExploreDemo }) {
  return (
    <section id="top" className="hero container">
      <div className="eyebrow">
        <Sparkles size={14} />
        Cozy & Stress-Free Gift Exchange
      </div>

      <h1>
        Secret Santa, <span>Sorted</span> — Cozy, Fair & Stress-Free.
      </h1>

      <p className="hero-sub">
        Skip the folded paper chits and last-minute confusion. Match your group fairly, share
        wishlists privately, and keep the exchange smooth even if someone cancels.
      </p>

      <div className="hero-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onNavigate('exchange')}
        >
          <Gift size={18} />
          Create or Join a Room
        </button>
        <button type="button" className="btn btn-ghost" onClick={onExploreDemo}>
          Try Live Demo
          <ArrowRight size={17} />
        </button>
      </div>

      <div className="tech-pills" aria-label="Key benefits">
        <span className="tech-pill">Zero Self-Matches</span>
        <span className="tech-pill">Private Wishlists</span>
        <span className="tech-pill">Smart Dropout Fix</span>
        <span className="tech-pill">Instant Room Codes</span>
      </div>
    </section>
  );
}