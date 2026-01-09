
export interface Topic {
  id: string;
  name: string;
  notes: string;
  marks: [boolean, boolean, boolean, boolean];
  markTimestamps: (number | null)[]; // Stores when each mark was completed
  subjectId: string;
}

export interface Subject {
  id: string;
  name: string;
}

export interface AppState {
  subjects: Subject[];
  topics: Topic[];
}

export type TopicStatus = 'OVERDUE' | 'DUE_TODAY' | 'COMPLETED' | 'IN_PROGRESS' | 'PENDING';

export const VIDAMBU_INTERVALS = [
  0,                  // Mark 1: Immediate/Manual
  3 * 24 * 60 * 60 * 1000, // Mark 2: 3 days after Mark 1
  7 * 24 * 60 * 60 * 1000, // Mark 3: 7 days after Mark 2
  0                   // Mark 4: Final Exam Revision (Manual)
];
