import React, { useState, useEffect } from 'react';
import axiosClient from '../../api/axiosClient';
import { Pill, CheckCircle2, AlertCircle, PackageCheck, MapPin, User, FileText, Building2 } from 'lucide-react';

const PharmacyDashboard = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [dispensing, setDispensing] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const fetchPrescriptions = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get('/pharmacist/prescriptions');
      if (res.success) {
        setPrescriptions(res.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDispense = async (medicalRecordId) => {
    if (!window.confirm('Xác nhận phát thuốc và trừ kho trực tiếp trong database?')) return;
    setDispensing(true);
    setError('');
    setSuccessMsg('');
    try {
      const res = await axiosClient.post(`/pharmacist/dispense/${medicalRecordId}`);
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-gradient-to-r from-purple-900 to-indigo-800 p-8 rounded-3xl text-white shadow-xl">
        <div>
          <span className="text-xs uppercase font-bold tracking-wider text-purple-200">Phân Hệ Dược Sĩ & Kho Dược Phẩm</span>
          <h1 className="text-2xl sm:text-3xl font-black mt-1 flex items-center gap-2">
            <Pill className="w-8 h-8 text-purple-300" />
            Quản Lý Phát Thuốc & Tồn Kho Dược
          </h1>
          <p className="text-xs text-purple-100 mt-1">
            Xem đơn thuốc đã thanh toán, hướng dẫn vị trí khay thuốc và bấm phát thuốc trừ kho tự động
          </p>
        </div>

        <button
          onClick={fetchPrescriptions}
          className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl backdrop-blur-md transition"
        >
          Làm Mới Danh Sách
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-2xl flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-2xl flex items-center gap-2 font-bold">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Paid Prescriptions List */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-md space-y-4">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2 pb-3 border-b border-slate-100">
            <FileText className="w-5 h-5 text-purple-600" />
            Đơn Thuốc Chờ Phát ({prescriptions.length})
          </h2>

          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="h-20 bg-slate-100 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : prescriptions.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              Hiện tại không có đơn thuốc nào chờ phát
            </div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto custom-scrollbar">
              {prescriptions.map((rec) => {
                const appt = rec.appointment;
                const isSelected = selectedPrescription?.id === rec.id;
                return (
                  <div
                    key={rec.id}
                    onClick={() => setSelectedPrescription(rec)}
                    className={`p-4 rounded-2xl border cursor-pointer transition ${
                      isSelected
                        ? 'bg-purple-50 border-purple-600 shadow-md'
                        : 'bg-slate-50 border-slate-100 hover:border-purple-300'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-bold text-slate-800 text-xs">{appt?.patientProfile?.fullName}</span>
                      <span className="font-mono text-[10px] bg-purple-100 text-purple-800 px-2 py-0.5 rounded font-bold">
                        Mã LH: {appt?.appointmentCode}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Chẩn đoán: <strong className="text-slate-700">{rec.icd10Disease?.code} - {rec.icd10Disease?.nameVi}</strong>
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
            <div className="bg-white p-6 rounded-3xl border-2 border-purple-600 shadow-xl space-y-6">
              {/* Prescription Header */}
              <div className="flex items-start justify-between pb-4 border-b border-slate-100">
                <div>
                  <span className="text-[10px] uppercase font-bold text-purple-600">Chi Tiết Đơn Thuốc Xuất Kho</span>
                  <h2 className="text-xl font-black text-slate-800">
                    Bệnh nhân: {selectedPrescription.appointment?.patientProfile?.fullName}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Chẩn đoán: <strong className="text-purple-700">{selectedPrescription.icd10Disease?.code} - {selectedPrescription.icd10Disease?.nameVi}</strong>
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block">Ngày kê đơn:</span>
                  <span className="text-xs font-mono font-bold text-slate-700">{selectedPrescription.createdAt?.substring(0, 10)}</span>
                </div>
              </div>

              {/* Prescription Medicine Items & Shelf Locations */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-emerald-600" />
                  Danh Sách Thuốc & Vị Trí Khay Trong Kho (Shelf Location):
                </h3>

                <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs">
                  <table className="w-full text-left">
                    <thead className="bg-slate-100 text-slate-700 uppercase font-bold text-[11px]">
                      <tr>
                        <th className="p-3">Tên thuốc</th>
                        <th className="p-3">Vị trí khay kho</th>
                        <th className="p-3">Số lượng xuất</th>
                        <th className="p-3">Liều dùng từ Bác sĩ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedPrescription.prescriptionItems?.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50">
                          <td className="p-3 font-bold text-slate-800">
                            {item.medication?.name}
                            <span className="block text-[10px] text-slate-400">Hoạt chất: {item.medication?.activeIngredient}</span>
                          </td>
                          <td className="p-3 font-mono font-bold text-emerald-700">
                            <span className="bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-emerald-600" />
                              {item.medication?.shelfLocation || 'A1-01'}
                            </span>
                          </td>
                          <td className="p-3 font-bold text-purple-700 text-sm">
                            {item.quantity} {item.medication?.unit}
                          </td>
                          <td className="p-3 text-slate-600 italic">
                            {item.instruction}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Dispense Action */}
              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  onClick={() => handleDispense(selectedPrescription.id)}
                  disabled={dispensing}
                  className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-600/20 flex items-center gap-2 transition disabled:opacity-50"
                >
                  <PackageCheck className="w-5 h-5" />
                  <span>{dispensing ? 'Đang xuất kho...' : 'XÁC NHẬN PHÁT THUỐC & TRỪ KHO'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white p-16 rounded-3xl border border-slate-200 text-center space-y-4">
              <Pill className="w-16 h-16 text-slate-300 mx-auto" />
              <h3 className="text-slate-800 font-bold text-lg">Chưa chọn đơn thuốc phát</h3>
              <p className="text-slate-400 text-xs max-w-sm mx-auto">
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
