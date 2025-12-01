export enum Site {
  MERIVALE = 'Merivale',
  SOUTH_BANK = 'South Bank',
  TRIBUNE = 'Tribune'
}

export enum RoomStatus {
  PENDING = 'Pending', // Awaiting Assignment
  ASSIGNED = 'Assigned', // Assigned - Not Started
  IN_PROGRESS = 'In Progress', // In Progress
  CLEANED = 'Cleaned', // Awaiting Supervisor Confirmation
  VERIFIED = 'Verified' // Completed
}

export interface Cleaner {
  id: string;
  name: string;
  isAvailable: boolean;
  isSignedIn: boolean; // New: Track if they are currently working
  lastSignIn?: string; // ISO Date
  currentSite?: Site;
  assignedRooms: string[]; // Room IDs
}

export interface Room {
  id: string;
  number: string;
  site: Site;
  status: RoomStatus;
  assignedTo?: string; // Cleaner ID (Target)
  cleanedBy?: string; // Cleaner ID (Actual performer)
  cleanedAt?: string; // ISO Date of completion
  lastUpdated: string; // ISO Date
  notes?: string;
}

export interface ImportResult {
  room: Room;
  isDuplicate: boolean;
  existingStatus?: RoomStatus;
}