import React, { useState, useEffect } from 'react';
import axiosClient from '../../api/axiosClient';
import { Pill, CheckCircle2, AlertCircle, PackageCheck, MapPin, User, FileText, Building2, Clock, Check, RefreshCw } from 'lucide-react';

const PharmacyDashboard = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [dispensing, setDispensing] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [filter, setFilter] = useState('ALL'); // 'ALL', 'PAID', 'PENDING'

  useEffect(() => {
    fetchPrescriptions();
    const interval = setInterval(fetchPrescriptions, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchPrescriptions = async () => {
    try {
      const res = await axiosClient.get('/pharmacist/prescriptions/pending');
      if (res.success) {
        const data = res.data || [];
        setPrescriptions(data);
        // Cập nhật selectedPrescription nếu đang mở
        setSelectedPrescription(prev => {
          if (!prev) return null;
          const updated = data.find(p => p.id === prev.id);
          return updated || prev;
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPrescription = async (rec) => {
    setSelectedPrescription(rec);
    if (!rec.prescriptionItems || rec.prescriptionItems.length === 0) {
      try {
        const res = await axiosClient.get(`/pharmacist/prescriptions/${rec.id}/details`);
        if (res.success && res.data) {
          setSelectedPrescription(prev => prev && prev.id === rec.id ? { ...prev, prescriptionItems: res.data } : prev);
        }
      } catch (e) {
        console.warn('Lỗi lấy chi tiết đơn thuốc:', e);
      }
    }
  };

  const handleDispense = async (medicalRecordId) => {
    if (!window.confirm('Xác nhận phát thuốc và trừ kho trực tiếp trong database?')) return;
    setDispensing(true);
    setError('');
    setSuccessMsg('');
    try {
      const res = await axiosClient.post(`/pharmacist/prescriptions/${medicalRecordId}/dispense`);
      if (res.success) {
        setSuccessMsg('Đã phát thuốc và trừ kho thành công!');
        setSelectedPrescription(null);
        fetchPrescriptions();
      }
    } catch (err) {
      setError(err.message || 'Lỗi xuất kho phát thuốc');
    } finally {
      setDispensing(false);
    }
  };

  const paidCount = prescriptions.filter(p => p.invoice?.status === 'PAID').length;
  const pendingCount = prescriptions.filter(p => p.invoice?.status !== 'PAID').length;

  const filteredPrescriptions = prescriptions.filter(p => {
    if (filter === 'PAID') return p.invoice?.status === 'PAID';
    if (filter === 'PENDING') return p.invoice?.status !== 'PAID';
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-purple-900 p-8 rounded-xl text-white shadow-xl">
        <div>
          <span className="text-xs uppercase font-bold tracking-wider text-purple-200">Phân Hệ Dược Sĩ & Kho Dược Phẩm</span>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1 flex items-center gap-2">
            <Pill className="w-8 h-8 text-purple-300" />
            Quản Lý Phát Thuốc & Tồn Kho Dược
          </h1>
          <p className="text-xs text-purple-100 mt-1">
            Xem đơn thuốc đã thanh toán, hướng dẫn vị trí khay thuốc và bấm phát thuốc trừ kho tự động
          </p>
        </div>

        <button
          onClick={fetchPrescriptions}
          className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl transition"
        >
          Làm Mới Danh Sách
        </button>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Prescriptions List */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-md space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <h2 className="text-base font-bold text-gray-800 flex items-center gap-2">
              <FileText className="w-5 h-5 text-purple-600" />
              Đơn Thuốc Chờ Phát ({prescriptions.length})
            </h2>
            <button
              onClick={fetchPrescriptions}
              className="text-xs text-purple-600 hover:underline flex items-center gap-1 font-bold"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Làm mới
            </button>
          </div>

          {/* Filter Pills */}
          <div className="flex gap-1.5 p-1 bg-gray-100 rounded-xl text-xs font-bold">
            <button
              onClick={() => setFilter('ALL')}
              className={`flex-1 py-1.5 rounded-lg text-center transition ${filter === 'ALL' ? 'bg-white text-purple-700 shadow-xs' : 'text-gray-500 hover:text-gray-800'}`}
            >
              Tất cả ({prescriptions.length})
            </button>
            <button
              onClick={() => setFilter('PAID')}
              className={`flex-1 py-1.5 rounded-lg text-center transition ${filter === 'PAID' ? 'bg-white text-green-700 shadow-xs' : 'text-gray-500 hover:text-gray-800'}`}
            >
              Đã thu tiền ({paidCount})
            </button>
            <button
              onClick={() => setFilter('PENDING')}
              className={`flex-1 py-1.5 rounded-lg text-center transition ${filter === 'PENDING' ? 'bg-white text-amber-700 shadow-xs' : 'text-gray-500 hover:text-gray-800'}`}
            >
              Chờ TT ({pendingCount})
            </button>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="h-20 bg-gray-100 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : filteredPrescriptions.length === 0 ? (
            <div className="text-center py-12 text-gray-400 text-xs">
              {filter === 'ALL'
                ? 'Hiện tại không có đơn thuốc nào chờ phát'
                : filter === 'PAID'
                  ? 'Chưa có đơn thuốc nào đã thanh toán chờ phát'
                  : 'Không có đơn thuốc nào đang chờ thanh toán'}
            </div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto custom-scrollbar">
              {filteredPrescriptions.map((rec) => {
                const appt = rec.appointment;
                const isSelected = selectedPrescription?.id === rec.id;
                const isPaid = rec.invoice?.status === 'PAID';
                return (
                  <div
                    key={rec.id}
                    onClick={() => handleSelectPrescription(rec)}
                    className={`p-4 rounded-lg border cursor-pointer transition ${
                      isSelected
                        ? 'bg-purple-50 border-purple-600 shadow-md'
                        : 'bg-gray-50 border-gray-100 hover:border-purple-300'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-1.5 gap-2">
                      <span className="font-bold text-gray-800 text-xs truncate">
                        {appt?.patientProfile?.fullName}
                      </span>
                      <span
                        className={`font-bold text-[10px] px-2 py-0.5 rounded-full shrink-0 border ${
                          isPaid
                            ? 'bg-green-100 text-green-800 border-green-200'
                            : 'bg-amber-100 text-amber-800 border-amber-200'
                        }`}
                      >
                        {isPaid ? '✓ ĐÃ THANH TOÁN' : '⏳ CHỜ THANH TOÁN'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-gray-500">
                      <span>Mã LH: <strong className="font-mono text-gray-700">{appt?.appointmentCode}</strong></span>
                      {rec.invoice && (
                        <span className="font-mono font-bold text-purple-700">
                          {Number(rec.invoice.totalAmount || 0).toLocaleString('vi-VN')} đ
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-gray-500 mt-1 line-clamp-1">
                      Chẩn đoán: <strong className="text-gray-700">{rec.icd10Disease?.code} - {rec.icd10Disease?.nameVi}</strong>
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right 2 Columns: Prescription Details & Dispense Action */}
        <div className="lg:col-span-2 space-y-6">
          {selectedPrescription ? (
            <div className="bg-white p-6 rounded-xl border-2 border-purple-600 shadow-xl space-y-6">
              {/* Prescription Header */}
              <div className="flex items-start justify-between pb-4 border-b border-gray-100">
                <div>
                  <span className="text-[10px] uppercase font-bold text-purple-600">Chi Tiết Đơn Thuốc Xuất Kho</span>
                  <h2 className="text-xl font-bold text-gray-800">
                    Bệnh nhân: {selectedPrescription.appointment?.patientProfile?.fullName}
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Chẩn đoán: <strong className="text-purple-700">{selectedPrescription.icd10Disease?.code} - {selectedPrescription.icd10Disease?.nameVi}</strong>
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-gray-400 block">Ngày kê đơn:</span>
                  <span className="text-xs font-mono font-bold text-gray-700">{selectedPrescription.createdAt?.substring(0, 10)}</span>
                </div>
              </div>

              {/* Payment Status Notification Banner */}
              {selectedPrescription.invoice?.status === 'PAID' ? (
                <div className="p-3.5 bg-green-50 border border-green-200 text-green-800 text-xs rounded-xl flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
                    <div>
                      <span className="font-bold block">
                        Viện phí đã thanh toán ({selectedPrescription.invoice.paymentMethod || 'Hóa đơn'} #{selectedPrescription.invoice.invoiceCode || selectedPrescription.invoice.id})
                      </span>
                      <span className="text-[11px] text-green-700">
                        Đơn thuốc đã được lễ tân xác nhận thanh toán. Dược sĩ sẵn sàng xuất kho và phát thuốc cho bệnh nhân.
                      </span>
                    </div>
                  </div>
                  <span className="font-black text-sm text-green-800 whitespace-nowrap">
                    {Number(selectedPrescription.invoice.totalAmount || 0).toLocaleString('vi-VN')} đ
                  </span>
                </div>
              ) : (
                <div className="p-3.5 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                    <div>
                      <span className="font-bold block">Bệnh nhân chưa thanh toán viện phí tại quầy lễ tân</span>
                      <span className="text-[11px] text-amber-700">
                        Dược sĩ có thể chuẩn bị thuốc trước theo vị trí khay kho, nhưng chỉ được bấm phát thuốc sau khi quầy lễ tân thu tiền.
                      </span>
                    </div>
                  </div>
                  {selectedPrescription.invoice && (
                    <span className="font-black text-sm text-amber-800 whitespace-nowrap">
                      {Number(selectedPrescription.invoice.totalAmount || 0).toLocaleString('vi-VN')} đ
                    </span>
                  )}
                </div>
              )}

              {/* Prescription Medicine Items & Shelf Locations */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-green-600" />
                  Danh Sách Thuốc & Vị Trí Khay Trong Kho (Shelf Location):
                </h3>

                <div className="border border-gray-200 rounded-lg overflow-hidden text-xs">
                  <table className="w-full text-left">
                    <thead className="bg-gray-100 text-gray-700 uppercase font-bold text-[11px]">
                      <tr>
                        <th className="p-3">Tên thuốc</th>
                        <th className="p-3">Vị trí khay kho</th>
                        <th className="p-3">Số lượng xuất</th>
                        <th className="p-3">Liều dùng từ Bác sĩ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {selectedPrescription.prescriptionItems?.map((item) => (
                        <tr key={item.id} className="hover:bg-gray-50">
                          <td className="p-3 font-bold text-gray-800">
                            {item.medication?.name}
                            <span className="block text-[10px] text-gray-400">Hoạt chất: {item.medication?.activeIngredient}</span>
                          </td>
                          <td className="p-3 font-mono font-bold text-green-700">
                            <span className="bg-green-50 px-2.5 py-1 rounded-md border border-green-200 inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-green-600" />
                              {item.medication?.shelfLocation || 'A1-01'}
                            </span>
                          </td>
                          <td className="p-3 font-bold text-purple-700 text-sm">
                            {item.quantity} {item.medication?.unit}
                          </td>
                          <td className="p-3 text-gray-600 italic">
                            {item.instruction}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Dispense Action */}
              <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                <div>
                  {selectedPrescription.invoice?.status !== 'PAID' && (
                    <span className="text-[11px] text-amber-600 font-medium flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> Chờ xác nhận thanh toán viện phí tại quầy tiếp tân
                    </span>
                  )}
                </div>
                <div>
                  {selectedPrescription.invoice?.status === 'PAID' ? (
                    <button
                      onClick={() => handleDispense(selectedPrescription.id)}
                      disabled={dispensing}
                      className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-sm flex items-center gap-2 transition disabled:opacity-50"
                    >
                      <PackageCheck className="w-5 h-5" />
                      <span>{dispensing ? 'Đang xuất kho...' : 'XÁC NHẬN PHÁT THUỐC & TRỪ KHO'}</span>
                    </button>
                  ) : (
                    <button
                      disabled
                      className="px-6 py-3 bg-gray-200 text-gray-500 font-bold text-xs rounded-xl flex items-center gap-2 cursor-not-allowed opacity-75"
                      title="Vui lòng yêu cầu bệnh nhân thanh toán viện phí tại quầy thu ngân trước khi phát thuốc"
                    >
                      <Clock className="w-5 h-5 text-amber-500" />
                      <span>CHỜ BỆNH NHÂN THANH TOÁN TẠI QUẦY</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white p-16 rounded-xl border border-gray-200 text-center space-y-4">
              <Pill className="w-16 h-16 text-gray-300 mx-auto" />
              <h3 className="text-gray-800 font-bold text-lg">Chưa chọn đơn thuốc phát</h3>
              <p className="text-gray-400 text-xs max-w-sm mx-auto">
                Bấm vào đơn thuốc trong danh sách bên trái để xem thông tin chi tiết vị trí khay thuốc trong kho và phát thuốc.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PharmacyDashboard;
