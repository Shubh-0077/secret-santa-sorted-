import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { playChimeClick } from '../utils/festiveAudio';

const FAQS = [
  {
    q: 'How does the automated Secret Santa matching work?',
    a: 'When the host starts matching, active participants are shuffled into a single closed loop. Everyone gives to the next person in the ring—making self-matches impossible.',
  },
  {
    q: 'Are matches really private and anonymous?',
    a: 'Yes. Each participant only unlocks their own recipient through the reveal modal. Other members cannot see who drew whom.',
  },
  {
    q: 'Can participants update their wishlists after joining?',
    a: 'Absolutely. Before the gift exchange date, re-joining with the same room code and name updates your wishlist hint right away so your Secret Santa stays in the loop.',
  },
  {
    q: 'What happens if someone drops out last minute?',
    a: 'Our smart dropout handler bypasses the person who dropped out: whoever was assigned to gift them automatically receives the dropout’s original recipient, keeping the rest of the group’s matches untouched.',
  },
  {
    q: 'Can we set a custom budget limit for our group?',
    a: 'Yes! The room creator defines the suggested gift budget (for example, ₹300, ₹500, or ₹1000), and it appears inside the lobby and on everyone’s match reveal card.',
  },
];

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);

  const toggle = (index) => {
    setOpenIndex((prev) => (prev === index ? -1 : index));
    playChimeClick();
  };

  return (
    <section id="faq" className="section">
      <div className="container">
        <div className="section-header">
          <div className="eyebrow">Frequently Asked Questions</div>
          <h2>Everything You Need to Know</h2>
        </div>

        <div className="faq-list">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q} className={`faq-item ${isOpen ? 'open' : ''}`}>
                <button
                  type="button"
                  className="faq-trigger"
                  onClick={() => toggle(idx)}
                  aria-expanded={isOpen}
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    size={20}
                    style={{
                      transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.25s ease',
                      color: 'var(--gold)',
                      flexShrink: 0,
                    }}
                  />
                </button>
                <div className="faq-body">
                  <div className="faq-body-inner">
                    <p>{item.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}