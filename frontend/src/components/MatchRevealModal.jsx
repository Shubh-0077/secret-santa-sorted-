import { useState } from 'react';
import confetti from 'canvas-confetti';
import { X, Gift, Sparkles } from 'lucide-react';
import { playUnwrapFanfare, playChimeClick } from '../utils/festiveAudio';

function formatWishlistItems(wishlist) {
  if (!wishlist) return [];
  return wishlist
    .split(/[\n,]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function MatchRevealModal({ isOpen, onClose, matchPerson, budget }) {
  const [stage, setStage] = useState('idle');

  if (!isOpen || !matchPerson) return null;

  const handleUnwrap = () => {
    if (stage !== 'idle') return;
    setStage('shake');
    playChimeClick();

    setTimeout(() => {
      setStage('opened');
      playUnwrapFanfare();
      confetti({
        particleCount: 95,
        spread: 75,
        origin: { y: 0.56 },
        colors: ['#f5b942', '#e63946', '#fdf7ec', '#2b7a5b'],
      });
    }, 460);
  };

  const handleClose = () => {
    setStage('idle');
    onClose();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="reveal-title">
      <div className="modal-card">
        <button type="button" className="modal-close" onClick={handleClose} aria-label="Close modal">
          <X size={18} />
        </button>

        <div className="eyebrow" style={{ marginBottom: '0.6rem' }}>
          <Sparkles size={14} />
          Secret Santa Match
        </div>
        <h3 id="reveal-title" style={{ fontSize: '1.8rem' }}>
          {stage === 'opened' ? 'You are gifting...' : 'Tap the Gift to Unwrap!'}
        </h3>

        <div
          className={`gift-stage ${stage}`}
          onClick={handleUnwrap}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && handleUnwrap()}
          aria-label="Unwrap your Secret Santa match"
        >
          <div className="gift-box">
            <div className="gift-lid">
              <span className="gift-bow">🎀</span>
            </div>
          </div>
        </div>

        {stage !== 'opened' ? (
          <button type="button" className="btn btn-gold" onClick={handleUnwrap}>
            <Gift size={18} />
            Unwrap My Match
          </button>
        ) : (
          <div className="reveal-panel">
            <p style={{ margin: 0, fontSize: '0.9rem' }}>Your Secret Recipient</p>
            <div className="reveal-name">{matchPerson.name}</div>
             <div style={{ textAlign: 'left', margin: '0.6rem 0' }}>
                <strong style={{ color: 'var(--cream)' }}>Wishlist:</strong>
                {formatWishlistItems(matchPerson.wishlist).length > 0 ? (
                    <ul className="wishlist-bullets" style={{ marginTop: '0.35rem' }}>
                      {formatWishlistItems(matchPerson.wishlist).map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <p style={{ margin: '0.25rem 0 0' }}>
                      Surprise them with something thoughtful!
                    </p>
                )}
              </div>
            <p style={{ margin: 0, fontSize: '0.9rem' }}>
              Suggested Budget: <strong style={{ color: 'var(--gold-soft)' }}>{budget}</strong>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}