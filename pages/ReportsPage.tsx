import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getAttendances, getMembers, getActivities } from '../services/storageService';
import { Attendance, Member, Activity } from '../types';
import { Download, Filter } from 'lucide-react';
import { Button } from '../components/ui/Button';

interface ReportRow {
  id: string;
  memberName: string;
  memberId: string;
  activityName: string;
  timestamp: string;
  status: string;
}

export const ReportsPage: React.FC = () => {
  const [rows, setRows] = useState<ReportRow[]>([]);
  const [stats, setStats] = useState<{name: string, count: number}[]>([]);
  const [filterActivity, setFilterActivity] = useState('');
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    const rawAttendances = getAttendances();
    const members = getMembers();
    const actList = getActivities();
    
    setActivities(actList);

    // Prepare Table Data
    const formattedRows = rawAttendances.map(att => {
      const member = members.find(m => m.id === att.memberId);
      const activity = actList.find(a => a.id === att.activityId);
      return {
        id: att.id,
        memberName: member?.name || 'Unknown',
        memberId: member?.studentId || '-',
        activityId: att.activityId,
        activityName: activity?.name || 'Unknown',
        timestamp: att.timestamp,
        status: att.status
      };
    }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    setRows(formattedRows);

    // Prepare Chart Data (Top 5 Activities by attendance)
    const counts: Record<string, number> = {};
    rawAttendances.forEach(a => {
      const name = actList.find(act => act.id === a.activityId)?.name || 'Unknown';
      counts[name] = (counts[name] || 0) + 1;
    });

    const chartData = Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    
    setStats(chartData);

  }, []);

  const displayedRows = filterActivity 
    ? rows.filter(r => r.activityId === filterActivity)
    : rows;

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">รายงานสรุป</h2>
           <p className="text-slate-500 text-sm">ข้อมูลสถิติและการเข้าเรียน</p>
        </div>
        <Button variant="secondary" onClick={() => alert("ส่งออกไฟล์ CSV (Demo)")}>
          <Download size={18} className="mr-2" /> ส่งออกรายงาน
        </Button>
      </div>

      {/* Chart Section */}
      <div className="glass-panel p-6 rounded-2xl shadow-lg border border-white/60">
        <h3 className="text-lg font-semibold text-slate-700 mb-4">กิจกรรมที่มีผู้เข้าร่วมสูงสุด 5 อันดับ</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" stroke="#64748b" fontSize={12} tick={{dy: 5}} />
              <YAxis stroke="#64748b" fontSize={12} allowDecimals={false} />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                cursor={{fill: '#f1f5f9'}}
              />
              <Bar dataKey="count" fill="url(#colorGradient)" radius={[6, 6, 0, 0]} barSize={50} />
              <defs>
                <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity={1}/>
                  <stop offset="100%" stopColor="#6366f1" stopOpacity={0.8}/>
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Table Section */}
      <div className="glass-panel rounded-2xl shadow-lg border border-white/60 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-white/50 flex flex-wrap gap-4 items-center justify-between">
           <div className="flex items-center gap-2 text-slate-600 font-medium">
             <Filter size={18} />
             <span>กรองข้อมูล</span>
           </div>
           <select 
             className="px-3 py-1.5 rounded-lg border border-slate-200 text-sm bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
             value={filterActivity}
             onChange={(e) => setFilterActivity(e.target.value)}
           >
             <option value="">ทั้งหมด</option>
             {activities.map(a => (
               <option key={a.id} value={a.id}>{a.name}</option>
             ))}
           </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-semibold">
              <tr>
                <th className="px-6 py-4">ชื่อ-นามสกุล</th>
                <th className="px-6 py-4">รหัส</th>
                <th className="px-6 py-4">กิจกรรม</th>
                <th className="px-6 py-4">เวลา</th>
                <th className="px-6 py-4">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayedRows.map(row => (
                <tr key={row.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-3 font-medium text-slate-900">{row.memberName}</td>
                  <td className="px-6 py-3">{row.memberId}</td>
                  <td className="px-6 py-3">{row.activityName}</td>
                  <td className="px-6 py-3">{new Date(row.timestamp).toLocaleString('th-TH')}</td>
                  <td className="px-6 py-3">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      เข้าเรียน
                    </span>
                  </td>
                </tr>
              ))}
              {displayedRows.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-400">
                    ไม่พบข้อมูล
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};