import { Room, Cleaner, Site, RoomStatus } from '../types';

const ROOMS_KEY = 'scape_rooms';
const CLEANERS_KEY = 'scape_cleaners';

// Mock initial data if empty
const INITIAL_CLEANERS: Cleaner[] = [
  { id: 'c1', name: 'CleanTeam Alpha', isAvailable: true, isSignedIn: false, currentSite: Site.MERIVALE, assignedRooms: [] },
  { id: 'c2', name: 'Sparkle Corp', isAvailable: true, isSignedIn: false, currentSite: Site.SOUTH_BANK, assignedRooms: [] },
  { id: 'c3', name: 'Jane Doe Services', isAvailable: false, isSignedIn: false, assignedRooms: [] },
];

export const getRooms = (): Room[] => {
  const data = localStorage.getItem(ROOMS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveRooms = (rooms: Room[]) => {
  localStorage.setItem(ROOMS_KEY, JSON.stringify(rooms));
};

export const getCleaners = (): Cleaner[] => {
  const data = localStorage.getItem(CLEANERS_KEY);
  return data ? JSON.parse(data) : INITIAL_CLEANERS;
};

export const saveCleaners = (cleaners: Cleaner[]) => {
  localStorage.setItem(CLEANERS_KEY, JSON.stringify(cleaners));
};

export const clearData = () => {
  localStorage.removeItem(ROOMS_KEY);
  localStorage.removeItem(CLEANERS_KEY);
};