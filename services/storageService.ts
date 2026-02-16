import { Member, Activity, Attendance } from '../types';

const KEYS = {
  MEMBERS: 'app_members',
  ACTIVITIES: 'app_activities',
  ATTENDANCE: 'app_attendance',
};

// Helper to generate IDs
const generateId = () => Math.random().toString(36).substr(2, 9);

// --- Members ---
export const getMembers = (): Member[] => {
  const data = localStorage.getItem(KEYS.MEMBERS);
  return data ? JSON.parse(data) : [];
};

export const saveMember = (member: Omit<Member, 'id' | 'createdAt'> & { id?: string }): Member => {
  const members = getMembers();
  if (member.id) {
    const index = members.findIndex(m => m.id === member.id);
    if (index !== -1) {
      const updated = { ...members[index], ...member, createdAt: members[index].createdAt };
      members[index] = updated;
      localStorage.setItem(KEYS.MEMBERS, JSON.stringify(members));
      return updated;
    }
  }
  const newMember: Member = {
    ...member,
    id: generateId(),
    createdAt: new Date().toISOString()
  };
  members.push(newMember);
  localStorage.setItem(KEYS.MEMBERS, JSON.stringify(members));
  return newMember;
};

export const deleteMember = (id: string) => {
  const members = getMembers().filter(m => m.id !== id);
  localStorage.setItem(KEYS.MEMBERS, JSON.stringify(members));
};

// --- Activities ---
export const getActivities = (): Activity[] => {
  const data = localStorage.getItem(KEYS.ACTIVITIES);
  return data ? JSON.parse(data) : [];
};

export const saveActivity = (activity: Omit<Activity, 'id' | 'createdAt'> & { id?: string }): Activity => {
  const activities = getActivities();
  if (activity.id) {
    const index = activities.findIndex(a => a.id === activity.id);
    if (index !== -1) {
      const updated = { ...activities[index], ...activity, createdAt: activities[index].createdAt };
      activities[index] = updated;
      localStorage.setItem(KEYS.ACTIVITIES, JSON.stringify(activities));
      return updated;
    }
  }
  const newActivity: Activity = {
    ...activity,
    id: generateId(),
    createdAt: new Date().toISOString()
  };
  activities.push(newActivity);
  localStorage.setItem(KEYS.ACTIVITIES, JSON.stringify(activities));
  return newActivity;
};

export const deleteActivity = (id: string) => {
  const activities = getActivities().filter(a => a.id !== id);
  localStorage.setItem(KEYS.ACTIVITIES, JSON.stringify(activities));
};

// --- Attendance ---
export const getAttendances = (): Attendance[] => {
  const data = localStorage.getItem(KEYS.ATTENDANCE);
  return data ? JSON.parse(data) : [];
};

export const recordAttendance = (memberId: string, activityId: string): boolean => {
  const attendances = getAttendances();
  // Check if already checked in today for this activity
  const today = new Date().toISOString().split('T')[0];
  
  const existing = attendances.find(a => 
    a.memberId === memberId && 
    a.activityId === activityId && 
    a.timestamp.startsWith(today)
  );

  if (existing) return false; // Already checked in

  const newRecord: Attendance = {
    id: generateId(),
    memberId,
    activityId,
    timestamp: new Date().toISOString(),
    status: 'present'
  };
  attendances.push(newRecord);
  localStorage.setItem(KEYS.ATTENDANCE, JSON.stringify(attendances));
  return true;
};

// --- Initial Data Seed (Optional) ---
export const seedData = () => {
  if (getActivities().length === 0) {
    saveActivity({ name: 'เข้าแถวเคารพธงชาติ', date: new Date().toISOString().split('T')[0] });
    saveActivity({ name: 'กิจกรรมชุมนุม', date: new Date().toISOString().split('T')[0] });
  }
};