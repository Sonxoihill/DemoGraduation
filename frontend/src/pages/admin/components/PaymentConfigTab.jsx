import React, { useState, useEffect } from 'react';
import axiosClient from '../../../api/axiosClient';
import { QrCode, CreditCard, Save, Copy, Check, Sparkles, Building2, User, CheckCircle2, AlertCircle, X } from 'lucide-react';

const VIETNAMESE_BANKS = [
  { id: 'MB', name: 'MBBank - Ngân hàng TMCP Quân Đội' },
  { id: 'VCB', name: 'Vietcombank - Ngân hàng TMCP Ngoại Thương VN' },
  { id: 'TCB', name: 'Techcombank - Ngân hàng TMCP Kỹ Thương VN' },
  { id: 'ICB', name: 'VietinBank - Ngân hàng TMCP Công Thương VN' },
  { id: 'BIDV', name: 'BIDV - Ngân hàng TMCP Đầu Tư và Phát Triển VN' },
  { id: 'ACB', name: 'ACB - Ngân hàng TMCP Á Châu' },
  { id: 'VPB', name: 'VPBank - Ngân hàng TMCP Việt Nam Thịnh Vượng' },
  { id: 'TPB', name: 'TPBank - Ngân hàng TMCP Tiên Phong' },
  { id: 'STB', name: 'Sacombank - Ngân hàng TMCP Sài Gòn Thương Tín' },
  { id: 'HDB', name: 'HDBank - Ngân hàng TMCP Phát Triển TP.HCM' },
  { id: 'VIB', name: 'VIB - Ngân hàng TMCP Quốc Tế VN' },
  { id: 'SHB', name: 'SHB - Ngân hàng TMCP Sài Gòn - Hà Nội' },
  { id: 'MSB', name: 'MSB - Ngân hàng TMCP Hàng Hải VN' },
  { id: 'OCB', name: 'OCB - Ngân hàng TMCP Phương Đông' },
  { id: 'LPB', name: 'LPBank - Ngân hàng TMCP Lộc Phát VN' },
  { id: 'SEAB', name: 'SeABank - Ngân hàng TMCP Đông Nam Á' }
];

const PaymentConfigTab = () => {
  const [paymentConfig, setPaymentConfig] = useState({
    bankId: 'MB',
    bankName: 'Ngân hàng TMCP Quân Đội (MB Bank)',
    accountNo: '0388888888',
    accountName: 'BV DAKHOA MINI-HIS',
    template: 'compact2',
    transferSyntax: 'KHAM'
  });
  const [loadingConfig, setLoadingConfig] = useState(false);
  const [savingConfig, setSavingConfig] = useState(false);
  const [copiedBankField, setCopiedBankField] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchPaymentConfig();
  }, []);

  const fetchPaymentConfig = async () => {
    setLoadingConfig(true);
    try {
      const res = await axiosClient.get('/admin/payment-config');
      if (res.success && res.data) {
        setPaymentConfig(res.data);
      }
    } catch (err) {
      console.error('Lỗi tải cấu hình ngân hàng:', err);
    } finally {
      setLoadingConfig(false);
    }
  };

  const handleSavePaymentConfig = async (e) => {
    e.preventDefault();
    setSavingConfig(true);
    setError('');
    setSuccessMsg('');
    try {
      const res = await axiosClient.put('/admin/payment-config', paymentConfig);
      if (res.success) {
        setSuccessMsg('Cập nhật cấu hình tài khoản VietQR thành công!');
        setPaymentConfig(res.data);
      }
    } catch (err) {
      setError(err.message || 'Lỗi cập nhật cấu hình thanh toán');
    } finally {
      setSavingConfig(false);
    }
  };

  const handleCopyBankText = (text, fieldName) => {
    navigator.clipboard.writeText(text);
    setCopiedBankField(fieldName);
    setTimeout(() => setCopiedBankField(''), 2000);
  };

  const previewQrUrl = `https://img.vietqr.io/image/${paymentConfig.bankId}-${paymentConfig.accountNo}-${paymentConfig.template || 'compact2'}.png?amount=300000&addInfo=${encodeURIComponent((paymentConfig.transferSyntax || 'KHAM') + ' DEMO123')}&accountName=${encodeURIComponent(paymentConfig.accountName)}`;

  return (
    <div className="space-y-6">
      {successMsg && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-800 text-xs rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-600" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg('')}><X className="w-4 h-4" /></button>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 text-xs rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError('')}><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Config Form */}
        <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-5">
          <div className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-gray-800 text-sm">Cấu Hình Tài Khoản Thu Phí VietQR</h3>
          </div>
          <p className="text-xs text-gray-500">
            Thông tin này sẽ được áp dụng tự động để sinh mã QR thanh toán chuẩn Napas 247 khi bệnh nhân đặt lịch
          </p>

          <form onSubmit={handleSavePaymentConfig} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-gray-700 mb-1">Ngân hàng thụ hưởng:</label>
              <select
                value={paymentConfig.bankId}
                onChange={(e) => {
                  const b = VIETNAMESE_BANKS.find(item => item.id === e.target.value);
                  setPaymentConfig({
                    ...paymentConfig,
                    bankId: e.target.value,
                    bankName: b ? b.name : paymentConfig.bankName
                  });
                }}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 font-medium outline-hidden"
              >
                {VIETNAMESE_BANKS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Số tài khoản ngân hàng:</label>
              <input
                type="text"
                required
                value={paymentConfig.accountNo}
                onChange={(e) => setPaymentConfig({ ...paymentConfig, accountNo: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 font-mono font-bold outline-hidden"
                placeholder="0388888888"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Tên chủ tài khoản (In hoa không dấu):</label>
              <input
                type="text"
                required
                value={paymentConfig.accountName}
                onChange={(e) => setPaymentConfig({ ...paymentConfig, accountName: e.target.value.toUpperCase() })}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 font-bold outline-hidden"
                placeholder="BV DAKHOA MINI-HIS"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Cú pháp chuyển khoản:</label>
                <input
                  type="text"
                  required
                  value={paymentConfig.transferSyntax}
                  onChange={(e) => setPaymentConfig({ ...paymentConfig, transferSyntax: e.target.value.toUpperCase() })}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 font-bold font-mono outline-hidden"
                  placeholder="KHAM"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Mẫu giao diện VietQR:</label>
                <select
                  value={paymentConfig.template}
                  onChange={(e) => setPaymentConfig({ ...paymentConfig, template: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 font-medium outline-hidden"
                >
                  <option value="compact2">Compact 2 (Gọn đẹp - Đề xuất)</option>
                  <option value="compact">Compact (Gọn)</option>
                  <option value="qr_only">QR Only (Chỉ mã QR)</option>
                  <option value="print">Print (Bản in)</option>
                </select>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={savingConfig}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {savingConfig ? 'Đang lưu cấu hình...' : 'Lưu Thay Đổi Cấu Hình'}
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Live QR Preview */}
        <div className="lg:col-span-5 bg-gray-800 p-6 rounded-xl text-white shadow-xl flex flex-col items-center justify-center space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <span className="text-xs font-bold text-blue-300 uppercase">Xem Trước Mã QR Thực Tế</span>
          </div>

          <div className="bg-white p-3 rounded-lg shadow-lg max-w-[240px]">
            <img src={previewQrUrl} alt="VietQR Preview" className="w-full h-auto rounded-lg" />
          </div>

          <div className="w-full bg-white/10 rounded-lg p-3.5 text-xs space-y-1.5 border border-white/10">
            <div className="flex justify-between">
              <span className="text-gray-300">Ngân hàng:</span>
              <span className="font-bold text-white">{paymentConfig.bankId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-300">Số tài khoản:</span>
              <span className="font-mono font-bold text-blue-300">{paymentConfig.accountNo}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-300">Chủ tài khoản:</span>
              <span className="font-bold text-white uppercase">{paymentConfig.accountName}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentConfigTab;
