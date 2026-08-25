import React, { useState } from 'react';
import axiosClient from '../../api/axiosClient';
import {
  UserCheck,
  QrCode,
  Phone,
  Search,
  CheckCircle2,
  AlertCircle,
  Activity,
  Heart,
  Scale,
  Ruler,
  User,
  Building2,
  Calendar,
  Clock,
  Send,
  Thermometer
} from 'lucide-react';

const ReceptionDashboard = () => {
  const [appointmentCode, setAppointmentCode] = useState('');
  const [phone, setPhone] = useState('');
  const [foundAppt, setFoundAppt] = useState(null);
  const [checkedInAppt, setCheckedInAppt] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Vital Signs State
  const [vitalForm, setVitalForm] = useState({
    weight: '65',
    height: '170',
    bloodPressure: '120/80',
    pulse: '75',
    temperature: '36.5'
  });
  const [vitalSaved, setVitalSaved] = useState(false);

  const handleQrCheckIn = async (e) => {
    e.preventDefault();
    if (!appointmentCode) return;
    setLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      const res = await axiosClient.post(`/reception/check-in?appointmentCode=${appointmentCode.trim()}`);
      if (res.success) {
        setCheckedInAppt(res.data);
        setFoundAppt(res.data);
        setSuccessMsg(`Check-in thành công! Số thứ tự hàng đợi: #${res.data.queueNumber}`);
      }
    } catch (err) {
      setError(err.message || 'Không tìm thấy lịch hẹn hoặc chưa đến ngày hẹn khám');
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneLookup = async (e) => {
    e.preventDefault();
    if (!phone) return;
    setLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      const res = await axiosClient.get(`/reception/lookup-by-phone?phone=${phone.trim()}`);
      if (res.success && res.data) {
        setFoundAppt(res.data);
        setAppointmentCode(res.data.appointmentCode);
      }
    } catch (err) {
      setError(err.message || 'Không tìm thấy lịch hẹn trùng khớp với SĐT này hôm nay');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveVitalSigns = async (e) => {
    e.preventDefault();
    if (!foundAppt) return;
    setLoading(true);
    try {
      const res = await axiosClient.post('/reception/vital-signs', {
        appointmentId: foundAppt.id,
        weight: parseFloat(vitalForm.weight),
        height: parseFloat(vitalForm.height),
        bloodPressure: vitalForm.bloodPressure,
        pulse: parseInt(vitalForm.pulse, 10),
        temperature: parseFloat(vitalForm.temperature)
      });
      if (res.success) {
        setVitalSaved(true);
      }
    } catch (err) {
      alert(err.message || 'Lỗi lưu chỉ số sinh tồn');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div className="flex items-center justify-between bg-blue-700 p-8 rounded-xl text-white shadow-xl">
        <div>
          <span className="text-xs uppercase font-bold tracking-wider text-green-200">Phân Hệ Điều Dưỡng & Quầy Tiếp Đón</span>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1 flex items-center gap-2">
            <UserCheck className="w-8 h-8 text-green-300" />
            Check-in & Điều Phối Hàng Đợi
          </h1>
          <p className="text-xs text-green-100 mt-1">
            Quét mã QR / Tra cứu SĐT để xác nhận bệnh nhân đến viện và nhập chỉ số sinh tồn
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Search & Check-in */}
        <div className="space-y-6">
          {/* Card 1: Check-in bằng QR Code */}
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-md space-y-4">
            <h2 className="text-base font-bold text-gray-800 flex items-center gap-2">
              <QrCode className="w-5 h-5 text-blue-600" />
              1. Quét Mã QR hoặc Nhập Mã Lịch Hẹn
            </h2>

            <form onSubmit={handleQrCheckIn} className="flex gap-2">
              <input
                type="text"
                value={appointmentCode}
                onChange={(e) => setAppointmentCode(e.target.value)}
                placeholder="Nhập mã lịch hẹn (ví dụ: A1B2C3D4)..."
                className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold font-mono text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>Check-in</span>
              </button>
            </form>
          </div>

          {/* Card 2: Tra cứu theo SĐT */}
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-md space-y-4">
            <h2 className="text-base font-bold text-gray-800 flex items-center gap-2">
              <Phone className="w-5 h-5 text-blue-600" />
              2. Tra Cứu Nhanh Bằng Số Điện Thoại
            </h2>

            <form onSubmit={handlePhoneLookup} className="flex gap-2">
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Nhập SĐT bệnh nhân..."
                className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 bg-gray-800 hover:bg-gray-900 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition disabled:opacity-50"
              >
                <Search className="w-4 h-4" />
                <span>Tìm Lịch Hẹn</span>
              </button>
            </form>
          </div>

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center gap-2">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-4 bg-green-50 border border-green-200 text-green-800 text-xs rounded-lg flex items-center gap-2 font-bold">
              <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}
        </div>

        {/* Right Column: Vital Signs & Queue Info */}
        <div className="space-y-6">
          {foundAppt ? (
            <div className="bg-white p-6 rounded-xl border-2 border-blue-500 shadow-xl space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400">Thông tin Lịch Hẹn Chờ Khám</span>
                  <h3 className="text-lg font-bold text-gray-800">{foundAppt.patientProfile?.fullName}</h3>
                  <p className="text-xs text-gray-500">Mã lịch hẹn: <span className="font-mono font-bold text-blue-700">{foundAppt.appointmentCode}</span></p>
                </div>
                {foundAppt.queueNumber > 0 && (
                  <div className="bg-red-600 text-white p-3 rounded-lg text-center shadow-sm min-w-[90px]">
                    <span className="block text-[10px] uppercase font-bold text-red-100">Số Thứ Tự</span>
                    <span className="text-2xl font-bold">#{foundAppt.queueNumber}</span>
                  </div>
                )}
              </div>

              {/* Doctor & Room */}
              <div className="grid grid-cols-2 gap-3 text-xs bg-gray-50 p-4 rounded-lg border border-gray-100">
                <div>
                  <span className="text-gray-400 block">Bác sĩ phụ trách:</span>
                  <span className="font-bold text-gray-800">{foundAppt.slot?.doctor?.user?.fullName}</span>
                </div>
                <div>
                  <span className="text-gray-400 block">Chuyên khoa / Phòng:</span>
                  <span className="font-bold text-blue-700">{foundAppt.slot?.doctor?.department?.name}</span>
                </div>
              </div>

              {/* Form Vital Signs */}
              <div className="space-y-4 pt-2">
                <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-rose-500" />
                  Nhập Chỉ Số Sinh Tồn (Vital Signs):
                </h4>

                {vitalSaved ? (
                  <div className="p-3.5 bg-green-50 text-green-800 text-xs rounded-xl font-bold border border-green-200 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    Đã lưu chỉ số sinh tồn thành công vào bệnh án điện tử!
                  </div>
                ) : (
                  <form onSubmit={handleSaveVitalSigns} className="space-y-3">
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="block text-gray-600 font-bold mb-1 flex items-center gap-1">
                          <Ruler className="w-3.5 h-3.5 text-blue-500" /> Chiều cao (cm)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          required
                          value={vitalForm.height}
                          onChange={(e) => setVitalForm({ ...vitalForm, height: e.target.value })}
                          className="w-full p-2 bg-gray-50 border rounded-xl font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-600 font-bold mb-1 flex items-center gap-1">
                          <Scale className="w-3.5 h-3.5 text-green-500" /> Cân nặng (kg)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          required
                          value={vitalForm.weight}
                          onChange={(e) => setVitalForm({ ...vitalForm, weight: e.target.value })}
                          className="w-full p-2 bg-gray-50 border rounded-xl font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-600 font-bold mb-1 flex items-center gap-1">
                          <Activity className="w-3.5 h-3.5 text-purple-500" /> Huyết áp (mmHg)
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="120/80"
                          value={vitalForm.bloodPressure}
                          onChange={(e) => setVitalForm({ ...vitalForm, bloodPressure: e.target.value })}
                          className="w-full p-2 bg-gray-50 border rounded-xl font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-600 font-bold mb-1 flex items-center gap-1">
                          <Heart className="w-3.5 h-3.5 text-rose-500" /> Nhịp tim (lần/phút)
                        </label>
                        <input
                          type="number"
                          required
                          value={vitalForm.pulse}
                          onChange={(e) => setVitalForm({ ...vitalForm, pulse: e.target.value })}
                          className="w-full p-2 bg-gray-50 border rounded-xl font-bold"
                        />
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <label className="block text-gray-600 font-bold mb-1 flex items-center gap-1">
                          <Thermometer className="w-3.5 h-3.5 text-orange-500" /> Nhiệt độ (°C)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          required
                          value={vitalForm.temperature}
                          onChange={(e) => setVitalForm({ ...vitalForm, temperature: e.target.value })}
                          className="w-full p-2 bg-gray-50 border rounded-xl font-bold"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-md transition"
                    >
                      Lưu Chỉ Số & Chuyển Hàng Đợi Bác Sĩ
                    </button>
                  </form>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white p-12 rounded-xl border border-gray-200 text-center space-y-3">
              <UserCheck className="w-12 h-12 text-gray-300 mx-auto" />
              <h3 className="text-gray-700 font-bold text-base">Vui lòng Check-in mã QR hoặc Tìm SĐT</h3>
              <p className="text-gray-400 text-xs max-w-xs mx-auto">
                Sau khi xác nhận check-in, thông tin bệnh nhân và biểu mẫu nhập chỉ số sinh tồn sẽ hiển thị tại đây.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReceptionDashboard;
