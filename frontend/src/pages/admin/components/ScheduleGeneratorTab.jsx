import React, { useState } from 'react';
import axiosClient from '../../../api/axiosClient';
import { Calendar, PlusCircle, CheckCircle2, AlertCircle, X, Clock, Stethoscope } from 'lucide-react';

const ScheduleGeneratorTab = ({ doctors = [] }) => {
  const [genForm, setGenForm] = useState({
    doctorId: doctors.length > 0 ? doctors[0].id : '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
    shift: 'BOTH',
    durationMinutes: 15
  });
  const [loading, setLoading] = useState(false);
  const [genMsg, setGenMsg] = useState('');
  const [error, setError] = useState('');

  const handleGenerateSlots = async (e) => {
    e.preventDefault();
    setGenMsg('');
    setError('');
    setLoading(true);
    try {
      const res = await axiosClient.post('/admin/schedules/generate', {
        doctorId: Number(genForm.doctorId),
        startDate: genForm.startDate,
        endDate: genForm.endDate,
        slotDurationMinutes: Number(genForm.durationMinutes),
        morningShift: genForm.shift === 'MORNING' || genForm.shift === 'BOTH',
        afternoonShift: genForm.shift === 'AFTERNOON' || genForm.shift === 'BOTH'
      });
      if (res.success) {
        setGenMsg(`Tự động sinh thành công ${res.data?.length || 0} slot khám trống cho Bác sĩ!`);
      }
    } catch (err) {
      setError(err.message || 'Lỗi sinh slot khám');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-gray-800 text-sm flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-600" />
            Tự Động Sinh Ca Khám & Slot Thời Gian
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Tạo nhanh các khung giờ khám bệnh (15 phút/slot) cho bác sĩ theo ca Sáng (08:00 - 12:00) và ca Chiều (13:30 - 17:30)
          </p>
        </div>
      </div>

      {genMsg && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-800 text-xs rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-600" />
            <span>{genMsg}</span>
          </div>
          <button onClick={() => setGenMsg('')}><X className="w-4 h-4" /></button>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 text-xs rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError('')}><X className="w-4 h-4" /></button>
        </div>
      )}

      <form onSubmit={handleGenerateSlots} className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs items-end">
        <div>
          <label className="block font-bold text-gray-700 mb-1">Bác sĩ phụ trách:</label>
          <select
            value={genForm.doctorId}
            onChange={(e) => setGenForm({ ...genForm, doctorId: e.target.value })}
            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 font-medium outline-hidden"
            required
          >
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.user?.fullName} ({d.department?.name})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-bold text-gray-700 mb-1">Từ ngày:</label>
          <input
            type="date"
            required
            value={genForm.startDate}
            onChange={(e) => setGenForm({ ...genForm, startDate: e.target.value })}
            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 font-bold outline-hidden"
          />
        </div>

        <div>
          <label className="block font-bold text-gray-700 mb-1">Đến ngày:</label>
          <input
            type="date"
            required
            value={genForm.endDate}
            onChange={(e) => setGenForm({ ...genForm, endDate: e.target.value })}
            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 font-bold outline-hidden"
          />
        </div>

        <div>
          <label className="block font-bold text-gray-700 mb-1">Ca làm việc:</label>
          <select
            value={genForm.shift}
            onChange={(e) => setGenForm({ ...genForm, shift: e.target.value })}
            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 font-medium outline-hidden"
          >
            <option value="BOTH">Cả Sáng & Chiều</option>
            <option value="MORNING">Chỉ Ca Sáng (08:00 - 12:00)</option>
            <option value="AFTERNOON">Chỉ Ca Chiều (13:30 - 17:30)</option>
          </select>
        </div>

        <div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm flex items-center justify-center gap-1.5 transition disabled:opacity-50"
          >
            <PlusCircle className="w-4 h-4" />
            {loading ? 'Đang sinh slot...' : 'Tạo Lịch Khám'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ScheduleGeneratorTab;
