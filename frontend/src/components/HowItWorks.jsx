import { Users, Shuffle, Gift } from 'lucide-react';

const STEPS = [
  {
    icon: Users,
    step: 'Step 01',
    title: 'Create or Join a Room',
    text: 'Start a festive room with a budget and exchange date, then share the short room code with your friends or team.',
  },
  {
    icon: Shuffle,
    step: 'Step 02',
    title: 'Auto-Match in One Click',
    text: 'Our smart matching forms a balanced closed ring so nobody ever draws themselves.',
  },
  {
    icon: Gift,
    step: 'Step 03',
    title: 'Unwrap & Gift Happily',
    text: 'Tap your animated gift box to reveal your recipient and wishlist hint. Dropouts are automatically re-routed.',
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="section" style={{ paddingBottom: '2rem' }}>
      <div className="container">
        <div className="section-header">
          <div className="eyebrow">How It Works</div>
          <h2>From Room Code to Cozy Reveal in 3 Steps</h2>
          <p>
            No spreadsheets, no accidental spoilers, and no panicked last-minute reshuffles when
            someone cancels.
          </p>
        </div>

        <div className="grid-3">
          {STEPS.map(({ icon: Icon, step, title, text }) => (
            <article key={title} className="glass-card feature-card">
              <div className="feature-icon">
                <Icon size={24} />
              </div>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--gold-soft)', marginBottom: '0.35rem' }}>
                {step}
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