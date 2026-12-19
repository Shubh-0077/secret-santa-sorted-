import { useState } from 'react';
import { Copy, Gift, Shuffle, UserMinus, Users, Sparkles, Share2, Ban, X, LockOpen } from 'lucide-react';
import {
  createRoom,
  joinRoom,
  runMatching,
  reopenRoom,
  reportDropout,
  addExclusion,
  removeExclusion,
  isLiveBackendConfigured,
} from '../data/mockApi';
import { playChimeClick } from '../utils/festiveAudio';

function formatWishlistItems(wishlist) {
  if (!wishlist) return [];
  return wishlist
    .split(/[\n,]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function RoomWorkspace({ roomState, setRoomState, onOpenReveal, notify }) {
  const [tab, setTab] = useState('create');
  const [loading, setLoading] = useState(false);
  const [exA, setExA] = useState('');
  const [exB, setExB] = useState('');

  const [createForm, setCreateForm] = useState({
    hostName: '',
    groupName: 'Cozy Office Exchange',
    budget: '₹500',
    exchangeDate: '2026-12-25',
    wishlist: '',
  });

  const [joinForm, setJoinForm] = useState({
    groupId: 'NORTH26',
    name: '',
    wishlist: '',
  });

  const { room, currentUserId } = roomState;
  const isHost = Boolean(room?.hostId && currentUserId === room.hostId);

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await createRoom(createForm);
      setRoomState(result);
      playChimeClick();
      notify(`Room ${result.room.groupId} created!`);
    } catch (err) {
      notify(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await joinRoom(joinForm);
      setRoomState(result);
      playChimeClick();
      notify(`Welcome to ${result.room.groupName}!`);
    } catch (err) {
      notify(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleMatch = async () => {
    if (!isHost) {
      notify('Only the room host can run smart matching.');
      return;
    }

    if (room.status === 'MATCHED') {
      const confirmed = window.confirm(
        'Re-shuffling will replace everyone’s current match. Are you sure you want to continue?'
      );
      if (!confirmed) return;
    }

    setLoading(true);
    try {
      const updated = await runMatching(room.groupId);
      setRoomState({ room: updated, currentUserId });
      playChimeClick();
      notify('Pairings sorted! Everyone can unwrap their match.');
    } catch (err) {
      notify(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReopen = async () => {
    if (!isHost) {
      notify('Only the room host can reopen the room.');
      return;
    }

    const confirmed = window.confirm(
      'Reopening will clear the current matches so new people can join. Are you sure you want to continue?'
    );
    if (!confirmed) return;

    setLoading(true);
    try {
      const updated = await reopenRoom(room.groupId);
      setRoomState({ room: updated, currentUserId });
      playChimeClick();
      notify('Room reopened! New participants can now join with the code.');
    } catch (err) {
      notify(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDropout = async (participantId) => {
    try {
      const updated = await reportDropout(room.groupId, participantId);
      setRoomState({ room: updated, currentUserId });
      if (updated.status === 'OPEN') {
        notify('Fewer than 3 active people left — matching paused and room reset to OPEN.');
      } else if (participantId === currentUserId) {
        notify('You left the exchange — gift loop automatically repaired.');
      } else {
        notify('Participant removed—gift loop automatically repaired.');
      }
    } catch (err) {
      notify(err.message);
    }
  };

  const handleAddExclusion = async () => {
    if (!isHost) {
      notify('Only the room host can manage exclusion rules.');
      return;
    }
    if (!exA || !exB) {
      notify('Select two participants to block from matching.');
      return;
    }
    if (exA === exB) {
      notify('Please pick two different people.');
      return;
    }
    try {
      const updated = await addExclusion(room.groupId, exA, exB);
      setRoomState({ room: updated, currentUserId });
      setExA('');
      setExB('');
      playChimeClick();
      notify('Exclusion rule added!');
    } catch (err) {
      notify(err.message);
    }
  };

  const handleRemoveExclusion = async (aId, bId) => {
    if (!isHost) {
      notify('Only the room host can manage exclusion rules.');
      return;
    }
    try {
      const updated = await removeExclusion(room.groupId, aId, bId);
      setRoomState({ room: updated, currentUserId });
      notify('Exclusion rule removed.');
    } catch (err) {
      notify(err.message);
    }
  };

  const copyCode = () => {
    navigator.clipboard?.writeText(room.groupId);
    playChimeClick();
    notify(`Copied room code: ${room.groupId}`);
  };

  const copyInvite = () => {
    const inviteMessage = [
      `🎁 Join our Secret Santa: *${room.groupName}*`,
      `🔑 Room Code: *${room.groupId}*`,
      `💰 Budget: ${room.budget}`,
      `📅 Exchange Date: ${room.exchangeDate}`,
      ``,
      `Open Secret Santa, Sorted → Gift Hub → Join with Code and add your wishlist!`,
    ].join('\n');

    navigator.clipboard?.writeText(inviteMessage);
    playChimeClick();
    notify('Invite message copied — ready to paste in WhatsApp or Slack!');
  };

  const getParticipantName = (id) =>
    room?.participants?.find((p) => p.id === id)?.name || 'Unknown';

  const activeParticipants = room?.participants?.filter((p) => p.status === 'ACTIVE') || [];
  const exclusions = room?.exclusions || [];
  const myMatchId = room?.pairings?.[currentUserId];
  const myMatch = room?.participants?.find((p) => p.id === myMatchId);

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <div className="eyebrow">
            <Sparkles size={14} />
            Interactive Exchange Hub
          </div>
          <h2>Create a Room, Share Wishlists & Unwrap Your Match</h2>
          <p>
            {isLiveBackendConfigured()
              ? 'Live exchange mode — create a room and share your code to get started.'
              : 'Interactive demo mode — try creating a room, adding wishlists, and unwrapping matches.'}
          </p>
        </div>

        <div className="glass-card hub-shell">
          {!room ? (
            <>
              <div className="tab-bar" role="tablist">
                <button
                  type="button"
                  role="tab"
                  className={`tab-btn ${tab === 'create' ? 'active' : ''}`}
                  onClick={() => setTab('create')}
                >
                  Create a Room
                </button>
                <button
                  type="button"
                  role="tab"
                  className={`tab-btn ${tab === 'join' ? 'active' : ''}`}
                  onClick={() => setTab('join')}
                >
                  Join with Code
                </button>
              </div>

              {tab === 'create' ? (
                <form onSubmit={handleCreate} className="grid-2">
                  <div>
                    <div className="field">
                      <label htmlFor="hostName">Your Name</label>
                      <input
                        id="hostName"
                        required
                        placeholder="e.g., Tia Yume"
                        value={createForm.hostName}
                        onChange={(e) => setCreateForm({ ...createForm, hostName: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="groupName">Room Name</label>
                      <input
                        id="groupName"
                        required
                        value={createForm.groupName}
                        onChange={(e) => setCreateForm({ ...createForm, groupName: e.target.value })}
                      />
                    </div>
                    <div className="grid-2">
                      <div className="field">
                        <label htmlFor="budget">Gift Budget</label>
                        <input
                          id="budget"
                          value={createForm.budget}
                          onChange={(e) => setCreateForm({ ...createForm, budget: e.target.value })}
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="exchangeDate">Exchange Date</label>
                        <input
                          id="exchangeDate"
                          type="date"
                          value={createForm.exchangeDate}
                          onChange={(e) => setCreateForm({ ...createForm, exchangeDate: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="field">
                      <label htmlFor="hostWishlist">Your Wishlist Hint</label>
                      <textarea
                        id="hostWishlist"
                        rows={5}
                        placeholder="Separate items with commas or press Enter for a new line&#10;e.g. Dark chocolate, cozy desk mug"
                        value={createForm.wishlist}
                        onChange={(e) => setCreateForm({ ...createForm, wishlist: e.target.value })}
                      />
                    </div>
                    <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
                      <Gift size={18} />
                      {loading ? 'Creating Room...' : 'Create Secret Santa Room'}
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleJoin} className="grid-2">
                  <div>
                    <div className="field">
                      <label htmlFor="roomCode">Room Code</label>
                      <input
                        id="roomCode"
                        required
                        placeholder="NORTH26"
                        value={joinForm.groupId}
                        onChange={(e) => setJoinForm({ ...joinForm, groupId: e.target.value.toUpperCase() })}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="joinName">Your Name</label>
                      <input
                        id="joinName"
                        required
                        placeholder="Enter your name"
                        value={joinForm.name}
                        onChange={(e) => setJoinForm({ ...joinForm, name: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="field">
                      <label htmlFor="joinWishlist">Your Wishlist Hint</label>
                      <textarea
                        id="joinWishlist"
                        rows={4}
                        placeholder="Separate items with commas or press Enter for a new line&#10;e.g. Dark chocolate, cozy desk mug"
                        value={joinForm.wishlist}
                        onChange={(e) => setJoinForm({ ...joinForm, wishlist: e.target.value })}
                      />
                    </div>
                    <button type="submit" className="btn btn-gold" disabled={loading} style={{ width: '100%' }}>
                      <Users size={18} />
                      {loading ? 'Joining...' : 'Join This Exchange'}
                    </button>
                  </div>
                </form>
              )}
            </>
          ) : (
            <div>
              <div className="room-banner">
                <div>
                  <h3 style={{ marginBottom: '0.25rem', fontSize: '1.65rem' }}>{room.groupName}</h3>
                  <p style={{ margin: 0, fontSize: '0.94rem' }}>
                    Budget: <strong style={{ color: 'var(--cream)' }}>{room.budget}</strong> • Exchange:{' '}
                    <strong style={{ color: 'var(--cream)' }}>{room.exchangeDate}</strong> • Status:{' '}
                    <strong style={{ color: 'var(--gold-soft)' }}>{room.status}</strong>
                  </p>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
                  <button type="button" className="room-code-pill" onClick={copyCode} title="Copy room code">
                    <Copy size={15} />
                    {room.groupId}
                  </button>
                  <button
                    type="button"
                    className="btn btn-gold"
                    style={{ padding: '0.45rem 0.95rem', fontSize: '0.88rem' }}
                    onClick={copyInvite}
                  >
                    <Share2 size={15} />
                    Copy Invite
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={() => setRoomState({ room: null, currentUserId: null })}>
                    Switch Room
                  </button>
                </div>
              </div>

              <div className="grid-2" style={{ alignItems: 'start' }}>
                <div>
                  <h4 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>
                    Participants & Wishlists ({room.participants.length})
                  </h4>
                  {room.participants.map((p) => {
                    const isSelf = p.id === currentUserId;
                    const canLeave = p.status === 'ACTIVE' && isSelf;
                    const canHostDrop = p.status === 'ACTIVE' && isHost && !isSelf;

                    return (
                      <div key={p.id} className="participant-item">
                        <div className="participant-meta">
                          <div className="participant-avatar">{p.name.charAt(0)}</div>
                          <div>
                            <div style={{ fontWeight: 700, display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                              <span>{p.name}</span>
                              {p.id === room.hostId && (
                                <span style={{ fontSize: '0.74rem', color: 'var(--gold-soft)', opacity: 0.9 }}>(Host)</span>
                              )}
                              {isSelf && (
                                <span style={{ fontSize: '0.78rem', color: 'var(--gold-soft)' }}>(You)</span>
                              )}
                            </div>
                            {isSelf ? (
                              formatWishlistItems(p.wishlist).length > 0 ? (
                                <ul className="wishlist-bullets">
                                  {formatWishlistItems(p.wishlist).map((item, i) => (
                                    <li key={i}>{item}</li>
                                  ))}
                                </ul>
                              ) : (
                                <p style={{ margin: '0.2rem 0 0', fontSize: '0.92rem' }}>
                                  No wishlist added yet.
                                </p>
                              )
                            ) : p.status === 'DROPPED' ? (
                              <p style={{ margin: '0.2rem 0 0', fontSize: '0.9rem', opacity: 0.65 }}>
                                No longer in the exchange.
                              </p>
                            ) : (
                              <p style={{ margin: '0.2rem 0 0', fontSize: '0.9rem', opacity: 0.78 }}>
                                {formatWishlistItems(p.wishlist).length > 0
                                  ? '🔒 Wishlist hidden — unwrap your match to reveal.'
                                  : 'No wishlist added yet.'}
                              </p>
                            )}
                          </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.45rem' }}>
                          <span className={`status-chip ${p.status === 'DROPPED' ? 'dropped' : ''}`}>
                            {p.status === 'DROPPED' ? 'REMOVED' : p.status}
                          </span>
                          {(canLeave || canHostDrop) && (
                            <button
                              type="button"
                              className="btn btn-ghost"
                              style={{ padding: '0.32rem 0.7rem', fontSize: '0.78rem' }}
                              onClick={() => handleDropout(p.id)}
                            >
                              <UserMinus size={13} />
                              {canLeave ? 'Leave Exchange' : 'Remove'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="glass-card" style={{ padding: '1.8rem', background: 'rgba(6, 20, 15, 0.56)' }}>
                  <h4 style={{ fontSize: '1.35rem', marginBottom: '0.6rem' }}>Match Control Panel</h4>
                  {room.status !== 'MATCHED' ? (
                    isHost ? (
                      <>
                        {activeParticipants.length < 3 ? (
                          <p style={{ color: 'var(--gold-soft)' }}>
                            Need at least 3 active people to run Secret Santa ({activeParticipants.length} active right now).
                            Share the room code to invite someone new, then run matching again.
                          </p>
                        ) : (
                          <p>
                            Once at least 3 people join, start smart matching to assign every
                            participant a unique recipient with zero self-matches.
                          </p>
                        )}
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={handleMatch}
                          disabled={loading || activeParticipants.length < 3}
                        >
                          <Shuffle size={18} />
                          Run Smart Matching
                        </button>
                      </>
                    ) : (
                      <p style={{ color: 'var(--gold-soft)' }}>
                        Waiting for the host to run smart matching. Once matches are ready, you'll be able to unwrap your recipient here.
                      </p>
                    )
                  ) : (
                    <>
                      <p>
                        Matches are locked and ready! Click below to unwrap your assigned recipient and
                        discover their wishlist with a festive reveal.
                      </p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem' }}>
                        <button
                          type="button"
                          className="btn btn-gold"
                          onClick={() => onOpenReveal(myMatch)}
                          disabled={!myMatch}
                        >
                          <Gift size={18} />
                          Unwrap My Match
                        </button>
                        {isHost && (
                          <button type="button" className="btn btn-ghost" onClick={handleReopen} disabled={loading}>
                            <LockOpen size={16} />
                            Reopen Room
                          </button>
                        )}
                        {isHost && !isLiveBackendConfigured() && (
                          <button type="button" className="btn btn-ghost" onClick={handleMatch} disabled={loading}>
                            <Shuffle size={16} />
                            Re-Shuffle Demo
                          </button>
                        )}
                      </div>
                    </>
                  )}

                  {isHost && activeParticipants.length >= 3 && (
                    <div
                      style={{
                        marginTop: '1.5rem',
                        paddingTop: '1.25rem',
                        borderTop: '1px solid rgba(244, 210, 122, 0.16)',
                      }}
                    >
                      <h5
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.45rem',
                          fontSize: '1rem',
                          marginBottom: '0.35rem',
                          color: 'var(--gold-soft)',
                        }}
                      >
                        <Ban size={15} />
                        Exclusion Rules (Host Only)
                      </h5>
                      <p style={{ fontSize: '0.86rem', marginBottom: '0.85rem', opacity: 0.85 }}>
                        Prevent specific pairs (like partners or close friends) from drawing each other.
                        Re-run matching after updating rules.
                      </p>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', alignItems: 'center' }}>
                        <select
                          aria-label="First participant to exclude"
                          value={exA}
                          onChange={(e) => setExA(e.target.value)}
                          style={{
                            flex: '1 1 120px',
                            padding: '0.5rem 0.65rem',
                            borderRadius: '10px',
                            border: '1px solid rgba(244, 210, 122, 0.22)',
                            background: 'rgba(12, 36, 26, 0.9)',
                            color: 'var(--cream)',
                            fontSize: '0.88rem',
                          }}
                        >
                          <option value="">Person A</option>
                          {activeParticipants.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                        </select>

                        <span style={{ fontSize: '0.88rem', color: 'var(--gold-soft)' }}>↔</span>

                        <select
                          aria-label="Second participant to exclude"
                          value={exB}
                          onChange={(e) => setExB(e.target.value)}
                          style={{
                            flex: '1 1 120px',
                            padding: '0.5rem 0.65rem',
                            borderRadius: '10px',
                            border: '1px solid rgba(244, 210, 122, 0.22)',
                            background: 'rgba(12, 36, 26, 0.9)',
                            color: 'var(--cream)',
                            fontSize: '0.88rem',
                          }}
                        >
                          <option value="">Person B</option>
                          {activeParticipants.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          className="btn btn-ghost"
                          style={{ padding: '0.5rem 0.9rem', fontSize: '0.85rem' }}
                          onClick={handleAddExclusion}
                        >
                          Add Rule
                        </button>
                      </div>

                      {exclusions.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.85rem' }}>
                          {exclusions.map((ex, idx) => (
                            <span
                              key={`${ex.a}-${ex.b}-${idx}`}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.4rem',
                                padding: '0.32rem 0.65rem',
                                borderRadius: '999px',
                                background: 'rgba(244, 210, 122, 0.12)',
                                border: '1px solid rgba(244, 210, 122, 0.28)',
                                fontSize: '0.82rem',
                                color: 'var(--cream)',
                              }}
                            >
                              {getParticipantName(ex.a)} ↔ {getParticipantName(ex.b)}
                              <button
                                type="button"
                                aria-label="Remove exclusion rule"
                                onClick={() => handleRemoveExclusion(ex.a, ex.b)}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  border: 'none',
                                  background: 'transparent',
                                  color: 'var(--gold-soft)',
                                  cursor: 'pointer',
                                  padding: 0,
                                }}
                              >
                                <X size={13} />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}