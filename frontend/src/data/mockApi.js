import { apiPost } from '../services/api';

const API_URL = import.meta.env.VITE_API_URL || '';

const demoRooms = {
  NORTH26: {
    groupId: 'NORTH26',
    groupName: 'Winter Hacks Team Exchange',
    budget: '₹500',
    exchangeDate: '2026-12-24',
    status: 'MATCHED',
    hostId: 'p1',
    participants: [
      { id: 'p1', name: 'Tia Yume', wishlist: 'Dark chocolate, cozy desk mug, or sticky notes', status: 'ACTIVE' },
      { id: 'p2', name: 'Aarav Mehta', wishlist: 'Wireless mouse pad, filter coffee sampler', status: 'ACTIVE' },
      { id: 'p3', name: 'Riya Sharma', wishlist: 'Scented pine candle, hardcover sci-fi book', status: 'ACTIVE' },
      { id: 'p4', name: 'Kabir Nair', wishlist: 'Mechanical keycap set or warm beanie', status: 'ACTIVE' },
    ],
    exclusions: [],
    pairings: {
      p1: 'p3',
      p2: 'p1',
      p3: 'p4',
      p4: 'p2',
    },
  },
};

function makeCode() {
  const words = ['SNOW', 'PINE', 'GIFT', 'BELL', 'STAR'];
  const word = words[Math.floor(Math.random() * words.length)];
  const num = Math.floor(10 + Math.random() * 89);
  return `${word}${num}`;
}

function isPairExcluded(aId, bId, exclusions = []) {
  return exclusions.some(
    (ex) => (ex.a === aId && ex.b === bId) || (ex.a === bId && ex.b === aId)
  );
}

function unwrapOrThrow(data, fallbackMsg) {
  if (data && data.error) throw new Error(data.error);
  if (!data) throw new Error(fallbackMsg);
  return data;
}

export function isLiveBackendConfigured() {
  return Boolean(API_URL);
}

export async function createRoom({ hostName, groupName, budget, exchangeDate, wishlist }) {
  if (API_URL) {
    const data = await apiPost('/groups', {
      action: 'create_group',
      host_name: hostName,
      group_name: groupName,
      budget,
      exchange_date: exchangeDate,
      wishlist,
    });
    return unwrapOrThrow(data, 'Failed to create room');
  }

  const groupId = makeCode();
  const hostId = `p-${Date.now()}`;
  demoRooms[groupId] = {
    groupId,
    groupName,
    budget,
    exchangeDate,
    status: 'OPEN',
    hostId,
    participants: [{ id: hostId, name: hostName, wishlist, status: 'ACTIVE' }],
    exclusions: [],
    pairings: {},
  };
  return { room: structuredClone(demoRooms[groupId]), currentUserId: hostId };
}

export async function joinRoom({ groupId, name, wishlist }) {
  const code = groupId.trim().toUpperCase();
  if (API_URL) {
    const data = await apiPost('/groups', {
      action: 'join_group',
      group_id: code,
      name,
      wishlist,
    });
    return unwrapOrThrow(data, 'Room not found or already closed');
  }

  const room = demoRooms[code];
  if (!room) throw new Error(`Room "${code}" not found. Try demo code NORTH26!`);

  const existing = room.participants.find(
    (p) => p.name.toLowerCase() === name.trim().toLowerCase()
  );
  if (existing) {
    existing.wishlist = wishlist || existing.wishlist;
    if (room.status === 'OPEN') {
      existing.status = 'ACTIVE';
    }
    return { room: structuredClone(room), currentUserId: existing.id };
  }

  if (room.status === 'MATCHED') {
    throw new Error('This room has already been matched. New participants cannot join right now.');
  }

  const participantId = `p-${Date.now()}`;
  room.participants.push({
    id: participantId,
    name: name.trim(),
    wishlist,
    status: 'ACTIVE',
  });
  return { room: structuredClone(room), currentUserId: participantId };
}

export async function addExclusion(groupId, aId, bId) {
  const code = groupId.toUpperCase();
  if (aId === bId) throw new Error('Pick two different people.');

  if (API_URL) {
    const data = await apiPost('/groups', {
      action: 'add_exclusion',
      group_id: code,
      pair: [aId, bId],
    });
    return unwrapOrThrow(data, 'Failed to add exclusion rule');
  }

  const room = demoRooms[code];
  if (!room) throw new Error('Room not found');
  if (!room.exclusions) room.exclusions = [];

  if (!isPairExcluded(aId, bId, room.exclusions)) {
    room.exclusions.push({ a: aId, b: bId });
  }
  return structuredClone(room);
}

export async function removeExclusion(groupId, aId, bId) {
  const code = groupId.toUpperCase();

  if (API_URL) {
    const data = await apiPost('/groups', {
      action: 'remove_exclusion',
      group_id: code,
      pair: [aId, bId],
    });
    return unwrapOrThrow(data, 'Failed to remove exclusion rule');
  }

  const room = demoRooms[code];
  if (!room) throw new Error('Room not found');
  room.exclusions = (room.exclusions || []).filter(
    (ex) => !((ex.a === aId && ex.b === bId) || (ex.a === bId && ex.b === aId))
  );
  return structuredClone(room);
}

export async function runMatching(groupId) {
  const code = groupId.toUpperCase();
  if (API_URL) {
    const data = await apiPost('/draw', { group_id: code });
    return unwrapOrThrow(data, 'Matching failed');
  }

  const room = demoRooms[code];
  const active = room.participants.filter((p) => p.status === 'ACTIVE');
  if (active.length < 3) throw new Error('Add at least 3 active participants to run matching.');

  const exclusions = room.exclusions || [];
  let validPairings = null;

  for (let attempt = 0; attempt < 500; attempt += 1) {
    const shuffled = [...active].sort(() => Math.random() - 0.5);
    const candidate = {};
    let ok = true;

    for (let i = 0; i < shuffled.length; i += 1) {
      const giver = shuffled[i];
      const receiver = shuffled[(i + 1) % shuffled.length];
      if (isPairExcluded(giver.id, receiver.id, exclusions)) {
        ok = false;
        break;
      }
      candidate[giver.id] = receiver.id;
    }

    if (ok) {
      validPairings = candidate;
      break;
    }
  }

  if (!validPairings) {
    throw new Error('No valid matching found with those exclusions. Try removing a rule.');
  }

  room.pairings = validPairings;
  room.status = 'MATCHED';
  return structuredClone(room);
}

export async function reopenRoom(groupId) {
  const code = groupId.toUpperCase();
  if (API_URL) {
    const data = await apiPost('/groups', {
      action: 'reopen_group',
      group_id: code,
    });
    return unwrapOrThrow(data, 'Failed to reopen room');
  }

  const room = demoRooms[code];
  if (!room) throw new Error('Room not found');
  room.pairings = {};
  room.status = 'OPEN';
  return structuredClone(room);
}

export async function reportDropout(groupId, participantId) {
  const code = groupId.toUpperCase();
  if (API_URL) {
    const data = await apiPost('/dropout', {
      group_id: code,
      dropout_user_id: participantId,
    });
    return unwrapOrThrow(data, 'Dropout reassignment failed');
  }

  const room = demoRooms[code];
  const target = room.participants.find((p) => p.id === participantId);
  if (!target) throw new Error('Participant not found');
  target.status = 'DROPPED';

  const activeCount = room.participants.filter((p) => p.status === 'ACTIVE').length;

  if (activeCount < 3) {
    room.pairings = {};
    room.status = 'OPEN';
  } else {
    const giverEntry = Object.entries(room.pairings).find(([, receiver]) => receiver === participantId);
    const recipientId = room.pairings[participantId];
    if (giverEntry && recipientId) {
      room.pairings[giverEntry[0]] = recipientId;
      delete room.pairings[participantId];
    }
  }

  return structuredClone(room);
}

export function getDemoRoom() {
  return { room: structuredClone(demoRooms.NORTH26), currentUserId: 'p1' };
}