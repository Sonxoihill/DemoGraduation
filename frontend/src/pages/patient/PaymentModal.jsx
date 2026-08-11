import React, { useState, useEffect } from 'react';
import axiosClient from '../../api/axiosClient';
import { QRCodeSVG } from 'qrcode.react';
import { Clock, ShieldCheck, CheckCircle, AlertCircle, X, CreditCard } from 'lucide-react';

const PaymentModal = ({ appointment, onSuccess, onClose }) => {
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes (600 seconds)
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleConfirmPayment = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axiosClient.post(`/patient/appointments/${appointment.appointmentCode}/confirm-payment`);
      if (res.success) {
        onSuccess();
      }
    } catch (err) {
      setError(err.message || 'Xác nhận thanh toán thất bại');
    } finally {
      setLoading(false);
    }
  };

  const doctor = appointment.slot?.doctor;
  const slot = appointment.slot;
  const fee = doctor?.consultationFee || 300000;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-slate-100 relative">

        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 to-indigo-700 p-6 text-white text-center relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1 rounded-full bg-white/10 hover:bg-white/20 transition"
          >
            <X className="w-5 h-5 text-white" />
          </button>
          <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-2 backdrop-blur-md">
            <CreditCard className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-lg font-black">Cổng Thanh Toán VNPay Sandbox</h3>
          <p className="text-xs text-blue-100 mt-1">Xác nhận thanh toán giữ slot khám bệnh</p>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 text-center">

          {/* Countdown Clock */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-amber-50 border border-amber-200 text-amber-800 rounded-full text-xs font-bold">
            <Clock className="w-4 h-4 text-amber-600 animate-pulse" />
            <span>Thời gian giữ chỗ còn lại:</span>
            <span className="font-mono text-sm text-red-600 font-extrabold">{formatTime(timeLeft)}</span>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2 text-left">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Booking Summary */}
          <div className="p-4 bg-slate-50 rounded-2xl text-xs space-y-2 text-left border border-slate-100">
            <div className="flex justify-between">
              <span className="text-slate-400">Mã lịch hẹn:</span>
              <span className="font-mono font-bold text-slate-800">{appointment.appointmentCode}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Bệnh nhân:</span>
              <span className="font-bold text-slate-800">{appointment.patientProfile?.fullName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Bác sĩ khám:</span>
              <span className="font-bold text-slate-800">{doctor?.user?.fullName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Khung giờ:</span>
              <span className="font-bold text-teal-700">
                {slot?.date} ({slot?.startTime?.substring(0, 5)} - {slot?.endTime?.substring(0, 5)})
              </span>
            </div>
            <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
              <span className="text-slate-600 font-bold">Tổng tiền thanh toán:</span>
              <span className="text-base font-black text-blue-700">
                {Number(fee).toLocaleString('vi-VN')} VNĐ
              </span>
            </div>
          </div>

          {/* QR Code Simulation */}
          <div className="p-4 bg-white border border-slate-200 rounded-2xl inline-block shadow-inner">
            <QRCodeSVG value={`VNPAY_PAYMENT_${appointment.appointmentCode}`} size={160} />
            <p className="text-[10px] text-slate-400 mt-2 font-medium">Quét mã QR bằng ứng dụng Ngân hàng / VNPay</p>
          </div>

          {/* Confirm Button */}
          <button
            onClick={handleConfirmPayment}
            disabled={loading || timeLeft <= 0}
            className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold rounded-xl shadow-lg shadow-teal-600/20 flex items-center justify-center gap-2 transition disabled:opacity-50"
          >
            {loading ? 'Đang xác nhận kết quả IPN...' : (
              <>
                <CheckCircle className="w-5 h-5" />
                <span>Giả lập Thanh toán Thành công</span>
              </>
            )}
          </button>

          <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
            Giao dịch được mã hóa và bảo mật bởi VNPay Gateway
          </p>

        </div>

      </div>
    </div>
  );
};

export default PaymentModal;
