import React, { useState, useEffect } from 'react';
import { Camera, Users, Calendar, PieChart, School } from 'lucide-react';
import { ScanPage } from './pages/ScanPage';
import { MembersPage } from './pages/MembersPage';
import { ActivitiesPage } from './pages/ActivitiesPage';
import { ReportsPage } from './pages/ReportsPage';
import { Tab } from './types';
import { seedData } from './services/storageService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('scan');
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    // Initialize mock data
    seedData();
  }, []);

  const handleScanSuccess = () => {
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const navItems = [
    { id: 'scan', label: 'สแกน', icon: Camera },
    { id: 'members', label: 'สมาชิก', icon: Users },
    { id: 'activities', label: 'กิจกรรม', icon: Calendar },
    { id: 'reports', label: 'รายงาน', icon: PieChart },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 font-sans pb-20 md:pb-6">
      
      {/* Header with Logo */}
      <header className="sticky top-0 z-30 w-full bg-white/80 backdrop-blur-md border-b border-white/40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-4">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-pink-600 to-purple-600 rounded-full blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>
                <img 
                  src="https://itals.kku.ac.th/ups/myfile/68ddea1b106dc.png" 
                  alt="School Logo" 
                  className="relative h-14 w-auto object-contain drop-shadow-md bg-white rounded-full p-1"
                />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-700 to-purple-700">
                  โรงเรียนจอมศรีพิทยาคาร
                </h1>
                <p className="text-xs text-slate-500 font-medium">ระบบบันทึกการเข้าร่วมกิจกรรม (Attendance System)</p>
              </div>
            </div>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex space-x-2">
              {navItems.map((item) => {
                 const Icon = item.icon;
                 const isActive = activeTab === item.id;
                 return (
                   <button
                     key={item.id}
                     onClick={() => setActiveTab(item.id as Tab)}
                     className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                       isActive 
                         ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md' 
                         : 'text-slate-600 hover:bg-white hover:text-indigo-600'
                     }`}
                   >
                     <Icon size={18} />
                     {item.label}
                   </button>
                 )
              })}
            </div>

            {/* Mobile Title (shown only on small screens) */}
            <div className="sm:hidden text-right">
              <h1 className="text-sm font-bold text-indigo-900">ระบบเช็คชื่อ</h1>
              <span className="inline-block w-2 h-2 rounded-full bg-green-500"></span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'scan' && <ScanPage onScanSuccess={handleScanSuccess} />}
        {activeTab === 'members' && <MembersPage />}
        {activeTab === 'activities' && <ActivitiesPage />}
        {activeTab === 'reports' && <ReportsPage />}
      </main>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-slate-200 p-2 z-40 pb-safe">
        <div className="flex justify-around items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as Tab)}
                className={`flex flex-col items-center justify-center p-2 rounded-xl w-16 transition-all duration-200 ${
                  isActive ? 'text-indigo-600 bg-indigo-50' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <Icon size={24} className={`mb-1 transition-transform ${isActive ? 'scale-110' : ''}`} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Toast Notification */}
      {showToast && (
        <div className="fixed bottom-20 md:bottom-10 right-1/2 md:right-10 transform translate-x-1/2 md:translate-x-0 z-50 animate-in slide-in-from-bottom-5 fade-in duration-300">
          <div className="bg-slate-800 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-3">
             <div className="bg-green-500 rounded-full p-1">
               <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
             </div>
             <span className="font-medium">บันทึกข้อมูลสำเร็จ</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;