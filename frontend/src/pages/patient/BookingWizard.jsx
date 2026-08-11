import React, { useState, useEffect } from 'react';
import axiosClient from '../../api/axiosClient';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Calendar,
  Clock,
  User,
  AlertCircle,
  CheckCircle2,
  Stethoscope,
  PlusCircle,
  ArrowRight
} from 'lucide-react';
import PaymentModal from './PaymentModal';

const BookingWizard = ({ doctor, onClose }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);

  const [profiles, setProfiles] = useState([]);
  const [selectedProfileId, setSelectedProfileId] = useState('');
  const [symptoms, setSymptoms] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdAppointment, setCreatedAppointment] = useState(null);

  // New Profile inline form state
  const [showAddProfile, setShowAddProfile] = useState(false);
  const [newProfile, setNewProfile] = useState({
    fullName: '',
    gender: 'NAM',
    dob: '1995-01-01',
    phoneNumber: '',
    identityCard: ''
  });

  useEffect(() => {
    if (doctor) {
      fetchSlots(date);
      fetchProfiles();
    }
  }, [doctor, date]);

  const fetchSlots = async (selectedDate) => {
    setLoadingSlots(true);
    try {
      const res = await axiosClient.get(`/slots?doctorId=${doctor.id}&date=${selectedDate}`);
      if (res.success) {
        setSlots(res.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingSlots(false);
    }
  };

  const fetchProfiles = async () => {
    if (!user) return;
    try {
      const res = await axiosClient.get('/patient/profiles');
      if (res.success) {
        setProfiles(res.data || []);
        if (res.data && res.data.length > 0) {
          setSelectedProfileId(res.data[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddProfileSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axiosClient.post('/patient/profiles', newProfile);
      if (res.success) {
        setProfiles([...profiles, res.data]);
        setSelectedProfileId(res.data.id);
        setShowAddProfile(false);
      }
    } catch (err) {
      alert(err.message || 'Thêm hồ sơ thất bại');
    }
  };

  const handleBook = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!selectedSlot) {
      setError('Vui lòng chọn khung giờ khám!');
      return;
    }
    if (!selectedProfileId) {
      setError('Vui lòng chọn hồ sơ bệnh nhân!');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const res = await axiosClient.post('/patient/appointments/book', {
        profileId: selectedProfileId,
        slotId: selectedSlot.id,
        symptoms: symptoms
      });

      if (res.success && res.data) {
        setCreatedAppointment(res.data);
      }
    } catch (err) {
      setError(err.message || 'Slot này vừa có người đặt hoặc đã xảy ra lỗi');
      // Refresh slots in case of lock conflict
      fetchSlots(date);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-100 overflow-hidden my-8 relative animate-in fade-in zoom-in duration-200">

        {/* Modal Header */}
        <div className="bg-gradient-to-r from-teal-700 to-emerald-600 p-6 text-white flex justify-between items-start">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-white font-bold text-xl backdrop-blur-sm">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider text-teal-100 font-semibold">
                {doctor.department?.name}
              </span>
              <h3 className="text-lg font-extrabold">{doctor.user?.fullName}</h3>
              <p className="text-xs text-teal-100 mt-0.5">
                Phí khám: <span className="font-bold text-yellow-300">{Number(doctor.consultationFee).toLocaleString('vi-VN')} VNĐ</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto custom-scrollbar">

          {error && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Step 1: Pick Date & Slot */}
          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-teal-600" />
              1. Chọn ngày và Khung giờ khám:
            </label>

            <input
              type="date"
              value={date}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => {
                setDate(e.target.value);
                setSelectedSlot(null);
              }}
              className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />

            <div className="pt-2">
              {loadingSlots ? (
                <div className="text-xs text-slate-500 py-4 text-center">Đang tải danh sách khung giờ...</div>
              ) : slots.length === 0 ? (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 text-center">
                  Bác sĩ chưa có lịch làm việc trong ngày này. Vui lòng chọn ngày khác.
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                  {slots.map((s) => {
                    const isSelected = selectedSlot?.id === s.id;
                    const isAvailable = s.status === 'AVAILABLE';
                    return (
                      <button
                        key={s.id}
                        disabled={!isAvailable}
                        onClick={() => setSelectedSlot(s)}
                        className={`py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 border ${
                          isSelected
                            ? 'bg-teal-600 text-white border-teal-600 shadow-md'
                            : isAvailable
                            ? 'bg-slate-50 text-slate-700 border-slate-200 hover:border-teal-400 hover:bg-teal-50'
                            : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed line-through'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>{s.startTime?.substring(0, 5)}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Step 2: Pick Patient Profile */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <User className="w-4 h-4 text-teal-600" />
                2. Chọn Hồ sơ khám:
              </label>
              <button
                type="button"
                onClick={() => setShowAddProfile(!showAddProfile)}
                className="text-xs font-bold text-teal-600 hover:underline flex items-center gap-1"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                + Tạo hồ sơ người thân
              </button>
            </div>

            {/* Inline Add Profile Form */}
            {showAddProfile && (
              <form onSubmit={handleAddProfileSubmit} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                <h4 className="text-xs font-bold text-slate-800">Thêm Hồ sơ Người Thân Mới</h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <input
                    type="text"
                    required
                    placeholder="Họ và tên"
                    value={newProfile.fullName}
                    onChange={(e) => setNewProfile({ ...newProfile, fullName: e.target.value })}
                    className="p-2 border rounded-lg"
                  />
                  <select
                    value={newProfile.gender}
                    onChange={(e) => setNewProfile({ ...newProfile, gender: e.target.value })}
                    className="p-2 border rounded-lg"
                  >
                    <option value="NAM">Nam</option>
                    <option value="NU">Nữ</option>
                  </select>
                  <input
                    type="date"
                    required
                    value={newProfile.dob}
                    onChange={(e) => setNewProfile({ ...newProfile, dob: e.target.value })}
                    className="p-2 border rounded-lg"
                  />
                  <input
                    type="text"
                    placeholder="Số điện thoại"
                    value={newProfile.phoneNumber}
                    onChange={(e) => setNewProfile({ ...newProfile, phoneNumber: e.target.value })}
                    className="p-2 border rounded-lg"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAddProfile(false)}
                    className="px-3 py-1 bg-slate-200 text-xs rounded-lg font-medium"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1 bg-teal-600 text-white text-xs font-bold rounded-lg"
                  >
                    Lưu Hồ Sơ
                  </button>
                </div>
              </form>
            )}

            {profiles.length === 0 ? (
              <div className="text-xs text-slate-500 italic p-3 bg-slate-50 rounded-xl">
                Chưa có hồ sơ khám. Vui lòng bấm vào nút "+ Tạo hồ sơ người thân" để bắt đầu.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {profiles.map((p) => {
                  const isSelected = selectedProfileId === p.id;
                  return (
                    <div
                      key={p.id}
                      onClick={() => setSelectedProfileId(p.id)}
                      className={`p-3 rounded-2xl border cursor-pointer transition flex items-center justify-between ${
                        isSelected
                          ? 'bg-teal-50 border-teal-600 text-teal-900 shadow-xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <div>
                        <span className="block text-xs font-bold">{p.fullName}</span>
                        <span className="block text-[11px] text-slate-500">
                          {p.gender === 'NAM' ? 'Nam' : 'Nữ'} • NS: {p.dob}
                        </span>
                      </div>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-teal-600" />}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Step 3: Clinical Symptoms */}
          <div className="space-y-2 pt-4 border-t border-slate-100">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              3. Mô tả triệu chứng bệnh sơ bộ:
            </label>
            <textarea
              rows={3}
              placeholder="Nhập triệu chứng của bạn (ví dụ: đau đầu, sốt nhẹ 2 ngày nay...)"
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition"
          >
            Hủy bỏ
          </button>
          <button
            onClick={handleBook}
            disabled={submitting || !selectedSlot}
            className="px-6 py-2.5 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-teal-600/20 flex items-center gap-2 transition disabled:opacity-50"
          >
            {submitting ? 'Đang giữ chỗ...' : (
              <>
                <span>Xác nhận & Thanh toán</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

      </div>

      {/* Simulated VNPay Payment Modal */}
      {createdAppointment && (
        <PaymentModal
          appointment={createdAppointment}
          onSuccess={() => {
            setCreatedAppointment(null);
            onClose();
            navigate('/patient/appointments');
          }}
          onClose={() => setCreatedAppointment(null)}
        />
      )}
    </div>
  );
};

export default BookingWizard;
