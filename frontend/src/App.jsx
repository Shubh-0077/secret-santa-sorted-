import { useState, useCallback } from 'react';
import SnowfallBackground from './components/SnowfallBackground';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import HowItWorks from './components/HowItWorks';
import FeaturesGrid from './components/FeaturesGrid';
import RoomWorkspace from './components/RoomWorkspace';
import MatchRevealModal from './components/MatchRevealModal';
import FaqSection from './components/FaqSection';
import SoundToggle from './components/SoundToggle';
import Footer from './components/Footer';
import { getDemoRoom } from './data/mockApi';
import { setAudioEnabled, playChimeClick } from './utils/festiveAudio';

export default function App() {
  const [activeView, setActiveView] = useState('home'); // 'home' | 'exchange'
  const [audioOn, setAudioOn] = useState(false);
  const [roomState, setRoomState] = useState({ room: null, currentUserId: null });
  const [revealMatch, setRevealMatch] = useState(null);
  const [toast, setToast] = useState('');

  const notify = useCallback((message) => {
    setToast(message);
    window.clearTimeout(window.__santaToastTimer);
    window.__santaToastTimer = window.setTimeout(() => setToast(''), 3200);
  }, []);

  const handleNavigate = (view, sectionId = null) => {
    playChimeClick();
    const isSwitchingView = view !== activeView;
    setActiveView(view);

    if (sectionId && sectionId !== 'top') {
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, isSwitchingView ? 60 : 0);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleToggleAudio = () => {
    const next = !audioOn;
    setAudioOn(next);
    setAudioEnabled(next);
  };

  const handleExploreDemo = () => {
    setRoomState(getDemoRoom());
    handleNavigate('exchange');
    notify('Demo room loaded — try unwrapping your match!');
  };

  return (
    <>
      <SnowfallBackground />
      <Navbar activeView={activeView} onNavigate={handleNavigate} />

      <main className="view-enter" key={activeView}>
        {activeView === 'home' && (
          <>
            <HeroSection
              onNavigate={handleNavigate}
              onExploreDemo={handleExploreDemo}
            />
            <HowItWorks />
            <FeaturesGrid />
            <FaqSection />
          </>
        )}

        {activeView === 'exchange' && (
          <RoomWorkspace
            roomState={roomState}
            setRoomState={setRoomState}
            onOpenReveal={(person) => setRevealMatch(person)}
            notify={notify}
          />
        )}
      </main>

      <Footer />

      <MatchRevealModal
        isOpen={Boolean(revealMatch)}
        onClose={() => setRevealMatch(null)}
        matchPerson={revealMatch}
        budget={roomState.room?.budget || '₹500'}
      />

      <SoundToggle enabled={audioOn} onToggle={handleToggleAudio} />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </>
  );
}