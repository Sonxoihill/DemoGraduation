import React, { useState, useEffect } from 'react';
import axiosClient from '../../api/axiosClient';
import {
  Search,
  Stethoscope,
  Building2,
  Calendar,
  Clock,
  ChevronRight,
  ShieldCheck,
  Award,
  Users,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import BookingWizard from './BookingWizard';

const HomePage = () => {
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [selectedDept, setSelectedDept] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  useEffect(() => {
    fetchDepartments();
    fetchDoctors();
  }, []);

  const fetchDepartments = async () => {
    try {
      const res = await axiosClient.get('/departments');
      if (res.success) setDepartments(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchDoctors = async (deptId = null) => {
    setLoading(true);
    try {
      const url = deptId ? `/doctors?departmentId=${deptId}` : '/doctors';
      const res = await axiosClient.get(url);
      if (res.success) setDoctors(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectDepartment = (deptId) => {
    if (selectedDept === deptId) {
      setSelectedDept(null);
      fetchDoctors(null);
    } else {
      setSelectedDept(deptId);
      fetchDoctors(deptId);
    }
  };

  const filteredDoctors = doctors.filter((doc) =>
    doc.user?.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.department?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Banner Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 text-white rounded-3xl p-8 sm:p-12 shadow-2xl mx-4 sm:mx-8 mt-6">
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl" />
        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-teal-500/20 border border-teal-500/30 rounded-full text-xs font-semibold text-teal-300 backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5" /> Hệ Thống Y Tế Thông Minh Mini-HIS
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            Đặt Lịch Khám Bệnh <br />
            <span className="bg-gradient-to-r from-teal-400 to-emerald-300 bg-clip-text text-transparent">
              Nhanh Chóng & Không Chờ Đợi
            </span>
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Chọn bác sĩ chuyên khoa, đặt slot thời gian chính xác 15 phút, thanh toán tiện lợi và nhận mã QR check-in qua email.
          </p>

          {/* Quick Features Stats */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-800/80">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-lg font-bold">10+</span>
                <span className="text-[11px] text-slate-400">Chuyên khoa</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-lg font-bold">Top BS</span>
                <span className="text-[11px] text-slate-400">Tiến sĩ, Thạc sĩ</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-300 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-lg font-bold">QR Code</span>
                <span className="text-[11px] text-slate-400">Check-in tự động</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Department Filter Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-teal-600" />
              Danh Mục Chuyên Khoa
            </h2>
            <p className="text-xs text-slate-500">Bấm chọn chuyên khoa để lọc danh sách bác sĩ tương ứng</p>
          </div>
          {selectedDept && (
            <button
              onClick={() => handleSelectDepartment(null)}
              className="text-xs font-semibold text-teal-600 hover:underline"
            >
              Xem tất cả chuyên khoa
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 overflow-x-auto pb-2 custom-scrollbar">
          {departments.map((dept) => {
            const isSelected = selectedDept === dept.id;
            return (
              <button
                key={dept.id}
                onClick={() => handleSelectDepartment(dept.id)}
                className={`px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 border ${
                  isSelected
                    ? 'bg-teal-600 text-white border-teal-600 shadow-md shadow-teal-600/20 scale-105'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-teal-300 hover:bg-slate-50'
                }`}
              >
                <Stethoscope className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-teal-600'}`} />
                <span>{dept.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Doctor Search & List Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-teal-600" />
              Đội Ngũ Bác Sĩ Chuyên Khoa
            </h2>
            <p className="text-xs text-slate-500">Lựa chọn bác sĩ uy tín để xem khung giờ trống và đặt hẹn</p>
          </div>

          {/* Search Box */}
          <div className="relative max-w-xs w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Tìm tên bác sĩ, chuyên khoa..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500 shadow-xs"
            />
          </div>
        </div>

        {/* Doctor Cards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 bg-slate-200 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : filteredDoctors.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
            <Stethoscope className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-600 text-sm font-bold">Không tìm thấy bác sĩ phù hợp</p>
            <p className="text-slate-400 text-xs mt-1">Vui lòng thử chọn chuyên khoa hoặc từ khóa khác</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDoctors.map((doc) => (
              <div
                key={doc.id}
                className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 text-white flex items-center justify-center font-bold text-xl shadow-md shrink-0">
                      {doc.user?.fullName?.split(' ').pop()?.charAt(0) || 'BS'}
                    </div>
                    <div>
                      <span className="inline-block px-2.5 py-0.5 bg-teal-50 text-teal-700 text-[10px] font-bold rounded-md mb-1 border border-teal-100">
                        {doc.title || 'Bác Sĩ Chuyên Khoa'}
                      </span>
                      <h3 className="text-base font-bold text-slate-800 group-hover:text-teal-600 transition">
                        {doc.user?.fullName}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium flex items-center gap-1 mt-0.5">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" />
                        {doc.department?.name}
                      </p>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-2xl space-y-1.5 mb-6 text-xs text-slate-600">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Giá khám:</span>
                      <span className="font-extrabold text-teal-700 text-sm">
                        {Number(doc.consultationFee).toLocaleString('vi-VN')} VNĐ
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-slate-400">Thời gian khám:</span>
                      <span className="font-semibold text-slate-700">15 phút / Slot</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedDoctor(doc)}
                  className="w-full py-2.5 bg-slate-900 hover:bg-teal-600 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition shadow-md group-hover:shadow-teal-600/20"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Chọn Lịch & Đặt Khám</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Booking Wizard Modal */}
      {selectedDoctor && (
        <BookingWizard
          doctor={selectedDoctor}
          onClose={() => setSelectedDoctor(null)}
        />
      )}
    </div>
  );
};

export default HomePage;
