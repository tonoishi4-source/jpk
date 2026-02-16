import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, RefreshCw, UserCheck, AlertCircle, Play, Square } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Activity, Member } from '../types';
import { getActivities, getMembers, recordAttendance, getAttendances } from '../services/storageService';

interface ScanPageProps {
  onScanSuccess: () => void;
}

export const ScanPage: React.FC<ScanPageProps> = ({ onScanSuccess }) => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [selectedActivityId, setSelectedActivityId] = useState<string>('');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [lastScan, setLastScan] = useState<{ member: Member; status: 'success' | 'duplicate' } | null>(null);
  const [todayStats, setTodayStats] = useState(0);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Load initial data
  useEffect(() => {
    const allActivities = getActivities();
    // Sort by date desc
    const sorted = allActivities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setActivities(sorted);
    if (sorted.length > 0) {
      setSelectedActivityId(sorted[0].id);
    }
    updateStats(sorted[0]?.id || '');
  }, []);

  useEffect(() => {
    if (selectedActivityId) updateStats(selectedActivityId);
  }, [selectedActivityId, lastScan]); // Update stats when scan happens

  const updateStats = (actId: string) => {
    if (!actId) return;
    const today = new Date().toISOString().split('T')[0];
    const recs = getAttendances().filter(a => a.activityId === actId && a.timestamp.startsWith(today));
    setTodayStats(recs.length);
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsCameraActive(true);
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("ไม่สามารถเข้าถึงกล้องได้");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const handleScan = () => {
    if (!selectedActivityId) {
      alert("กรุณาเลือกกิจกรรมก่อน");
      return;
    }

    // SIMULATION LOGIC
    // In a real app, we would send the frame to an API or use face-api.js
    const members = getMembers();
    if (members.length === 0) {
      alert("ไม่พบข้อมูลสมาชิกในระบบ");
      return;
    }

    // Simulate finding a random member for demo purposes
    // Or try to match if we had real recognition
    const randomMember = members[Math.floor(Math.random() * members.length)];
    
    // Simulate processing delay
    const isSuccess = recordAttendance(randomMember.id, selectedActivityId);

    setLastScan({
      member: randomMember,
      status: isSuccess ? 'success' : 'duplicate'
    });

    if (isSuccess) {
        onScanSuccess();
    }
    
    // Clear message after 3 seconds
    setTimeout(() => setLastScan(null), 3000);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in slide-in-from-bottom-4 duration-500">
      {/* Left Column: Camera */}
      <div className="md:col-span-2 space-y-4">
        <div className="glass-panel p-6 rounded-2xl shadow-xl border border-white/50 relative overflow-hidden">
          
          {/* Activity Selector */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-2">เลือกกิจกรรม</label>
            <div className="relative">
              <select 
                value={selectedActivityId}
                onChange={(e) => setSelectedActivityId(e.target.value)}
                className="w-full appearance-none bg-white border border-slate-200 text-slate-700 py-3 px-4 pr-8 rounded-xl leading-tight focus:outline-none focus:bg-white focus:border-indigo-500 shadow-sm"
              >
                {activities.map(a => (
                  <option key={a.id} value={a.id}>{a.name} ({new Date(a.date).toLocaleDateString('th-TH')})</option>
                ))}
                {activities.length === 0 && <option value="">ไม่พบกิจกรรม</option>}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-700">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
              </div>
            </div>
          </div>

          {/* Camera Viewport */}
          <div className="relative aspect-video bg-slate-900 rounded-xl overflow-hidden shadow-inner mb-4 group">
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              muted 
              className={`w-full h-full object-cover ${!isCameraActive ? 'hidden' : ''}`} 
            />
            
            {!isCameraActive && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 bg-slate-100">
                <Camera size={48} className="mb-2 opacity-50" />
                <p>กล้องปิดอยู่</p>
              </div>
            )}

            {/* Scanning Overlay (Visual only) */}
            {isCameraActive && (
               <div className="absolute inset-0 pointer-events-none">
                 <div className="w-64 h-64 border-2 border-indigo-400/70 rounded-2xl absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col justify-between p-2">
                    <div className="flex justify-between">
                        <div className="w-4 h-4 border-t-2 border-l-2 border-white"></div>
                        <div className="w-4 h-4 border-t-2 border-r-2 border-white"></div>
                    </div>
                    <div className="flex justify-between">
                        <div className="w-4 h-4 border-b-2 border-l-2 border-white"></div>
                        <div className="w-4 h-4 border-b-2 border-r-2 border-white"></div>
                    </div>
                 </div>
                 {/* Scan Line Animation */}
                 <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-1 bg-indigo-400/50 blur-sm animate-[pulse_2s_infinite]"></div>
               </div>
            )}

            {/* Result Overlay */}
            {lastScan && (
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-20">
                <div className={`px-6 py-3 rounded-full shadow-lg backdrop-blur-md flex items-center gap-3 animate-in slide-in-from-bottom-2 ${lastScan.status === 'success' ? 'bg-emerald-500/90 text-white' : 'bg-amber-500/90 text-white'}`}>
                  {lastScan.status === 'success' ? <UserCheck size={20} /> : <AlertCircle size={20} />}
                  <div>
                    <p className="font-bold">{lastScan.member.name}</p>
                    <p className="text-xs opacity-90">{lastScan.status === 'success' ? 'บันทึกสำเร็จ' : 'บันทึกซ้ำ'}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex gap-3">
            {!isCameraActive ? (
              <Button onClick={startCamera} className="flex-1" variant="primary">
                <Play size={18} className="mr-2" /> เปิดกล้อง
              </Button>
            ) : (
              <Button onClick={stopCamera} className="flex-1" variant="danger">
                <Square size={18} className="mr-2" /> ปิดกล้อง
              </Button>
            )}
            
            <Button 
              onClick={handleScan} 
              disabled={!isCameraActive || !selectedActivityId} 
              variant="success"
              className="flex-1"
            >
              <UserCheck size={18} className="mr-2" /> สแกน (จำลอง)
            </Button>
          </div>
        </div>
      </div>

      {/* Right Column: Stats & Recent */}
      <div className="space-y-4">
        {/* Stats Card */}
        <div className="glass-panel p-6 rounded-2xl shadow-lg border border-white/50 bg-gradient-to-br from-indigo-500 to-violet-600 text-white">
          <h3 className="text-indigo-100 text-sm font-medium mb-1">ผู้เข้าร่วมวันนี้</h3>
          <div className="flex items-end gap-2">
            <span className="text-4xl font-bold">{todayStats}</span>
            <span className="text-indigo-200 mb-1">คน</span>
          </div>
          <div className="mt-4 pt-4 border-t border-indigo-400/30 flex items-center justify-between text-xs text-indigo-100">
            <span>กิจกรรม: {activities.find(a => a.id === selectedActivityId)?.name || '-'}</span>
          </div>
        </div>

        {/* Instructions */}
        <div className="glass-panel p-5 rounded-2xl shadow-md border border-white/60">
            <h4 className="font-semibold text-slate-700 mb-2 flex items-center gap-2">
                <RefreshCw size={16} className="text-indigo-500"/> วิธีใช้งาน
            </h4>
            <ul className="text-sm text-slate-600 space-y-2 list-disc pl-4">
                <li>เลือกกิจกรรมที่ต้องการบันทึก</li>
                <li>กดเปิดกล้อง และอนุญาตการเข้าถึง</li>
                <li>ให้สมาชิกยืนหน้ากล้อง</li>
                <li>กดปุ่ม "สแกน" เพื่อบันทึก</li>
            </ul>
        </div>
      </div>
    </div>
  );
};