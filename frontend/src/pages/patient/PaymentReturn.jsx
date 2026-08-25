import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';
import {
  CheckCircle2,
  XCircle,
  Clock,
  CreditCard,
  Building2,
  Calendar,
  ArrowRight,
  RefreshCw,
  Home,
  ShieldCheck,
  FileCheck,
  AlertCircle
} from 'lucide-react';

const PaymentReturn = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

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
          appointmentCode: searchParams.get('vnp_TxnRef'),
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
              <span className="px-3 py-1 bg-white/20 rounded-full text-xs font-bold uppercase tracking-wider">
                VNPAY Gateway
              </span>
              <h1 className="text-2xl font-black mt-2">Thanh Toán Thành Công!</h1>
              <p className="text-emerald-100 text-sm mt-1">
                Lịch khám bệnh của bạn đã được xác nhận và kích hoạt mã QR.
              </p>
            </div>
          ) : (
            <div className="bg-gradient-to-r from-rose-600 via-red-600 to-rose-700 p-8 text-white text-center relative">
              <div className="w-20 h-20 mx-auto rounded-full bg-white/20 backdrop-blur-md border-2 border-white/40 flex items-center justify-center text-white shadow-lg mb-3">
                <XCircle className="w-10 h-10" />
              </div>
              <span className="px-3 py-1 bg-white/20 rounded-full text-xs font-bold uppercase tracking-wider">
                VNPAY Gateway
              </span>
              <h1 className="text-2xl font-black mt-2">Giao Dịch Chưa Thành Công</h1>
              <p className="text-rose-100 text-sm mt-1">
                {result?.message || error || 'Thanh toán không hoàn tất hoặc đã bị hủy.'}
              </p>
            </div>
          )}

          {/* Body Content */}
          <div className="p-6 sm:p-8 space-y-6">

            {/* Receipt Details Box */}
            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 space-y-3.5 text-xs sm:text-sm">
              <div className="flex justify-between items-center pb-3 border-b border-slate-200">
                <span className="text-slate-500 font-medium flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-slate-400" /> Mã Lịch Hẹn:
                </span>
                <span className="font-mono font-black text-slate-900 text-base">
                  {result?.appointmentCode || searchParams.get('vnp_TxnRef') || '---'}
                </span>
              </div>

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
                  <Calendar className="w-4 h-4 text-slate-400" /> Thời Gian:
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
                  <p className="font-bold">Mã QR khám bệnh đã được tạo tự động!</p>
                  <p className="text-emerald-700 mt-0.5">
                    Hệ thống cũng đã gửi email xác nhận kèm mã QR đến hòm thư đăng ký của bạn. Vui lòng xuất trình mã QR khi đến quầy tiếp đón hoặc phòng khám.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-900 leading-relaxed">
                  <p className="font-bold">Lịch hẹn của bạn vẫn đang được giữ chỗ tạm thời.</p>
                  <p className="text-amber-700 mt-0.5">
                    Bạn có thể vào mục <b>Lịch Hẹn Của Tôi</b> để thanh toán lại hoặc chọn phương thức chuyển khoản khác trước khi slot hết hạn.
                  </p>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => navigate('/patient/appointments')}
                className="w-full py-3 px-4 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-teal-600/20 flex items-center justify-center gap-2 transition"
              >
                <span>Xem Lịch Hẹn & Mã QR</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <Link
                to="/"
                className="w-full py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition text-center"
              >
                <Home className="w-4 h-4" />
                <span>Về Trang Chủ</span>
              </Link>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default PaymentReturn;
