export interface Member {
  id: string;
  name: string;
  studentId: string;
  photoUrl: string; // Base64 or URL
  createdAt: string;
}

export interface Activity {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  createdAt: string;
}

export interface Attendance {
  id: string;
  memberId: string;
  activityId: string;
  timestamp: string;
  status: 'present' | 'late' | 'absent';
}

export type Tab = 'scan' | 'members' | 'activities' | 'reports';

export interface ScanResult {
  success: boolean;
  member?: Member;
  message: string;
}