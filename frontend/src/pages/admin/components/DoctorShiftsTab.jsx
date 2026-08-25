import React, { useState, useEffect } from 'react';
import axiosClient from '../../../api/axiosClient';
import {
  CalendarCheck,
  Calendar,
  DollarSign,
  Stethoscope,
  Building2,
  Users,
  Search,
  Filter,
  Eye,
  X,
  Clock,
  UserCheck,
  RefreshCw,
  TrendingUp
} from 'lucide-react';

const DoctorShiftsTab = ({ doctors = [], departments = [] }) => {
  const [shiftDate, setShiftDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [shiftDoctorId, setShiftDoctorId] = useState('');
  const [shiftDeptId, setShiftDeptId] = useState('');
  const [shiftStatus, setShiftStatus] = useState('');
  const [shiftSearch, setShiftSearch] = useState('');
  const [shiftData, setShiftData] = useState({ summary: {}, appointments: [] });
  const [loadingShifts, setLoadingShifts] = useState(false);
  const [selectedShiftDetail, setSelectedShiftDetail] = useState(null);

  useEffect(() => {
    fetchDoctorShifts();
  }, [shiftDate, shiftDoctorId, shiftDeptId, shiftStatus]);

  const fetchDoctorShifts = async () => {
    setLoadingShifts(true);
    try {
      let url = `/admin/doctor-shifts?date=${shiftDate}`;
      if (shiftDoctorId) url += `&doctorId=${shiftDoctorId}`;
      if (shiftDeptId) url += `&departmentId=${shiftDeptId}`;
      if (shiftStatus) url += `&status=${shiftStatus}`;

      const res = await axiosClient.get(url);
      if (res.success && res.data) {
        setShiftData(res.data);
      }
    } catch (err) {
      console.error('Lỗi tải dữ liệu ca khám:', err);
    } finally {
      setLoadingShifts(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING_PAYMENT':
        return <span className="px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold rounded-md">Chờ thanh toán</span>;
      case 'CONFIRMED':
        return <span className="px-2 py-0.5 bg-green-50 text-green-700 border border-green-200 text-[10px] font-bold rounded-md">Đã xác nhận</span>;
      case 'CHECKED_IN':
        return <span className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold rounded-md">Đã Check-in</span>;
      case 'IN_PROGRESS':
        return <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold rounded-md animate-pulse">Đang khám</span>;
      case 'COMPLETED':
        return <span className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold rounded-md">Hoàn tất</span>;
      case 'CANCELLED':
        return <span className="px-2 py-0.5 bg-gray-100 text-gray-500 border border-gray-200 text-[10px] font-bold rounded-md">Đã hủy</span>;
      default:
        return <span className="px-2 py-0.5 bg-gray-100 text-gray-700 text-[10px] font-bold rounded-md">{status}</span>;
    }
  };

  const summary = shiftData.summary || {};
  const doctorBreakdown = summary.doctorBreakdown || [];

  const filteredAppointments = (shiftData.appointments || []).filter(a => {
    if (!shiftSearch.trim()) return true;
    const s = shiftSearch.toLowerCase();
    return (
      (a.patientName && a.patientName.toLowerCase().includes(s)) ||
      (a.patientPhone && a.patientPhone.includes(s)) ||
      (a.appointmentCode && a.appointmentCode.toLowerCase().includes(s)) ||
      (a.doctorName && a.doctorName.toLowerCase().includes(s))
    );
  });

  return (
    <div className="space-y-6">
      {/* KPI Cards in Day */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-gray-400 uppercase">Tổng Ca Đặt Hẹn</span>
            <div className="text-xl font-bold text-gray-900">{summary.totalAppointments || 0}</div>
            <div className="text-[10px] text-blue-600 font-bold mt-0.5">Ngày: {shiftDate}</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-green-50 text-green-600 flex items-center justify-center font-bold">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-gray-400 uppercase">Đã Khám Xong</span>
            <div className="text-xl font-bold text-green-600">{summary.completedAppointments || 0}</div>
            <div className="text-[10px] text-gray-400 mt-0.5">Đã xuất đơn thuốc</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-gray-400 uppercase">Đang Chờ / Đang Khám</span>
            <div className="text-xl font-bold text-blue-600">
              {(summary.checkedInAppointments || 0) + (summary.inProgressAppointments || 0)}
            </div>
            <div className="text-[10px] text-blue-600 font-bold mt-0.5">
              {summary.inProgressAppointments || 0} đang trong phòng khám
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-gray-400 uppercase">Tổng Doanh Thu Ca</span>
            <div className="text-xl font-bold text-amber-600">
              {Number(summary.totalRevenue || 0).toLocaleString('vi-VN')} đ
            </div>
            <div className="text-[10px] text-gray-400 mt-0.5">Từ tiền khám bác sĩ</div>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-xl">
            <Calendar className="w-4 h-4 text-gray-400" />
            <input
              type="date"
              value={shiftDate}
              onChange={(e) => setShiftDate(e.target.value)}
              className="bg-transparent font-bold text-gray-800 outline-hidden"
            />
          </div>

          <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-xl">
            <Stethoscope className="w-4 h-4 text-gray-400" />
            <select
              value={shiftDoctorId}
              onChange={(e) => setShiftDoctorId(e.target.value)}
              className="bg-transparent font-medium text-gray-800 outline-hidden"
            >
              <option value="">Tất cả bác sĩ</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.user?.fullName} ({d.department?.name})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-xl">
            <Building2 className="w-4 h-4 text-gray-400" />
            <select
              value={shiftDeptId}
              onChange={(e) => setShiftDeptId(e.target.value)}
              className="bg-transparent font-medium text-gray-800 outline-hidden"
            >
              <option value="">Tất cả chuyên khoa</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-xl">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={shiftStatus}
              onChange={(e) => setShiftStatus(e.target.value)}
              className="bg-transparent font-medium text-gray-800 outline-hidden"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="CONFIRMED">Đã thanh toán / Chờ đến</option>
              <option value="CHECKED_IN">Đã Check-in</option>
              <option value="IN_PROGRESS">Đang khám</option>
              <option value="COMPLETED">Đã hoàn thành</option>
              <option value="PENDING_PAYMENT">Chờ thanh toán</option>
              <option value="CANCELLED">Đã hủy</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm bệnh nhân, mã hẹn, SĐT..."
              value={shiftSearch}
              onChange={(e) => setShiftSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl outline-hidden focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            onClick={fetchDoctorShifts}
            className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition"
            title="Làm mới"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingShifts ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Doctor Performance Summary Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            Hiệu Suất & Doanh Thu Từng Bác Sĩ Trong Ngày ({shiftDate})
          </h3>
          <span className="text-[11px] text-gray-400 font-medium">Cập nhật theo thời gian thực</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {doctorBreakdown.map((doc) => (
            <div key={doc.doctorId} className="bg-white p-4 rounded-lg border border-gray-200 shadow-xs space-y-2.5">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-bold text-gray-900 text-sm">{doc.doctorName}</h4>
                  <div className="text-[11px] text-gray-500 font-medium">{doc.doctorTitle || 'Bác sĩ chuyên khoa'} - {doc.departmentName}</div>
                </div>
                <span className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg text-[10px] font-bold">
                  {Number(doc.consultationFee || 0).toLocaleString('vi-VN')} đ/ca
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-100 text-center text-xs">
                <div className="bg-gray-50 p-2 rounded-xl">
                  <div className="text-[10px] text-gray-400 font-medium">Tổng hẹn</div>
                  <div className="font-bold text-gray-800 text-sm mt-0.5">{doc.totalAppointments || 0}</div>
                </div>
                <div className="bg-green-50/60 p-2 rounded-xl">
                  <div className="text-[10px] text-green-600 font-medium">Đã khám</div>
                  <div className="font-bold text-green-700 text-sm mt-0.5">{doc.completedAppointments || 0}</div>
                </div>
                <div className="bg-amber-50/60 p-2 rounded-xl">
                  <div className="text-[10px] text-amber-600 font-medium">Doanh thu</div>
                  <div className="font-bold text-amber-700 text-xs mt-1">
                    {Number(doc.revenue || 0).toLocaleString('vi-VN')} đ
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Appointments Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden space-y-2">
        <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
          <span className="text-xs font-bold text-gray-800 uppercase tracking-wider">
            Chi Tiết Danh Sách Ca Khám ({filteredAppointments.length} bản ghi)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-gray-200 text-gray-400 uppercase font-bold tracking-wider text-[10px]">
                <th className="py-3 px-4">Mã Hẹn / STT</th>
                <th className="py-3 px-4">Bệnh Nhân</th>
                <th className="py-3 px-4">Bác Sĩ Phụ Trách</th>
                <th className="py-3 px-4">Khung Giờ</th>
                <th className="py-3 px-4">Giá Khám</th>
                <th className="py-3 px-4">Trạng Thái</th>
                <th className="py-3 px-4 text-right">Chi Tiết</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loadingShifts ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-gray-400">Đang tải danh sách ca khám...</td>
                </tr>
              ) : filteredAppointments.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-gray-400">Không có ca khám nào khớp điều kiện tìm kiếm</td>
                </tr>
              ) : (
                filteredAppointments.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50/80 transition">
                    <td className="py-3 px-4">
                      <div className="font-mono font-bold text-blue-800">{a.appointmentCode}</div>
                      {a.queueNumber && (
                        <div className="text-[10px] text-blue-600 font-bold">Số khám: #{a.queueNumber}</div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-gray-900">{a.patientName}</div>
                      <div className="text-[10px] text-gray-500 font-mono">{a.patientPhone}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-gray-800">{a.doctorName}</div>
                      <div className="text-[10px] text-gray-400">{a.departmentName}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-gray-700">
                      <div>{a.date}</div>
                      <div className="text-[10px] text-gray-500 font-bold">{a.startTime} - {a.endTime}</div>
                    </td>
                    <td className="py-3 px-4 font-bold text-blue-700">
                      {Number(a.consultationFee || 0).toLocaleString('vi-VN')} đ
                    </td>
                    <td className="py-3 px-4">{getStatusBadge(a.status)}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelectedShiftDetail(a)}
                        className="p-1.5 hover:bg-blue-50 text-gray-500 hover:text-blue-600 rounded-lg transition"
                        title="Xem chi tiết ca khám"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Appointment Detail Modal */}
      {selectedShiftDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/60 ">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-lg border border-gray-100 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="text-base font-bold text-gray-900">Chi Tiết Lịch Hẹn Khám</h3>
              <button onClick={() => setSelectedShiftDetail(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs text-gray-700">
              <div className="flex justify-between py-1 border-b border-gray-100">
                <span className="text-gray-400">Mã lịch hẹn:</span>
                <span className="font-mono font-bold text-blue-700">{selectedShiftDetail.appointmentCode}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-100">
                <span className="text-gray-400">Bệnh nhân:</span>
                <span className="font-bold">{selectedShiftDetail.patientName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-100">
                <span className="text-gray-400">Số điện thoại:</span>
                <span className="font-mono">{selectedShiftDetail.patientPhone}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-100">
                <span className="text-gray-400">Bác sĩ:</span>
                <span className="font-bold">{selectedShiftDetail.doctorName} ({selectedShiftDetail.departmentName})</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-100">
                <span className="text-gray-400">Thời gian khám:</span>
                <span className="font-bold">{selectedShiftDetail.date} ({selectedShiftDetail.startTime} - {selectedShiftDetail.endTime})</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-100">
                <span className="text-gray-400">Trạng thái:</span>
                <span>{getStatusBadge(selectedShiftDetail.status)}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-100">
                <span className="text-gray-400">Phí khám:</span>
                <span className="font-bold text-blue-700">{Number(selectedShiftDetail.consultationFee || 0).toLocaleString('vi-VN')} đ</span>
              </div>
              <div>
                <span className="text-gray-400 block mb-1">Triệu chứng ban đầu:</span>
                <div className="p-2.5 bg-gray-50 rounded-xl border border-gray-100 text-gray-800">
                  {selectedShiftDetail.symptoms || 'Không có mô tả triệu chứng'}
                </div>
              </div>
            </div>
            <div className="pt-2">
              <button
                onClick={() => setSelectedShiftDetail(null)}
                className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl text-xs"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorShiftsTab;
