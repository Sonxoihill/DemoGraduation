import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';
import { useAuth } from '../../context/AuthContext';
import {
  CheckCircle2,
  XCircle,
  CreditCard,
  Building2,
  Calendar,
  ArrowRight,
  RefreshCw,
  Home,
  ShieldCheck,
  FileCheck,
  AlertCircle,
  FileDown,
  ClipboardList,
  UserCheck
} from 'lucide-react';

const PaymentReturn = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    verifyPayment();
  }, []);

  const verifyPayment = async () => {
    setLoading(true);
    setError(null);
    try {
      // Forward all search query params from VNPAY to our backend
      const queryString = searchParams.toString();
      if (!queryString) {
        throw new Error('Không tìm thấy tham số kết quả thanh toán từ VNPAY');
      }

      const res = await axiosClient.get(`/payment/vnpay-return?${queryString}`);
      if (res.data) {
        setResult(res.data);
      } else {
        setResult({
          success: res.success,
          message: res.message,
          invoiceCode: searchParams.get('vnp_TxnRef'),
          transactionNo: searchParams.get('vnp_TransactionNo'),
          bankCode: searchParams.get('vnp_BankCode'),
          amount: Number(searchParams.get('vnp_Amount') || 0) / 100,
          responseCode: searchParams.get('vnp_ResponseCode')
        });
      }
    } catch (err) {
      console.error('Lỗi xác thực thanh toán VNPAY:', err);
      setError(err.message || 'Không thể xác thực kết quả thanh toán VNPAY');
    } finally {
      setLoading(false);
    }
  };

  const formatPayDate = (rawDate) => {
    if (!rawDate || rawDate.length !== 14) return new Date().toLocaleString('vi-VN');
    // yyyyMMddHHmmss
    const y = rawDate.substring(0, 4);
    const m = rawDate.substring(4, 6);
    const d = rawDate.substring(6, 8);
    const h = rawDate.substring(8, 10);
    const min = rawDate.substring(10, 12);
    const s = rawDate.substring(12, 14);
    return `${h}:${min}:${s} - ${d}/${m}/${y}`;
  };

  const isSuccess = result?.success || result?.responseCode === '00';
  const rawDate = searchParams.get('vnp_PayDate');
  const invoiceId = result?.invoice?.id;
  const isReceptionistOrAdmin = user?.roles?.some(r => ['ROLE_RECEPTIONIST', 'ROLE_ADMIN'].includes(r));

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6">
        <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 flex flex-col items-center max-w-md w-full text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-teal-50 border-2 border-teal-500/30 flex items-center justify-center text-teal-600 animate-spin">
            <RefreshCw className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-800">Đang Xác Thực Giao Dịch</h2>
          <p className="text-sm text-slate-500">
            Hệ thống đang kiểm tra chữ ký bảo mật và cập nhật trạng thái thanh toán từ cổng VNPAY...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-xl w-full">

        {/* Card Main */}
        <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">

          {/* Header Banner */}
          {isSuccess ? (
            <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 p-8 text-white text-center relative">
              <div className="w-20 h-20 mx-auto rounded-full bg-white/20 backdrop-blur-md border-2 border-white/40 flex items-center justify-center text-white shadow-lg mb-3 animate-bounce">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <span className="px-3.5 py-1 bg-white/20 rounded-full text-xs font-extrabold uppercase tracking-wider border border-white/30">
                VNPAY Gateway
              </span>
              <h1 className="text-2xl font-black mt-2">Thanh Toán Viện Phí Thành Công!</h1>
              <p className="text-emerald-100 text-xs sm:text-sm mt-1">
                Giao dịch thanh toán dịch vụ y tế qua cổng VNPAY đã được ghi nhận trên hệ thống bệnh viện.
              </p>
            </div>
          ) : (
            <div className="bg-gradient-to-r from-rose-600 via-red-600 to-rose-700 p-8 text-white text-center relative">
              <div className="w-20 h-20 mx-auto rounded-full bg-white/20 backdrop-blur-md border-2 border-white/40 flex items-center justify-center text-white shadow-lg mb-3">
                <XCircle className="w-10 h-10" />
              </div>
              <span className="px-3.5 py-1 bg-white/20 rounded-full text-xs font-extrabold uppercase tracking-wider border border-white/30">
                VNPAY Gateway
              </span>
              <h1 className="text-2xl font-black mt-2">Giao Dịch Chưa Thành Công</h1>
              <p className="text-rose-100 text-xs sm:text-sm mt-1">
                {result?.message || error || 'Thanh toán không hoàn tất hoặc đã bị hủy từ cổng VNPAY.'}
              </p>
            </div>
          )}

          {/* Body Content */}
          <div className="p-6 sm:p-8 space-y-6">

            {/* Receipt Details Box */}
            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 space-y-3.5 text-xs sm:text-sm">
              <div className="flex justify-between items-center pb-3 border-b border-slate-200">
                <span className="text-slate-500 font-medium flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-slate-400" /> Mã Hóa Đơn:
                </span>
                <span className="font-mono font-black text-slate-900 text-base">
                  {result?.invoiceCode || result?.invoice?.invoiceCode || searchParams.get('vnp_TxnRef') || '---'}
                </span>
              </div>

              {result?.invoice?.appointment?.patientProfile?.fullName && (
                <div className="flex justify-between items-center pb-3 border-b border-slate-200">
                  <span className="text-slate-500 font-medium">Bệnh Nhân:</span>
                  <span className="font-bold text-slate-800">
                    {result.invoice.appointment.patientProfile.fullName}
                  </span>
                </div>
              )}

              <div className="flex justify-between items-center pb-3 border-b border-slate-200">
                <span className="text-slate-500 font-medium flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-slate-400" /> Mã Giao Dịch VNPAY:
                </span>
                <span className="font-mono font-bold text-slate-700">
                  {result?.transactionNo || searchParams.get('vnp_TransactionNo') || '---'}
                </span>
              </div>

              <div className="flex justify-between items-center pb-3 border-b border-slate-200">
                <span className="text-slate-500 font-medium flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-slate-400" /> Ngân Hàng Thanh Toán:
                </span>
                <span className="font-bold text-slate-800 uppercase">
                  {result?.bankCode || searchParams.get('vnp_BankCode') || 'VNPAY'}
                </span>
              </div>

              <div className="flex justify-between items-center pb-3 border-b border-slate-200">
                <span className="text-slate-500 font-medium flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-400" /> Thời Gian Thanh Toán:
                </span>
                <span className="font-medium text-slate-700">
                  {formatPayDate(rawDate)}
                </span>
              </div>

              <div className="flex justify-between items-center pt-1">
                <span className="text-slate-600 font-bold">Tổng Số Tiền:</span>
                <span className={`text-lg font-black ${isSuccess ? 'text-teal-700' : 'text-slate-800'}`}>
                  {Number(result?.amount || Number(searchParams.get('vnp_Amount') || 0) / 100).toLocaleString('vi-VN')} VNĐ
                </span>
              </div>
            </div>

            {/* Notification / Next step */}
            {isSuccess ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs text-emerald-900 leading-relaxed">
                  <p className="font-bold">Hóa đơn dịch vụ y tế đã được thanh toán hoàn tất!</p>
                  <p className="text-emerald-700 mt-0.5">
                    Hệ thống bệnh viện đã ghi nhận giao dịch thành công. Biên lai điện tử đã được lưu vào hồ sơ khám của bạn.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-900 leading-relaxed">
                  <p className="font-bold">Giao dịch thanh toán chưa hoàn tất.</p>
                  <p className="text-amber-700 mt-0.5">
                    Hóa đơn viện phí vẫn được lưu trong hệ thống. Bạn có thể liên hệ quầy thu ngân hoặc thử thanh toán lại.
                  </p>
                </div>
              </div>
            )}

            {/* Action Buttons - Replacement without 'Xem QR đặt lịch' */}
            <div className="space-y-2.5 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={() => navigate('/patient/appointments')}
                  className="w-full py-3 px-4 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-teal-600/20 flex items-center justify-center gap-2 transition"
                >
                  <ClipboardList className="w-4 h-4" />
                  <span>Xem Lịch Sử Khám & Bệnh Án</span>
                </button>

                {invoiceId ? (
                  <button
                    onClick={() => window.open(`/api/v1/export/invoice/${invoiceId}`, '_blank')}
                    className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md flex items-center justify-center gap-2 transition"
                  >
                    <FileDown className="w-4 h-4" />
                    <span>Tải Hóa Đơn / Biên Lai PDF</span>
                  </button>
                ) : (
                  <Link
                    to="/"
                    className="w-full py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 transition text-center"
                  >
                    <Home className="w-4 h-4" />
                    <span>Về Trang Chủ</span>
                  </Link>
                )}
              </div>

              {/* Auxiliary Buttons */}
              <div className="flex items-center justify-center gap-4 pt-1">
                {invoiceId && (
                  <Link
                    to="/"
                    className="text-xs font-bold text-slate-500 hover:text-slate-700 flex items-center gap-1.5 transition"
                  >
                    <Home className="w-3.5 h-3.5" />
                    <span>Về Trang Chủ</span>
                  </Link>
                )}

                {isReceptionistOrAdmin && (
                  <button
                    onClick={() => navigate('/reception')}
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1.5 transition"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Quay Lại Quầy Thu Ngân / Tiếp Đón</span>
                  </button>
                )}
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default PaymentReturn;
