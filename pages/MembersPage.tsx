import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Search, User } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Member } from '../types';
import { getMembers, saveMember, deleteMember } from '../services/storageService';

export const MembersPage: React.FC = () => {
  const [members, setMembers] = useState<Member[]>([]);
  const [filteredMembers, setFilteredMembers] = useState<Member[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({ name: '', studentId: '', photoUrl: '' });

  const loadData = () => {
    const data = getMembers();
    setMembers(data);
    setFilteredMembers(data);
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const lower = searchTerm.toLowerCase();
    setFilteredMembers(members.filter(m => 
      m.name.toLowerCase().includes(lower) || 
      m.studentId.toLowerCase().includes(lower)
    ));
  }, [searchTerm, members]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.studentId) return;

    // Use a placeholder image if none provided
    const photo = formData.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name)}&background=random`;

    saveMember({
      name: formData.name,
      studentId: formData.studentId,
      photoUrl: photo
    });

    setFormData({ name: '', studentId: '', photoUrl: '' });
    setIsModalOpen(false);
    loadData();
  };

  const handleDelete = (id: string) => {
    if (confirm('คุณต้องการลบสมาชิกรายนี้หรือไม่?')) {
      deleteMember(id);
      loadData();
    }
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">รายชื่อสมาชิก</h2>
           <p className="text-slate-500 text-sm">จัดการข้อมูลนักเรียนและบุคลากร</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="shadow-lg shadow-indigo-200">
          <Plus size={18} className="mr-1" /> เพิ่มสมาชิกใหม่
        </Button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search size={18} className="text-slate-400" />
        </div>
        <input
          type="text"
          placeholder="ค้นหาชื่อ หรือ รหัสนักเรียน..."
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white/80 backdrop-blur shadow-sm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredMembers.map(member => (
          <div key={member.id} className="glass-panel p-4 rounded-xl flex items-center gap-4 hover:shadow-lg transition-all duration-300 border border-white/60 group">
            <div className="h-12 w-12 rounded-full overflow-hidden bg-slate-100 flex-shrink-0 border-2 border-white shadow-sm">
              <img src={member.photoUrl} alt={member.name} className="h-full w-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-slate-800 truncate">{member.name}</h3>
              <p className="text-xs text-slate-500">ID: {member.studentId}</p>
            </div>
            <button 
              onClick={() => handleDelete(member.id)}
              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
        {filteredMembers.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-400 bg-white/50 rounded-xl border border-dashed border-slate-300">
            <User size={48} className="mx-auto mb-2 opacity-50" />
            <p>ไม่พบข้อมูลสมาชิก</p>
          </div>
        )}
      </div>

      {/* Add Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="เพิ่มสมาชิกใหม่">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">ชื่อ-นามสกุล</label>
            <input 
              type="text" 
              required
              className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">รหัสนักเรียน</label>
            <input 
              type="text" 
              required
              className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              value={formData.studentId}
              onChange={e => setFormData({...formData, studentId: e.target.value})}
            />
          </div>
          <div className="pt-2">
             <Button type="submit" className="w-full">บันทึกข้อมูล</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};