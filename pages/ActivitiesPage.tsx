import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Calendar, Clock } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Activity } from '../types';
import { getActivities, saveActivity, deleteActivity } from '../services/storageService';

export const ActivitiesPage: React.FC = () => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', date: new Date().toISOString().split('T')[0] });

  const loadData = () => {
    setActivities(getActivities().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.date) return;

    saveActivity({
      name: formData.name,
      date: formData.date
    });

    setFormData({ name: '', date: new Date().toISOString().split('T')[0] });
    setIsModalOpen(false);
    loadData();
  };

  const handleDelete = (id: string) => {
    if (confirm('คุณต้องการลบกิจกรรมนี้หรือไม่?')) {
      deleteActivity(id);
      loadData();
    }
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">กิจกรรมทั้งหมด</h2>
           <p className="text-slate-500 text-sm">สร้างและจัดการกิจกรรมสำหรับการเช็คชื่อ</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} variant="success" className="shadow-lg shadow-emerald-200">
          <Plus size={18} className="mr-1" /> สร้างกิจกรรม
        </Button>
      </div>

      <div className="grid gap-4">
        {activities.map(activity => (
          <div key={activity.id} className="glass-panel p-5 rounded-2xl flex items-center justify-between hover:shadow-lg transition-all border border-white/60 group">
             <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center flex-shrink-0">
                    <Calendar size={24} />
                </div>
                <div>
                    <h3 className="font-bold text-slate-800 text-lg">{activity.name}</h3>
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Clock size={14} />
                        <span>{new Date(activity.date).toLocaleDateString('th-TH', { dateStyle: 'long' })}</span>
                    </div>
                </div>
             </div>
             <Button 
                variant="ghost" 
                size="sm"
                onClick={() => handleDelete(activity.id)}
                className="text-slate-400 hover:text-red-500 hover:bg-red-50"
             >
                <Trash2 size={18} />
             </Button>
          </div>
        ))}

        {activities.length === 0 && (
          <div className="py-16 text-center text-slate-400 bg-white/50 rounded-2xl border border-dashed border-slate-300">
            <Calendar size={48} className="mx-auto mb-2 opacity-50" />
            <p>ยังไม่มีกิจกรรม</p>
          </div>
        )}
      </div>

      {/* Add Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="สร้างกิจกรรมใหม่">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">ชื่อกิจกรรม</label>
            <input 
              type="text" 
              required
              placeholder="เช่น เข้าแถวหน้าเสาธง"
              className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">วันที่</label>
            <input 
              type="date" 
              required
              className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              value={formData.date}
              onChange={e => setFormData({...formData, date: e.target.value})}
            />
          </div>
          <div className="pt-2">
             <Button type="submit" variant="success" className="w-full">บันทึกกิจกรรม</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};