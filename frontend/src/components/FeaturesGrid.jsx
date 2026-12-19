import { Shuffle, HeartHandshake, ShieldCheck } from 'lucide-react';

const HIGHLIGHTS = [
  {
    icon: Shuffle,
    title: 'Fair Automated Pairing',
    text: 'Smart matching arranges your group into a balanced gift loop, guaranteeing zero self-matches for any group size.',
  },
  {
    icon: HeartHandshake,
    title: 'Anonymous Wishlists',
    text: 'Participants add gift hints right inside their profile. When you unwrap your match, their wishlist appears instantly.',
  },
  {
    icon: ShieldCheck,
    title: 'Smart Dropout Handling',
    text: 'Someone drops out last minute? The giver is cleanly bridged to the dropout’s recipient so nobody is left out.',
  },
];

export default function FeaturesGrid() {
  return (
    <section className="section" style={{ paddingTop: '2rem' }}>
      <div className="container">
        <div className="section-header">
          <div className="eyebrow">Why Secret Santa, Sorted</div>
          <h2>Built for Warm, Stress-Free Gatherings</h2>
        </div>

        <div className="grid-3">
          {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
            <article key={title} className="glass-card feature-card">
              <div className="feature-icon">
                <Icon size={24} />
              </div>
              <h3>{title}</h3>
              <p style={{ marginBottom: 0 }}>{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}