import React, { useState, useEffect } from 'react';
import axiosClient from '../../api/axiosClient';
import {
  Clock,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  X,
  CreditCard,
  Copy,
  Check,
  QrCode,
  Building2,
  User,
  Sparkles,
  ExternalLink,
  Zap,
  HelpCircle,
  RefreshCw
} from 'lucide-react';

const PaymentModal = ({ appointment, onSuccess, onClose }) => {
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes (600 seconds)
  const [loading, setLoading] = useState(false);
  const [vnpayLoading, setVnpayLoading] = useState(false);
  const [error, setError] = useState('');
  const [copiedField, setCopiedField] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('vnpay'); // 'vnpay' | 'vietqr'

  // Payment config state
  const [paymentConfig, setPaymentConfig] = useState({
    bankId: 'MB',
    bankName: 'Ngân hàng TMCP Quân Đội (MB Bank)',
    accountNo: '0388888888',
    accountName: 'BV DAKHOA MINI-HIS',
    template: 'compact2',
    transferSyntax: 'KHAM'
  });

  useEffect(() => {
    fetchPaymentConfig();
  }, []);

  // Countdown timer
  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  // Background Auto-Polling: Check if appointment got confirmed
  useEffect(() => {
    const checkStatusInterval = setInterval(async () => {
      try {
        const res = await axiosClient.get('/patient/appointments');
        if (res.success && Array.isArray(res.data)) {
          const current = res.data.find(
            (a) => a.appointmentCode === appointment.appointmentCode
          );
          if (current && current.status === 'CONFIRMED') {
            clearInterval(checkStatusInterval);
            onSuccess();
          }
        }
      } catch (err) {
        // silent fail on polling
      }
    }, 3000);

    return () => clearInterval(checkStatusInterval);
  }, [appointment.appointmentCode, onSuccess]);

  const fetchPaymentConfig = async () => {
    try {
      const res = await axiosClient.get('/payment-config');
      if (res.success && res.data) {
        setPaymentConfig(res.data);
      }
    } catch (err) {
      console.warn('Sử dụng cấu hình ngân hàng mặc định:', err);
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleCopy = (text, fieldName) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(''), 2000);
  };

  // VNPAY 1-Click Redirect
  const handleVNPayPayment = async () => {
    setVnpayLoading(true);
    setError('');
    try {
      const res = await axiosClient.post(
        `/patient/payment/vnpay/create-url?appointmentCode=${appointment.appointmentCode}`
      );
      if (res.success && res.data?.paymentUrl) {
        // Redirect browser directly to VNPAY Sandbox Gateway
        window.location.href = res.data.paymentUrl;
      } else {
        throw new Error(res.message || 'Không thể tạo liên kết thanh toán VNPAY');
      }
    } catch (err) {
      setError(err.message || 'Lỗi kết nối cổng thanh toán VNPAY');
      setVnpayLoading(false);
    }
  };

  // Manual Status Check (Polling)
  const handleCheckStatus = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axiosClient.get('/patient/appointments');
      if (res.success && Array.isArray(res.data)) {
        const current = res.data.find(
          (a) => a.appointmentCode === appointment.appointmentCode
        );
        if (current && current.status === 'CONFIRMED') {
          onSuccess();
          return;
        }
      }
      setError('Hệ thống chưa nhận được tín hiệu thanh toán từ ngân hàng. Vui lòng thử lại sau vài giây hoặc chuyển qua VNPAY.');
    } catch (err) {
      setError(err.message || 'Lỗi kiểm tra trạng thái thanh toán');
    } finally {
      setLoading(false);
    }
  };

  const doctor = appointment.slot?.doctor;
  const slot = appointment.slot;
  const fee = doctor?.consultationFee || 300000;
  const transferContent = `${paymentConfig.transferSyntax || 'KHAM'} ${appointment.appointmentCode}`;

  // VietQR Dynamic Image URL (VietQR Standard Napas 247)
  const vietQrUrl = `https://img.vietqr.io/image/${paymentConfig.bankId}-${paymentConfig.accountNo}-${paymentConfig.template || 'compact2'}.png?amount=${fee}&addInfo=${encodeURIComponent(transferContent)}&accountName=${encodeURIComponent(paymentConfig.accountName)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border border-slate-100 relative my-6">

        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-teal-900 to-slate-900 p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center text-teal-300 backdrop-blur-md">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/30">
                  Thanh Toán An Toàn
                </span>
                <span className="text-[10px] text-slate-300">Cổng VNPAY / VietQR</span>
              </div>
              <h3 className="text-lg font-black text-white mt-0.5">Thanh Toán Đặt Lịch Khám Bệnh</h3>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">

          {/* Countdown & Status Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-amber-50/80 border border-amber-200 rounded-2xl">
            <div className="flex items-center gap-2 text-xs text-amber-900 font-medium">
              <Clock className="w-4 h-4 text-amber-600 animate-pulse shrink-0" />
              <span>Thời gian giữ slot khám còn lại:</span>
            </div>
            <div className="px-3.5 py-1 bg-white rounded-xl border border-amber-300 shadow-xs">
              <span className="font-mono text-base text-red-600 font-black tracking-wider">
                {formatTime(timeLeft)}
              </span>
            </div>
          </div>

          {error && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Method Selection Tabs */}
          <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-100 rounded-2xl border border-slate-200">
            <button
              type="button"
              onClick={() => setPaymentMethod('vnpay')}
              className={`py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition ${paymentMethod === 'vnpay'
                  ? 'bg-white text-teal-800 shadow-md border border-slate-200/80'
                  : 'text-slate-500 hover:text-slate-800'
                }`}
            >
              <Zap className="w-4 h-4 text-blue-600" />
              <span>Cổng VNPAY (Tự động)</span>
              <span className="text-[9px] bg-teal-100 text-teal-700 font-extrabold px-1.5 py-0.5 rounded-full">
                Khuyên dùng
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod('vietqr')}
              className={`py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition ${paymentMethod === 'vietqr'
                  ? 'bg-white text-teal-800 shadow-md border border-slate-200/80'
                  : 'text-slate-500 hover:text-slate-800'
                }`}
            >
              <QrCode className="w-4 h-4 text-teal-600" />
              <span>Chuyển Khoản VietQR</span>
            </button>
          </div>

          {/* Tab 1: VNPAY Integration */}
          {paymentMethod === 'vnpay' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="bg-gradient-to-br from-blue-50/80 via-slate-50 to-teal-50/80 border border-blue-200/80 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black text-xs shadow-md">
                      VNPAY
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm">Cổng Thanh Toán Quốc Gia VNPAY</h4>
                      <p className="text-[11px] text-slate-500">
                        Hỗ trợ Thẻ ATM 40+ ngân hàng, VNPAY QR, Thẻ Visa/Mastercard
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-slate-500 block">Số tiền thanh toán:</span>
                    <span className="font-black text-teal-700 text-lg">
                      {Number(fee).toLocaleString('vi-VN')} VNĐ
                    </span>
                  </div>
                </div>

                {/* Patient & Booking Summary */}
                <div className="text-[11px] text-slate-600 bg-white/90 p-3.5 rounded-xl border border-slate-200 space-y-1">
                  <div className="flex justify-between">
                    <span>Mã lịch hẹn:</span>
                    <span className="font-mono font-bold text-blue-700">{appointment.appointmentCode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Bác sĩ khám:</span>
                    <span className="font-bold text-slate-700">{doctor?.user?.fullName} ({doctor?.department?.name})</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Khung giờ:</span>
                    <span className="font-bold text-teal-700">{slot?.date} ({slot?.startTime?.substring(0, 5)} - {slot?.endTime?.substring(0, 5)})</span>
                  </div>
                </div>

                {/* Test Account Guide Box for Sandbox */}
                <div className="p-3 bg-amber-50/90 border border-amber-200/90 rounded-xl text-[11px] text-amber-900 space-y-1.5">
                  <div className="flex items-center gap-1.5 font-bold text-amber-800">
                    <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
                    <span>Thông tin thẻ Test VNPAY Sandbox:</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    <div>
                      <span className="text-slate-500">Ngân hàng: </span>
                      <b>NCB</b>
                    </div>
                    <div>
                      <span className="text-slate-500">Tên chủ thẻ: </span>
                      <b>NGUYEN VAN A</b>
                    </div>
                    <div className="col-span-2 flex items-center justify-between bg-white px-2 py-1 rounded border border-amber-200">
                      <span>Số thẻ: <b>9704198526191432198</b></span>
                      <button
                        type="button"
                        onClick={() => handleCopy('9704198526191432198', 'testCard')}
                        className="text-teal-700 hover:text-teal-900 font-bold"
                      >
                        {copiedField === 'testCard' ? 'Đã chép!' : 'Sao chép'}
                      </button>
                    </div>
                    <div>
                      <span className="text-slate-500">Ngày phát hành: </span>
                      <b>07/15</b>
                    </div>
                    <div>
                      <span className="text-slate-500">Mã OTP: </span>
                      <b>123456</b>
                    </div>
                  </div>
                </div>

              </div>

              {/* VNPAY Pay Button */}
              <button
                type="button"
                onClick={handleVNPayPayment}
                disabled={vnpayLoading || timeLeft <= 0}
                className="w-full py-4 bg-gradient-to-r from-blue-600 via-teal-600 to-blue-700 hover:from-blue-700 hover:to-teal-700 text-white font-black text-sm rounded-2xl shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                {vnpayLoading ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span>Đang chuyển hướng sang cổng VNPAY...</span>
                  </>
                ) : (
                  <>
                    <span>Thanh Toán Ngay Với VNPAY Sandbox</span>
                    <ExternalLink className="w-4 h-4" />
                  </>
                )}
              </button>

            </div>
          )}

          {/* Tab 2: VietQR Transfer */}
          {paymentMethod === 'vietqr' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">

                {/* Left Column: VietQR Image */}
                <div className="md:col-span-5 flex flex-col items-center justify-center text-center">
                  <div className="p-3 bg-white border-2 border-teal-500/30 rounded-2xl shadow-lg hover:shadow-teal-500/10 transition relative group">
                    <img
                      src={vietQrUrl}
                      alt="Mã VietQR Thanh Toán"
                      className="w-52 h-auto rounded-xl object-contain"
                      loading="eager"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-2 font-medium flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                    Quét bằng App Ngân Hàng hoặc MoMo
                  </p>
                </div>

                {/* Right Column: Banking Information */}
                <div className="md:col-span-7 space-y-2.5">
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2 text-xs">

                    {/* Bank Name */}
                    <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                      <span className="text-slate-500 font-medium flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" /> Ngân hàng:
                      </span>
                      <span className="font-bold text-slate-800 text-right">
                        {paymentConfig.bankName} ({paymentConfig.bankId})
                      </span>
                    </div>

                    {/* Account Number */}
                    <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                      <span className="text-slate-500 font-medium flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5 text-slate-400" /> Số tài khoản:
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-black text-slate-900 text-sm">
                          {paymentConfig.accountNo}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(paymentConfig.accountNo, 'accountNo')}
                          className="p-1 hover:bg-slate-200 rounded-md text-slate-600 transition"
                          title="Sao chép số tài khoản"
                        >
                          {copiedField === 'accountNo' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Account Name */}
                    <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                      <span className="text-slate-500 font-medium flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-slate-400" /> Chủ TK:
                      </span>
                      <span className="font-bold text-slate-800 uppercase">
                        {paymentConfig.accountName}
                      </span>
                    </div>

                    {/* Amount */}
                    <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                      <span className="text-slate-500 font-medium">Số tiền:</span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-black text-teal-700 text-sm">
                          {Number(fee).toLocaleString('vi-VN')} VNĐ
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(fee.toString(), 'amount')}
                          className="p-1 hover:bg-slate-200 rounded-md text-slate-600 transition"
                          title="Sao chép số tiền"
                        >
                          {copiedField === 'amount' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Transfer Syntax */}
                    <div className="flex justify-between items-center pt-0.5">
                      <span className="text-slate-500 font-medium">Nội dung CK:</span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-extrabold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-200 text-xs">
                          {transferContent}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(transferContent, 'content')}
                          className="p-1 hover:bg-slate-200 rounded-md text-slate-600 transition"
                          title="Sao chép nội dung chuyển khoản"
                        >
                          {copiedField === 'content' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                  </div>
                </div>

              </div>

              {/* Action Button for VietQR */}
              <button
                type="button"
                onClick={handleCheckStatus}
                disabled={loading || timeLeft <= 0}
                className="w-full py-3.5 bg-gradient-to-r from-teal-600 via-emerald-600 to-teal-700 hover:from-teal-700 hover:to-emerald-700 text-white font-bold text-sm rounded-2xl shadow-lg shadow-teal-600/25 flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Đang đối soát giao dịch ngân hàng...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4" />
                    <span>Kiểm Tra Trạng Thái Thanh Toán</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* Quick Copy Feedback */}
          {copiedField && (
            <div className="p-2 bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold rounded-xl text-center flex items-center justify-center gap-1.5 animate-in fade-in">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
              <span>Đã sao chép vào bộ nhớ tạm!</span>
            </div>
          )}

          {/* Footer Security Notice */}
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 text-center pt-1">
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            <span>Hệ thống tự động kích hoạt mã QR khám bệnh và gửi email xác nhận ngay sau khi thanh toán.</span>
          </div>

        </div>

      </div>
    </div>
  );
};

export default PaymentModal;
