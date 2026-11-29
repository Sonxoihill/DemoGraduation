import React, { useState, useEffect } from 'react';
import axiosClient from '../../api/axiosClient';
import { QRCodeSVG } from 'qrcode.react';
import {
  Calendar,
  Clock,
  QrCode,
  XCircle,
  CheckCircle2,
  Stethoscope,
  X,
  User,
  Building2,
  Pill,
  ClipboardList,
  CreditCard,
  History,
  FileDown,
  Download,
  AlertTriangle,
  AlertCircle
} from 'lucide-react';
import PaymentModal from './PaymentModal';

const MyAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedQrAppt, setSelectedQrAppt] = useState(null);
  const [selectedPaymentAppt, setSelectedPaymentAppt] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [loadingRecord, setLoadingRecord] = useState(false);
  const [activeTab, setActiveTab] = useState('appointments');
  const [medHistory, setMedHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // State cho Modal hủy lịch & Toast thông báo chuyên nghiệp
  const [cancellingAppt, setCancellingAppt] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    fetchAppointments();
  }, []);

  // Tự động tắt Toast thông báo sau 4 giây
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast(null);
    }, 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get('/patient/appointments');
      if (res.success) setAppointments(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancellingAppt) return;
    setCancelling(true);
    try {
      const res = await axiosClient.post(`/patient/appointments/${cancellingAppt.id}/cancel`);
      if (res.success) {
        const apptCode = cancellingAppt.appointmentCode;
        setCancellingAppt(null);
        setToast({
          type: 'success',
          title: 'Hủy Lịch Khám Thành Công',
          message: `Lịch khám mã #${apptCode} đã được hủy. Khung giờ khám đã được giải phóng.`
        });
        fetchAppointments();
      }
    } catch (err) {
      setToast({
        type: 'error',
        title: 'Hủy Lịch Khám Thất Bại',
        message: err.message || 'Không thể hủy lịch khám lúc này. Vui lòng thử lại sau.'
      });
    } finally {
      setCancelling(false);
    }
  };

  const handleViewRecord = async (appointmentId) => {
    setLoadingRecord(true);
    try {
      const res = await axiosClient.get(`/patient/appointments/${appointmentId}/medical-record`);
      if (res.success) setSelectedRecord(res.data);
    } catch (err) {
      alert(err.message || 'Không tìm thấy kết quả khám cho lịch hẹn này');
    } finally {
      setLoadingRecord(false);
    }
  };

  const fetchMedicalHistory = async () => {
    setLoadingHistory(true);
    try {
      const res = await axiosClient.get('/patient/medical-history');
      if (res.success) setMedHistory(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleSwitchToHistory = () => {
    setActiveTab('history');
    if (medHistory.length === 0) fetchMedicalHistory();
  };

  const handleExportPdf = (type, id) => {
    window.open(`/api/v1/export/${type}/${id}`, '_blank');
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING_PAYMENT':
        return <span className="px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-bold rounded-lg">Chờ thanh toán</span>;
      case 'CONFIRMED':
        return <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold rounded-lg flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Đã xác nhận (Có mã QR)</span>;
      case 'CHECKED_IN':
        return <span className="px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-bold rounded-lg">Đã Check-in tại quầy</span>;
      case 'IN_PROGRESS':
        return <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-bold rounded-lg animate-pulse">Đang trong phòng khám</span>;
      case 'COMPLETED':
        return <span className="px-2.5 py-1 bg-teal-50 text-teal-700 border border-teal-200 text-[11px] font-bold rounded-lg">Hoàn tất khám bệnh</span>;
      case 'CANCELLED':
        return <span className="px-2.5 py-1 bg-slate-100 text-slate-500 border border-slate-200 text-[11px] font-bold rounded-lg">Đã hủy</span>;
      default:
        return <span className="px-2.5 py-1 bg-slate-100 text-slate-700 text-[11px] font-bold rounded-lg">{status}</span>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2">
            <Calendar className="w-6 h-6 text-teal-600" />
            Quản Lý Lịch Hẹn Cá Nhân
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Theo dõi lịch trình khám bệnh, mã QR check-in và lịch sử bệnh án
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('appointments')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
            activeTab === 'appointments'
              ? 'bg-teal-600 text-white'
              : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
          }`}
        >
          <Calendar className="w-4 h-4" /> Lịch Hẹn Của Tôi
          <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
            activeTab === 'appointments' ? 'bg-white/30 text-white' : 'bg-teal-100 text-teal-700'
          }`}>{appointments.length}</span>
        </button>
        <button
          onClick={handleSwitchToHistory}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
            activeTab === 'history'
              ? 'bg-indigo-600 text-white'
              : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
          }`}
        >
          <History className="w-4 h-4" /> Lịch Sử Bệnh Án
        </button>
      </div>

      {/* ── HISTORY TAB ── */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          {loadingHistory ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-28 bg-slate-100 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : medHistory.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
              <ClipboardList className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-600 font-bold">Chưa có lịch sử bệnh án</p>
              <p className="text-slate-400 text-xs mt-1">
                Sau khi khám bệnh hoàn tất, bệnh án sẽ hiển thị tại đây.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {medHistory.map(record => (
                <div key={record.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-indigo-500">Bệnh Án #{record.id}</span>
                      <h3 className="font-bold text-gray-800 text-sm mt-0.5">
                        {record.icd10Disease?.code} — {record.icd10Disease?.nameVi}
                      </h3>
                      {record.diagnosisConclusion && (
                        <p className="text-gray-600 text-xs mt-1 italic">"{record.diagnosisConclusion}"</p>
                      )}
                    </div>
                    <span className="text-xs text-gray-400 font-mono shrink-0 ml-4">
                      {record.createdAt?.substring(0, 10)}
                    </span>
                  </div>

                  {record.clinicalNotes && (
                    <div className="p-3 bg-blue-50 rounded-lg border border-blue-100 text-xs">
                      <span className="font-bold text-blue-700 block mb-1">Ghi chú lâm sàng:</span>
                      <span className="text-blue-900">{record.clinicalNotes}</span>
                    </div>
                  )}

                  {record.prescriptionItems?.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                        <Pill className="w-3.5 h-3.5 text-purple-500" /> Đơn thuốc được kê:
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {record.prescriptionItems.map(item => (
                          <div key={item.id} className="flex items-center justify-between px-3 py-2 bg-purple-50 rounded-lg border border-purple-100 text-xs">
                            <span className="font-semibold text-gray-800">{item.medication?.name}</span>
                            <div className="text-right">
                              <span className="font-bold text-purple-700">x{item.quantity}</span>
                              <p className="text-gray-400 text-[10px]">{item.instruction}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2 pt-2 border-t border-gray-100">
                    <button
                      onClick={() => handleExportPdf('prescription', record.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-lg transition"
                    >
                      <FileDown className="w-3.5 h-3.5" /> Tải Đơn Thuốc PDF
                    </button>
                    <button
                      onClick={() => handleExportPdf('medical-record', record.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-[11px] font-bold rounded-lg transition"
                    >
                      <Download className="w-3.5 h-3.5" /> Tải Phiếu Khám PDF
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── APPOINTMENTS TAB ── */}
      {activeTab === 'appointments' && (
        <>
          {loading ? (
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="h-32 bg-slate-200 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : appointments.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-200">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-700 font-bold text-base">Bạn chưa có lịch hẹn đặt khám nào</p>
              <p className="text-slate-400 text-xs mt-1">Hãy ra trang chủ chọn bác sĩ và đặt lịch ngay!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {appointments.map((appt) => {
                const slot = appt.slot;
                const doctor = slot?.doctor;
                return (
                  <div
                    key={appt.id}
                    className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs hover:shadow-md transition flex flex-col md:flex-row md:items-center justify-between gap-6"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="font-mono text-xs font-black bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg border">
                          Mã: {appt.appointmentCode}
                        </span>
                        {getStatusBadge(appt.status)}
                        {appt.queueNumber > 0 && (
                          <span className="bg-red-50 text-red-600 font-bold text-xs px-2.5 py-1 rounded-lg border border-red-200">
                            STT Gọi: #{appt.queueNumber}
                          </span>
                        )}
                      </div>

                      <div>
                        <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                          <Stethoscope className="w-4 h-4 text-teal-600" />
                          {doctor?.user?.fullName} ({doctor?.title})
                        </h3>
                        <p className="text-xs text-slate-500 font-medium flex items-center gap-2 mt-1">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          {doctor?.department?.name}
                          <span>•</span>
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          Hồ sơ: <strong className="text-slate-700">{appt.patientProfile?.fullName}</strong>
                        </p>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-slate-600">
                        <span className="flex items-center gap-1 font-semibold text-teal-700">
                          <Calendar className="w-3.5 h-3.5" /> {slot?.date}
                        </span>
                        <span className="flex items-center gap-1 font-semibold text-teal-700">
                          <Clock className="w-3.5 h-3.5" /> {slot?.startTime?.substring(0, 5)} - {slot?.endTime?.substring(0, 5)}
                        </span>
                      </div>

                      {appt.symptoms && (
                        <p className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                          <strong>Triệu chứng:</strong> {appt.symptoms}
                        </p>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                      {appt.status === 'PENDING_PAYMENT' && (
                        <button
                          onClick={() => setSelectedPaymentAppt(appt)}
                          className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition"
                        >
                          <CreditCard className="w-4 h-4" />
                          <span>Thanh Toán Ngay (VietQR)</span>
                        </button>
                      )}

                      {appt.status === 'CONFIRMED' && (
                        <button
                          onClick={() => setSelectedQrAppt(appt)}
                          className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition"
                        >
                          <QrCode className="w-4 h-4" />
                          <span>Xem Mã QR Check-in</span>
                        </button>
                      )}

                      {appt.status === 'COMPLETED' && (
                        <button
                          onClick={() => handleViewRecord(appt.id)}
                          disabled={loadingRecord}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition disabled:opacity-50"
                        >
                          <ClipboardList className="w-4 h-4" />
                          <span>{loadingRecord ? 'Đang tải...' : 'Xem Kết Quả Khám'}</span>
                        </button>
                      )}

                      {(appt.status === 'PENDING_PAYMENT' || appt.status === 'CONFIRMED') && (
                        <button
                          onClick={() => setCancellingAppt(appt)}
                          className="px-3.5 py-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow-2xs hover:shadow-xs"
                        >
                          <XCircle className="w-4 h-4 text-red-500" />
                          <span>Hủy Lịch</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ── PAYMENT MODAL ── */}
      {selectedPaymentAppt && (
        <PaymentModal
          appointment={selectedPaymentAppt}
          onSuccess={() => {
            setSelectedPaymentAppt(null);
            fetchAppointments();
          }}
          onClose={() => setSelectedPaymentAppt(null)}
        />
      )}

      {/* ── QR CODE MODAL ── */}
      {selectedQrAppt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white p-6 rounded-3xl shadow-2xl max-w-sm w-full text-center space-y-4 relative animate-in zoom-in duration-150">
            <button
              onClick={() => setSelectedQrAppt(null)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-bold text-slate-800">Mã QR Check-in Bệnh Viện</h3>
            <p className="text-xs text-slate-500">Vui lòng mở mã QR này đưa cho Tiếp tân quét khi tới viện</p>
            <div className="p-4 bg-white border-2 border-dashed border-teal-500 rounded-2xl inline-block shadow-sm">
              <QRCodeSVG value={selectedQrAppt.appointmentCode} size={200} />
            </div>
            <div className="text-xs bg-slate-50 p-3 rounded-xl space-y-1 text-left">
              <div className="flex justify-between">
                <span className="text-slate-400">Mã lịch hẹn:</span>
                <span className="font-bold font-mono">{selectedQrAppt.appointmentCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Bệnh nhân:</span>
                <span className="font-bold">{selectedQrAppt.patientProfile?.fullName}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── MEDICAL RECORD MODAL ── */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white p-6 rounded-3xl shadow-2xl max-w-lg w-full space-y-5 relative animate-in zoom-in duration-150 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedRecord(null)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-[10px] uppercase font-bold text-indigo-600">Kết Quả Khám Bệnh</span>
              <h3 className="text-lg font-black text-slate-800 mt-1">Bệnh án điện tử</h3>
            </div>

            {/* Diagnosis */}
            <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-200 space-y-2">
              <h4 className="text-xs font-bold text-indigo-800 uppercase tracking-wider flex items-center gap-1.5">
                <Stethoscope className="w-4 h-4 text-indigo-600" /> Chẩn Đoán (ICD-10)
              </h4>
              <p className="text-sm font-bold text-slate-800">
                {selectedRecord.icd10Disease?.code} — {selectedRecord.icd10Disease?.nameVi || selectedRecord.icd10Disease?.name}
              </p>
              {selectedRecord.diagnosisConclusion && (
                <p className="text-xs text-slate-600 italic">Kết luận: {selectedRecord.diagnosisConclusion}</p>
              )}
              {selectedRecord.clinicalNotes && (
                <p className="text-xs text-slate-500">Ghi chú lâm sàng: {selectedRecord.clinicalNotes}</p>
              )}
              <p className="text-[10px] text-slate-400 font-mono">
                Ngày khám: {selectedRecord.createdAt?.substring(0, 10)}
              </p>
            </div>

            {/* Prescription */}
            {selectedRecord.prescriptionItems?.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Pill className="w-4 h-4 text-purple-600" /> Đơn Thuốc Được Kê
                </h4>
                <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs">
                  <table className="w-full text-left">
                    <thead className="bg-slate-100 text-slate-700 uppercase font-bold text-[11px]">
                      <tr>
                        <th className="p-3">Tên thuốc</th>
                        <th className="p-3">Số lượng</th>
                        <th className="p-3">Cách dùng</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedRecord.prescriptionItems.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50">
                          <td className="p-3 font-bold text-slate-800">
                            {item.medication?.name}
                            <span className="block text-[10px] text-slate-400">{item.medication?.activeIngredient}</span>
                          </td>
                          <td className="p-3 font-bold text-purple-700">{item.quantity} {item.medication?.unit}</td>
                          <td className="p-3 text-slate-600 italic">{item.instruction}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Footer buttons */}
            <div className="pt-3 border-t border-slate-100 flex gap-2 justify-end flex-wrap">
              <button
                onClick={() => handleExportPdf('prescription', selectedRecord.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-lg transition"
              >
                <FileDown className="w-3.5 h-3.5" /> Tải Đơn Thuốc PDF
              </button>
              <button
                onClick={() => handleExportPdf('medical-record', selectedRecord.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-[11px] font-bold rounded-lg transition"
              >
                <Download className="w-3.5 h-3.5" /> Tải Phiếu Khám PDF
              </button>
              <button
                onClick={() => setSelectedRecord(null)}
                className="px-5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL XÁC NHẬN HỦY LỊCH KHÁM ── */}
      {cancellingAppt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-100 overflow-hidden relative animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-red-600 via-rose-600 to-red-700 p-6 text-white text-center relative">
              <button
                onClick={() => !cancelling && setCancellingAppt(null)}
                disabled={cancelling}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="w-14 h-14 mx-auto rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white shadow-lg mb-3">
                <AlertTriangle className="w-8 h-8 text-amber-200" />
              </div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full bg-white/20 border border-white/30 text-rose-100">
                Xác Nhận Hủy Lịch Khám
              </span>
              <h3 className="text-xl font-black mt-2">Bạn có chắc muốn hủy?</h3>
              <p className="text-xs text-rose-100 mt-1">
                Lịch khám sau khi hủy sẽ không thể hoàn tác lại.
              </p>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-4">
              {/* Appointment summary card */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-2.5 text-xs">
                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                  <span className="text-slate-500 font-medium">Mã lịch hẹn:</span>
                  <span className="font-mono font-black text-sm bg-rose-50 text-rose-800 px-2.5 py-0.5 rounded-lg border border-rose-200">
                    {cancellingAppt.appointmentCode}
                  </span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                  <span className="text-slate-500 font-medium">Bệnh nhân:</span>
                  <span className="font-bold text-slate-800">
                    {cancellingAppt.patientProfile?.fullName}
                  </span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                  <span className="text-slate-500 font-medium">Bác sĩ phụ trách:</span>
                  <span className="font-bold text-teal-700">
                    {cancellingAppt.slot?.doctor?.user?.fullName} ({cancellingAppt.slot?.doctor?.department?.name})
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Thời gian khám:</span>
                  <span className="font-bold text-slate-800">
                    {cancellingAppt.slot?.date} ({cancellingAppt.slot?.startTime?.substring(0, 5)} - {cancellingAppt.slot?.endTime?.substring(0, 5)})
                  </span>
                </div>
              </div>

              {/* Warning note */}
              <div className="p-3.5 bg-amber-50/90 border border-amber-200 rounded-2xl flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-[11px] text-amber-900 leading-relaxed">
                  <strong>Lưu ý:</strong> Khung giờ này sẽ ngay lập tức được mở lại cho bệnh nhân khác. Nếu vẫn muốn đi khám, bạn cần thao tác đặt lịch mới.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCancellingAppt(null)}
                  disabled={cancelling}
                  className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition text-center disabled:opacity-50"
                >
                  Không, Giữ Lịch
                </button>
                <button
                  type="button"
                  onClick={handleConfirmCancel}
                  disabled={cancelling}
                  className="py-3 px-4 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-red-600/25 flex items-center justify-center gap-1.5 transition disabled:opacity-50"
                >
                  {cancelling ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <XCircle className="w-4 h-4" />
                      <span>Xác Nhận Hủy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── TOAST THÔNG BÁO NỔI BẬT (THAY CHO ALERT) ── */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 max-w-md w-full animate-in slide-in-from-top-4 duration-300 drop-shadow-2xl">
          <div
            className={`p-4 rounded-2xl border shadow-xl flex items-start gap-3 backdrop-blur-md ${
              toast.type === 'success'
                ? 'bg-slate-900/95 border-emerald-500/50 text-white'
                : 'bg-slate-900/95 border-rose-500/50 text-white'
            }`}
          >
            <div
              className={`p-2 rounded-xl shrink-0 ${
                toast.type === 'success' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
              }`}
            >
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : (
                <AlertCircle className="w-5 h-5" />
              )}
            </div>
            <div className="flex-1 pt-0.5">
              <h4 className="font-bold text-sm tracking-wide">{toast.title}</h4>
              <p className="text-xs text-gray-200 mt-0.5 leading-relaxed">{toast.message}</p>
            </div>
            <button
              onClick={() => setToast(null)}
              className="text-gray-400 hover:text-white transition p-1 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyAppointments;
