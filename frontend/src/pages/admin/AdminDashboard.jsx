import React, { useState, useEffect } from 'react';
import axiosClient from '../../api/axiosClient';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import {
  BarChart3,
  Calendar,
  DollarSign,
  AlertTriangle,
  Sparkles,
  PlusCircle,
  Stethoscope,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

const COLORS = ['#14b8a6', '#0284c7', '#8b5cf6', '#f59e0b', '#ef4444', '#10b981'];

const AdminDashboard = () => {
  const [revenueData, setRevenueData] = useState([]);
  const [topDiseases, setTopDiseases] = useState([]);
  const [lowStockMeds, setLowStockMeds] = useState([]);
  const [doctors, setDoctors] = useState([]);

  // Auto Generate Slot Form State
  const [genForm, setGenForm] = useState({
    doctorId: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
    shift: 'BOTH',
    durationMinutes: 15
  });

  const [loading, setLoading] = useState(true);
  const [genMsg, setGenMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
    fetchDoctors();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Revenue Analytics
      const startDate = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];
      const endDate = new Date().toISOString().split('T')[0];

      const revenueRes = await axiosClient.get(`/admin/analytics/revenue?startDate=${startDate}&endDate=${endDate}`);
      if (revenueRes.success) setRevenueData(revenueRes.data || []);

      // 2. Top Diseases
      const diseasesRes = await axiosClient.get('/admin/analytics/top-diseases');
      if (diseasesRes.success) setTopDiseases(diseasesRes.data || []);

      // 3. Low Stock Meds
      const lowStockRes = await axiosClient.get('/admin/analytics/low-stock-medications');
      if (lowStockRes.success) setLowStockMeds(lowStockRes.data || []);

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDoctors = async () => {
    try {
      const res = await axiosClient.get('/doctors');
      if (res.success) {
        setDoctors(res.data || []);
        if (res.data.length > 0) {
          setGenForm((prev) => ({ ...prev, doctorId: res.data[0].id }));
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleGenerateSlots = async (e) => {
    e.preventDefault();
    setGenMsg('');
    setError('');
    try {
      const res = await axiosClient.post('/admin/schedules/generate', {
        doctorId: Number(genForm.doctorId),
        startDate: genForm.startDate,
        endDate: genForm.endDate,
        shift: genForm.shift,
        durationMinutes: Number(genForm.durationMinutes)
      });
      if (res.success) {
        setGenMsg(`Tự động sinh thành công ${res.data?.length || 0} slot khám trống cho Bác sĩ!`);
      }
    } catch (err) {
      setError(err.message || 'Lỗi sinh slot khám');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-amber-950 to-slate-900 p-8 rounded-3xl text-white shadow-xl">
        <div>
          <span className="text-xs uppercase font-bold tracking-wider text-amber-300">Phân Hệ Báo Cáo & Thống Kê Quản Trị</span>
          <h1 className="text-2xl sm:text-3xl font-black mt-1 flex items-center gap-2">
            <BarChart3 className="w-8 h-8 text-amber-400" />
            Dashboard Báo Cáo Quản Trị Viên (Admin Analytics)
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Biểu đồ dòng tiền doanh thu, thống kê mô hình bệnh tật ICD-10, sinh ca trực và cảnh báo kho dược
          </p>
        </div>
      </div>

      {genMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-2xl flex items-center gap-2 font-bold">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{genMsg}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-2xl flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Grid Row 1: Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Revenue Chart Card */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-md space-y-4">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-teal-600" />
            Biểu Đồ Doanh Thu 30 Ngày Gần Nhất
          </h2>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip
                  formatter={(value) => `${Number(value).toLocaleString('vi-VN')} VNĐ`}
                />
                <Bar dataKey="totalRevenue" fill="#0d9488" radius={[6, 6, 0, 0]} name="Doanh thu (VNĐ)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top ICD-10 Diseases Chart */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-md space-y-4">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-600" />
            Top Mã Bệnh ICD-10 Chẩn Đoán Nhiều Nhất
          </h2>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={topDiseases}
                  dataKey="count"
                  nameKey="nameVi"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={(entry) => `${entry.code}: ${entry.count}`}
                >
                  {topDiseases.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Grid Row 2: Slot Generator & Inventory Alert */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Auto Generate Slot Form */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-md space-y-4">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-amber-600" />
            Tự Động Sinh Hàng Loạt Slot Khám Theo Ca
          </h2>

          <form onSubmit={handleGenerateSlots} className="space-y-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Chọn Bác sĩ:</label>
              <select
                value={genForm.doctorId}
                onChange={(e) => setGenForm({ ...genForm, doctorId: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border rounded-xl font-bold text-slate-800"
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.user?.fullName} ({d.department?.name})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Từ ngày:</label>
                <input
                  type="date"
                  required
                  value={genForm.startDate}
                  onChange={(e) => setGenForm({ ...genForm, startDate: e.target.value })}
                  className="w-full p-2 bg-slate-50 border rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Đến ngày:</label>
                <input
                  type="date"
                  required
                  value={genForm.endDate}
                  onChange={(e) => setGenForm({ ...genForm, endDate: e.target.value })}
                  className="w-full p-2 bg-slate-50 border rounded-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Ca khám:</label>
                <select
                  value={genForm.shift}
                  onChange={(e) => setGenForm({ ...genForm, shift: e.target.value })}
                  className="w-full p-2 bg-slate-50 border rounded-xl"
                >
                  <option value="MORNING">Ca Sáng (08:00 - 12:00)</option>
                  <option value="AFTERNOON">Ca Chiều (13:30 - 17:30)</option>
                  <option value="BOTH">Cả Sáng & Chiều</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Thời lượng Slot (phút):</label>
                <input
                  type="number"
                  value={genForm.durationMinutes}
                  onChange={(e) => setGenForm({ ...genForm, durationMinutes: e.target.value })}
                  className="w-full p-2 bg-slate-50 border rounded-xl font-bold"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl shadow-md transition"
            >
              Sinh Hàng Loạt Slot Khám
            </button>
          </form>
        </div>

        {/* Low Stock Medication Alerts */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-md space-y-4">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            Cảnh Báo Thuốc Sắp Hết Hạn & Chạm Ngưỡng Tồn Tối Thiểu
          </h2>

          {lowStockMeds.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              Tất cả các loại thuốc trong kho hiện đang ở mức an toàn
            </div>
          ) : (
            <div className="space-y-2.5 max-h-64 overflow-y-auto custom-scrollbar text-xs">
              {lowStockMeds.map((med) => (
                <div key={med.id} className="p-3 bg-red-50 border border-red-200 rounded-2xl flex items-center justify-between">
                  <div>
                    <span className="font-bold text-red-900 block">{med.name}</span>
                    <span className="text-[11px] text-red-700">Khay kho: {med.shelfLocation || 'A1-01'}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-black text-red-600 text-sm block">Tồn: {med.stockQuantity} {med.unit}</span>
                    <span className="text-[10px] text-slate-500">Ngưỡng: {med.minThreshold}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
