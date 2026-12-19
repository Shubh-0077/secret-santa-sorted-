import { Volume2, VolumeX } from 'lucide-react';

export default function SoundToggle({ enabled, onToggle }) {
  return (
    <button
      type="button"
      className={`audio-fab ${enabled ? 'active' : ''}`}
      onClick={onToggle}
      aria-label={enabled ? 'Mute festive chimes' : 'Play festive chimes'}
      title="Optional Web Audio API festive chimes (muted by default)"
    >
      {enabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
      <span>{enabled ? 'Chimes On' : 'Sound Off'}</span>
    </button>
  );
}