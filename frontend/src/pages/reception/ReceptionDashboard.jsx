import React, { useState, useEffect, useCallback } from 'react';
import axiosClient from '../../api/axiosClient';
import {
  UserCheck, QrCode, Phone, Search, CheckCircle2, AlertCircle,
  Activity, Heart, Scale, Ruler, Thermometer, Send, FlaskConical,
  Receipt, FileDown, RefreshCw, X, ChevronRight, Clock, ClipboardCheck,
  Banknote, CreditCard, Loader2, FileText, Eye, Copy, Check, Building2,
  User, Sparkles, ExternalLink
} from 'lucide-react';

// ─────────────────────────────────────────────
// TAB 1: Check-in & Vital Signs (existing)
// ─────────────────────────────────────────────
const CheckInTab = () => {
  const [appointmentCode, setAppointmentCode] = useState('');
  const [phone, setPhone] = useState('');
  const [foundAppt, setFoundAppt] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [vitalForm, setVitalForm] = useState({
    weight: '65', height: '170', bloodPressure: '120/80', pulse: '75', temperature: '36.5'
  });
  const [vitalSaved, setVitalSaved] = useState(false);

  const handleQrCheckIn = async (e) => {
    e.preventDefault();
    if (!appointmentCode) return;
    setLoading(true); setError(''); setSuccessMsg('');
    try {
      const res = await axiosClient.post(`/reception/check-in?appointmentCode=${appointmentCode.trim()}`);
      if (res.success) {
        setFoundAppt(res.data);
        setVitalSaved(false);
        setSuccessMsg(`Check-in thành công! Số thứ tự hàng đợi: #${res.data.queueNumber}`);
      }
    } catch (err) {
      setError(err.message || 'Không tìm thấy lịch hẹn hoặc chưa đến ngày hẹn khám');
    } finally { setLoading(false); }
  };

  const handlePhoneLookup = async (e) => {
    e.preventDefault();
    if (!phone) return;
    setLoading(true); setError(''); setSuccessMsg('');
    try {
      const res = await axiosClient.get(`/reception/lookup-by-phone?phone=${phone.trim()}`);
      if (res.success && res.data) {
        setFoundAppt(res.data);
        setVitalSaved(false);
        setAppointmentCode(res.data.appointmentCode);
      }
    } catch (err) {
      setError(err.message || 'Không tìm thấy lịch hẹn trùng khớp với SĐT này hôm nay');
    } finally { setLoading(false); }
  };

  const handleSaveVitalSigns = async (e) => {
    e.preventDefault();
    if (!foundAppt) return;
    setLoading(true);
    try {
      await axiosClient.post('/reception/vital-signs', {
        appointmentId: foundAppt.id,
        weight: parseFloat(vitalForm.weight),
        height: parseFloat(vitalForm.height),
        bloodPressure: vitalForm.bloodPressure,
        pulse: parseInt(vitalForm.pulse, 10),
        temperature: parseFloat(vitalForm.temperature),
      });
      setVitalSaved(true);
    } catch (err) {
      alert(err.message || 'Lỗi lưu chỉ số sinh tồn');
    } finally { setLoading(false); }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Left */}
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-md space-y-4">
          <h2 className="text-base font-bold text-gray-800 flex items-center gap-2">
            <QrCode className="w-5 h-5 text-blue-600" /> 1. Quét Mã QR hoặc Nhập Mã Lịch Hẹn
          </h2>
          <form onSubmit={handleQrCheckIn} className="flex gap-2">
            <input type="text" value={appointmentCode}
              onChange={(e) => setAppointmentCode(e.target.value)}
              placeholder="Nhập mã lịch hẹn (ví dụ: A1B2C3D4)..."
              className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold font-mono text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase"
            />
            <button type="submit" disabled={loading}
              className="px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition disabled:opacity-50">
              <Send className="w-4 h-4" /> Check-in
            </button>
          </form>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-md space-y-4">
          <h2 className="text-base font-bold text-gray-800 flex items-center gap-2">
            <Phone className="w-5 h-5 text-blue-600" /> 2. Tra Cứu Nhanh Bằng Số Điện Thoại
          </h2>
          <form onSubmit={handlePhoneLookup} className="flex gap-2">
            <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)}
              placeholder="Nhập SĐT bệnh nhân..."
              className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button type="submit" disabled={loading}
              className="px-5 py-2.5 bg-gray-800 hover:bg-gray-900 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition disabled:opacity-50">
              <Search className="w-4 h-4" /> Tìm
            </button>
          </form>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" /> <span>{error}</span>
          </div>
        )}
        {successMsg && (
          <div className="p-4 bg-green-50 border border-green-200 text-green-800 text-xs rounded-lg flex items-center gap-2 font-bold">
            <CheckCircle2 className="w-5 h-5 shrink-0" /> <span>{successMsg}</span>
          </div>
        )}
      </div>

      {/* Right: Vital Signs */}
      <div>
        {foundAppt ? (
          <div className="bg-white p-6 rounded-xl border-2 border-blue-500 shadow-xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-400">Lịch Hẹn Chờ Khám</span>
                <h3 className="text-lg font-bold text-gray-800">{foundAppt.patientProfile?.fullName}</h3>
                <p className="text-xs text-gray-500">Mã: <span className="font-mono font-bold text-blue-700">{foundAppt.appointmentCode}</span></p>
              </div>
              {foundAppt.queueNumber > 0 && (
                <div className="bg-red-600 text-white p-3 rounded-lg text-center shadow-sm min-w-[90px]">
                  <span className="block text-[10px] uppercase font-bold text-red-100">STT</span>
                  <span className="text-2xl font-bold">#{foundAppt.queueNumber}</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div>
                <span className="text-gray-400 block">Bác sĩ:</span>
                <span className="font-bold text-gray-800">{foundAppt.slot?.doctor?.user?.fullName}</span>
              </div>
              <div>
                <span className="text-gray-400 block">Chuyên khoa:</span>
                <span className="font-bold text-blue-700">{foundAppt.slot?.doctor?.department?.name}</span>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-xs font-bold text-gray-800 uppercase flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-rose-500" /> Nhập Chỉ Số Sinh Tồn:
              </h4>
              {vitalSaved ? (
                <div className="p-3.5 bg-green-50 text-green-800 text-xs rounded-xl font-bold border border-green-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Đã lưu chỉ số sinh tồn thành công!
                </div>
              ) : (
                <form onSubmit={handleSaveVitalSigns} className="space-y-3">
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    {[
                      { key: 'height', label: 'Chiều cao (cm)', icon: Ruler, color: 'text-blue-500', type: 'number', step: '0.1' },
                      { key: 'weight', label: 'Cân nặng (kg)', icon: Scale, color: 'text-green-500', type: 'number', step: '0.1' },
                      { key: 'bloodPressure', label: 'Huyết áp (mmHg)', icon: Activity, color: 'text-purple-500', type: 'text', placeholder: '120/80' },
                      { key: 'pulse', label: 'Nhịp tim (lần/phút)', icon: Heart, color: 'text-rose-500', type: 'number' },
                      { key: 'temperature', label: 'Nhiệt độ (°C)', icon: Thermometer, color: 'text-orange-500', type: 'number', step: '0.1', colSpan: true },
                    ].map(({ key, label, icon: Icon, color, type, step, placeholder, colSpan }) => (
                      <div key={key} className={colSpan ? 'col-span-2 sm:col-span-1' : ''}>
                        <label className={`block text-gray-600 font-bold mb-1 flex items-center gap-1`}>
                          <Icon className={`w-3.5 h-3.5 ${color}`} /> {label}
                        </label>
                        <input type={type} step={step} required
                          placeholder={placeholder}
                          value={vitalForm[key]}
                          onChange={(e) => setVitalForm({ ...vitalForm, [key]: e.target.value })}
                          className="w-full p-2 bg-gray-50 border rounded-xl font-bold"
                        />
                      </div>
                    ))}
                  </div>
                  <button type="submit" disabled={loading}
                    className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-md transition disabled:opacity-50">
                    Lưu Chỉ Số & Chuyển Hàng Đợi Bác Sĩ
                  </button>
                </form>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white p-12 rounded-xl border border-gray-200 text-center space-y-3">
            <UserCheck className="w-12 h-12 text-gray-300 mx-auto" />
            <h3 className="text-gray-700 font-bold text-base">Vui lòng Check-in mã QR hoặc Tìm SĐT</h3>
            <p className="text-gray-400 text-xs max-w-xs mx-auto">
              Sau khi xác nhận check-in, thông tin bệnh nhân và biểu mẫu nhập chỉ số sinh tồn sẽ hiển thị tại đây.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// TAB 2: Cận Lâm Sàng (CLS)
// ─────────────────────────────────────────────
const LabOrdersTab = () => {
  const [pendingPayment, setPendingPayment] = useState([]);
  const [paidOrders, setPaidOrders] = useState([]);
  const [inProgressOrders, setInProgressOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState('pending');
  const [submittingId, setSubmittingId] = useState(null);
  const [resultForms, setResultForms] = useState({});   // { labOrderId: { items: [{...}] } }
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, pdRes, ipRes] = await Promise.all([
        axiosClient.get('/reception/lab-orders/pending-payment'),
        axiosClient.get('/reception/lab-orders/paid'),
        axiosClient.get('/reception/lab-orders/in-progress'),
      ]);
      if (pRes.success) setPendingPayment(pRes.data || []);
      if (pdRes.success) setPaidOrders(pdRes.data || []);
      if (ipRes.success) setInProgressOrders(ipRes.data || []);
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleConfirmPayment = async (labOrderId) => {
    setSubmittingId(labOrderId); setError(''); setSuccessMsg('');
    try {
      const res = await axiosClient.post(`/reception/lab-orders/${labOrderId}/confirm-payment`);
      if (res.success) { setSuccessMsg('Đã xác nhận thanh toán phí CLS!'); fetchAll(); }
    } catch (err) { setError(err.message || 'Lỗi xác nhận thanh toán'); }
    finally { setSubmittingId(null); }
  };

  const handleStartProcessing = async (labOrderId) => {
    setSubmittingId(labOrderId); setError(''); setSuccessMsg('');
    try {
      const res = await axiosClient.post(`/reception/lab-orders/${labOrderId}/start`);
      if (res.success) { setSuccessMsg('Bắt đầu thực hiện CLS!'); fetchAll(); }
    } catch (err) { setError(err.message || 'Lỗi'); }
    finally { setSubmittingId(null); }
  };

  const handleSubmitResults = async (labOrderId) => {
    const form = resultForms[labOrderId];
    if (!form) return;
    setSubmittingId(labOrderId); setError(''); setSuccessMsg('');
    try {
      const res = await axiosClient.post('/reception/lab-orders/submit-results', {
        labOrderId,
        results: form.items.map(item => ({
          labOrderItemId: item.id,
          resultText: item.resultText || '',
          resultValue: item.resultValue || '',
          normalRange: item.normalRange || '',
          resultNote: item.resultNote || '',
        })),
      });
      if (res.success) {
        setSuccessMsg('Đã nhập kết quả CLS thành công!');
        setResultForms(prev => { const n = { ...prev }; delete n[labOrderId]; return n; });
        fetchAll();
      }
    } catch (err) { setError(err.message || 'Lỗi nhập kết quả'); }
    finally { setSubmittingId(null); }
  };

  const initResultForm = (order) => {
    if (resultForms[order.id]) return;
    setResultForms(prev => ({
      ...prev,
      [order.id]: {
        items: (order.labOrderItems || []).map(item => ({
          id: item.id,
          serviceName: item.labService?.name || '',
          resultText: '',
          resultValue: '',
          normalRange: '',
          resultNote: '',
        })),
      },
    }));
  };

  const updateResultItem = (orderId, itemIdx, field, value) => {
    setResultForms(prev => ({
      ...prev,
      [orderId]: {
        ...prev[orderId],
        items: prev[orderId].items.map((it, i) => i === itemIdx ? { ...it, [field]: value } : it),
      },
    }));
  };

  const subTabs = [
    { key: 'pending', label: 'Chờ Thu Phí', count: pendingPayment.length, color: 'yellow' },
    { key: 'paid', label: 'Đã TT — Chờ Thực Hiện', count: paidOrders.length, color: 'blue' },
    { key: 'in-progress', label: 'Đang Thực Hiện', count: inProgressOrders.length, color: 'purple' },
  ];

  const colorMap = {
    yellow: { active: 'bg-yellow-500 text-white', badge: 'bg-yellow-100 text-yellow-700' },
    blue: { active: 'bg-blue-600 text-white', badge: 'bg-blue-100 text-blue-700' },
    purple: { active: 'bg-purple-600 text-white', badge: 'bg-purple-100 text-purple-700' },
  };

  const renderOrder = (order) => (
    <div key={order.id} className="bg-white border border-gray-200 rounded-xl p-4 space-y-3 text-xs">
      <div className="flex items-start justify-between">
        <div>
          <span className="font-bold text-gray-800 text-sm">
            {order.appointment?.patientProfile?.fullName || 'Bệnh nhân'}
          </span>
          <p className="text-gray-400">Phiếu CLS #{order.id} • {order.appointment?.appointmentCode}</p>
          {order.clinicalNote && <p className="text-gray-600 italic mt-0.5">Lý do: {order.clinicalNote}</p>}
        </div>
        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${order.status === 'PENDING_PAYMENT' ? 'bg-yellow-100 text-yellow-700' :
            order.status === 'PAID' ? 'bg-blue-100 text-blue-700' :
              order.status === 'IN_PROGRESS' ? 'bg-purple-100 text-purple-700' :
                'bg-green-100 text-green-700'
          }`}>{order.status}</span>
      </div>

      {/* Lab items */}
      {order.labOrderItems?.length > 0 && (
        <div className="space-y-1">
          {order.labOrderItems.map(item => (
            <div key={item.id} className="flex items-center justify-between px-3 py-1.5 bg-gray-50 rounded-lg border border-gray-100">
              <span className="text-gray-700 font-medium">{item.labService?.name}</span>
              <span className="font-bold text-blue-700">{Number(item.labService?.price || 0).toLocaleString('vi-VN')}đ</span>
            </div>
          ))}
          <div className="flex justify-between px-3 py-1.5 bg-teal-50 rounded-lg border border-teal-200 font-bold">
            <span className="text-teal-800">Tổng phí CLS</span>
            <span className="text-teal-800">
              {(order.labOrderItems || []).reduce((s, i) => s + Number(i.labService?.price || 0), 0).toLocaleString('vi-VN')}đ
            </span>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 pt-1">
        {order.status === 'PENDING_PAYMENT' && (
          <button
            onClick={() => handleConfirmPayment(order.id)}
            disabled={submittingId === order.id}
            className="flex-1 py-2 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 transition disabled:opacity-50"
          >
            {submittingId === order.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Banknote className="w-4 h-4" />}
            Xác Nhận Thu Phí CLS
          </button>
        )}
        {order.status === 'PAID' && (
          <button
            onClick={() => handleStartProcessing(order.id)}
            disabled={submittingId === order.id}
            className="flex-1 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 transition disabled:opacity-50"
          >
            {submittingId === order.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <ChevronRight className="w-4 h-4" />}
            Bắt Đầu Thực Hiện CLS
          </button>
        )}
        {order.status === 'IN_PROGRESS' && (
          <button
            onClick={() => initResultForm(order)}
            className="flex-1 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 transition"
          >
            <ClipboardCheck className="w-4 h-4" /> Nhập Kết Quả CLS
          </button>
        )}
      </div>

      {/* Result form */}
      {order.status === 'IN_PROGRESS' && resultForms[order.id] && (
        <div className="space-y-3 p-4 bg-teal-50 rounded-xl border border-teal-200">
          <p className="text-xs font-bold text-teal-800 uppercase">Nhập Kết Quả Từng Dịch Vụ:</p>
          {resultForms[order.id].items.map((item, idx) => (
            <div key={item.id} className="space-y-2 p-3 bg-white rounded-lg border border-teal-100">
              <p className="font-bold text-gray-800">{item.serviceName}</p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 mb-0.5">Kết quả mô tả</label>
                  <input type="text" value={item.resultText}
                    onChange={(e) => updateResultItem(order.id, idx, 'resultText', e.target.value)}
                    placeholder="Ví dụ: Bình thường"
                    className="w-full p-1.5 bg-gray-50 border rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 mb-0.5">Giá trị (kèm đơn vị)</label>
                  <input type="text" value={item.resultValue}
                    onChange={(e) => updateResultItem(order.id, idx, 'resultValue', e.target.value)}
                    placeholder="Ví dụ: 5.2 mmol/L"
                    className="w-full p-1.5 bg-gray-50 border rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 mb-0.5">Khoảng bình thường</label>
                  <input type="text" value={item.normalRange}
                    onChange={(e) => updateResultItem(order.id, idx, 'normalRange', e.target.value)}
                    placeholder="Ví dụ: 3.9–6.1 mmol/L"
                    className="w-full p-1.5 bg-gray-50 border rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 mb-0.5">Ghi chú</label>
                  <input type="text" value={item.resultNote}
                    onChange={(e) => updateResultItem(order.id, idx, 'resultNote', e.target.value)}
                    placeholder="Ghi chú thêm..."
                    className="w-full p-1.5 bg-gray-50 border rounded-lg text-xs"
                  />
                </div>
              </div>
            </div>
          ))}
          <button
            onClick={() => handleSubmitResults(order.id)}
            disabled={submittingId === order.id}
            className="w-full py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition disabled:opacity-50"
          >
            {submittingId === order.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <ClipboardCheck className="w-4 h-4" />}
            Lưu Kết Quả CLS
          </button>
        </div>
      )}
    </div>
  );

  const activeOrders = activeSubTab === 'pending' ? pendingPayment : activeSubTab === 'paid' ? paidOrders : inProgressOrders;

  return (
    <div className="space-y-4">
      {/* Sub-tab navigation */}
      <div className="flex gap-2 flex-wrap">
        {subTabs.map(tab => (
          <button key={tab.key} onClick={() => setActiveSubTab(tab.key)}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${activeSubTab === tab.key ? colorMap[tab.color].active : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}>
            {tab.label}
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${activeSubTab === tab.key ? 'bg-white/30 text-white' : colorMap[tab.color].badge
              }`}>{tab.count}</span>
          </button>
        ))}
        <button onClick={fetchAll} className="ml-auto px-3 py-2 text-xs text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 flex items-center gap-1 font-bold">
          <RefreshCw className="w-3.5 h-3.5" /> Làm mới
        </button>
      </div>

      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center gap-2"><AlertCircle className="w-4 h-4 shrink-0" />{error}</div>}
      {successMsg && <div className="p-3 bg-green-50 border border-green-200 text-green-800 text-xs rounded-lg flex items-center gap-2 font-bold"><CheckCircle2 className="w-4 h-4" />{successMsg}</div>}

      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map(i => <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />)}</div>
      ) : activeOrders.length === 0 ? (
        <div className="text-center py-16 text-gray-400 text-sm">
          <FlaskConical className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          Không có phiếu CLS nào trong mục này
        </div>
      ) : (
        <div className="space-y-4">{activeOrders.map(renderOrder)}</div>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────
// TAB 3: Hóa Đơn Tổng Hợp & Thanh Toán
// ─────────────────────────────────────────────
const InvoicesTab = () => {
  const [pendingInvoices, setPendingInvoices] = useState([]);
  const [unbilledAppointments, setUnbilledAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [appointmentId, setAppointmentId] = useState('');
  const [generatingInvoice, setGeneratingInvoice] = useState(false);
  const [payingId, setPayingId] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');

  // Bank transfer QR modal state
  const [selectedTransferInvoice, setSelectedTransferInvoice] = useState(null);
  const [copiedField, setCopiedField] = useState('');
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

  const handleCopy = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(''), 2000);
  };

  const fetchPendingInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get('/reception/invoices/pending');
      if (res.success) setPendingInvoices(res.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  const fetchUnbilledAppointments = useCallback(async () => {
    try {
      const res = await axiosClient.get('/reception/invoices/unbilled-appointments');
      if (res.success) setUnbilledAppointments(res.data || []);
    } catch (err) { console.error(err); }
  }, []);

  useEffect(() => {
    fetchPendingInvoices();
    fetchUnbilledAppointments();
    const timer = setInterval(() => {
      fetchPendingInvoices();
      fetchUnbilledAppointments();
    }, 5000);
    return () => clearInterval(timer);
  }, [fetchPendingInvoices, fetchUnbilledAppointments]);

  const handleGenerateInvoice = async (e) => {
    e.preventDefault();
    if (!appointmentId) return;
    setGeneratingInvoice(true); setError(''); setSuccessMsg('');
    try {
      const res = await axiosClient.post(`/reception/invoices/generate/${appointmentId.trim()}`);
      if (res.success) {
        setSuccessMsg(`Đã tạo hóa đơn #${res.data.id} cho lịch hẹn ${appointmentId}!`);
        setAppointmentId('');
        fetchPendingInvoices();
        fetchUnbilledAppointments();
      }
    } catch (err) { setError(err.message || 'Không thể tạo hóa đơn. Kiểm tra ID lịch hẹn.'); }
    finally { setGeneratingInvoice(false); }
  };

  const handleGenerateForAppointment = async (id) => {
    setGeneratingInvoice(true); setError(''); setSuccessMsg('');
    try {
      const res = await axiosClient.post(`/reception/invoices/generate/${id}`);
      if (res.success) {
        setSuccessMsg(`Đã tạo hóa đơn #${res.data.id} cho bệnh nhân ${res.data.patientName || ''}!`);
        fetchPendingInvoices();
        fetchUnbilledAppointments();
      }
    } catch (err) {
      setError(err.message || 'Không thể tạo hóa đơn');
    } finally {
      setGeneratingInvoice(false);
    }
  };

  const handleConfirmPayment = async (invoiceId, methodToUse = paymentMethod) => {
    setPayingId(invoiceId); setError(''); setSuccessMsg('');
    try {
      const res = await axiosClient.post(`/reception/invoices/${invoiceId}/pay?paymentMethod=${methodToUse}`);
      if (res.success) {
        setSuccessMsg(`Thanh toán hóa đơn #${invoiceId} thành công (${methodToUse})!`);
        setSelectedTransferInvoice(null);
        fetchPendingInvoices();
        fetchUnbilledAppointments();
      }
    } catch (err) { setError(err.message || 'Lỗi thanh toán'); }
    finally { setPayingId(null); }
  };

  const handleVNPayPayment = async (invoiceId) => {
    setPayingId(invoiceId); setError(''); setSuccessMsg('');
    try {
      const res = await axiosClient.post(`/reception/payment/vnpay/create-url?invoiceId=${invoiceId}`);
      if (res.success && res.data?.paymentUrl) {
        window.location.href = res.data.paymentUrl;
      } else {
        throw new Error(res.message || 'Không thể tạo liên kết thanh toán VNPAY');
      }
    } catch (err) {
      setError(err.message || 'Lỗi kết nối cổng thanh toán VNPAY');
    } finally {
      setPayingId(null);
    }
  };

  const handlePayInvoice = (inv) => {
    if (paymentMethod === 'TRANSFER') {
      setSelectedTransferInvoice(inv);
    } else if (paymentMethod === 'VNPAY') {
      handleVNPayPayment(inv.id);
    } else {
      handleConfirmPayment(inv.id, 'CASH');
    }
  };

  const handleExportInvoicePdf = (invoiceId) => {
    window.open(`/api/v1/export/invoice/${invoiceId}`, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Generate invoice form */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-md space-y-4">
        <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
          <Receipt className="w-5 h-5 text-indigo-600" /> Tạo Hóa Đơn Tổng Hợp
        </h3>
        <form onSubmit={handleGenerateInvoice} className="flex gap-2">
          <input type="text" value={appointmentId} onChange={(e) => setAppointmentId(e.target.value)}
            placeholder="Nhập ID lịch hẹn (số nguyên)..."
            className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button type="submit" disabled={generatingInvoice}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition disabled:opacity-50">
            {generatingInvoice ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
            Tạo HĐ
          </button>
        </form>
        <p className="text-[11px] text-gray-400">Hệ thống sẽ tự động tổng hợp: phí khám bệnh + phí CLS + tiền thuốc thành hóa đơn duy nhất.</p>
      </div>

      {/* Payment method selector */}
      <div className="flex items-center justify-between flex-wrap gap-3 bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-gray-700">Phương thức thanh toán nhanh:</span>
          <div className="flex gap-2">
            {[
              { id: 'CASH', label: '💵 Tiền mặt' },
              { id: 'TRANSFER', label: '🏦 Chuyển khoản QR' },
              { id: 'VNPAY', label: '📱 VNPay' }
            ].map(m => (
              <button key={m.id} onClick={() => setPaymentMethod(m.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${paymentMethod === m.id ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                  }`}>
                {m.label}
              </button>
            ))}
          </div>
        </div>
        <span className="text-[11px] text-gray-400">
          {paymentMethod === 'TRANSFER' && 'Bấm thanh toán sẽ hiển thị mã QR VietQR cho bệnh nhân quét'}
          {paymentMethod === 'VNPAY' && 'Bấm thanh toán sẽ kết nối cổng VNPay Sandbox'}
          {paymentMethod === 'CASH' && 'Xác nhận thu tiền mặt trực tiếp'}
        </span>
      </div>

      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center gap-2"><AlertCircle className="w-4 h-4 shrink-0" />{error}</div>}
      {successMsg && <div className="p-3 bg-green-50 border border-green-200 text-green-800 text-xs rounded-lg flex items-center gap-2 font-bold"><CheckCircle2 className="w-4 h-4" />{successMsg}</div>}

      {/* Unbilled completed appointments alert & 1-click generate */}
      {unbilledAppointments.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              Ca khám đã hoàn tất chờ xuất hóa đơn ({unbilledAppointments.length})
            </h4>
            <span className="text-[11px] text-amber-700">Bác sĩ vừa hoàn tất ca khám, bấm để xuất hóa đơn ngay</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {unbilledAppointments.map(appt => (
              <div key={appt.id} className="bg-white border border-amber-200 rounded-lg p-3 flex items-center justify-between gap-2 shadow-xs">
                <div>
                  <span className="font-bold text-gray-800 text-xs block">{appt.patientProfile?.fullName}</span>
                  <span className="text-[10px] text-gray-400">LH: #{appt.id} ({appt.appointmentCode})</span>
                </div>
                <button
                  onClick={() => handleGenerateForAppointment(appt.id)}
                  disabled={generatingInvoice}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] rounded-lg transition disabled:opacity-50 shrink-0"
                >
                  Tạo HĐ
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pending invoices list */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500" /> Hóa Đơn Chờ Thanh Toán ({pendingInvoices.length})
          </h3>
          <button onClick={() => { fetchPendingInvoices(); fetchUnbilledAppointments(); }} className="text-xs text-indigo-600 hover:underline flex items-center gap-1 font-bold">
            <RefreshCw className="w-3.5 h-3.5" /> Làm mới
          </button>
        </div>

        {loading ? (
          <div className="space-y-3">{[1, 2, 3].map(i => <div key={i} className="h-28 bg-gray-100 rounded-xl animate-pulse" />)}</div>
        ) : pendingInvoices.length === 0 ? (
          <div className="text-center py-12 text-gray-400 text-sm bg-white rounded-xl border border-gray-200">
            <Receipt className="w-10 h-10 mx-auto mb-2 text-gray-300" />
            Không có hóa đơn nào đang chờ thanh toán
          </div>
        ) : (
          <div className="space-y-4">
            {pendingInvoices.map(inv => (
              <div key={inv.id} className="bg-white border border-gray-200 rounded-xl p-5 space-y-4 text-xs shadow-xs hover:shadow-sm transition">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-bold text-gray-800 text-sm">
                      {inv.appointment?.patientProfile?.fullName}
                    </span>
                    <p className="text-gray-400 mt-0.5">
                      Hóa đơn #{inv.id} {inv.invoiceCode ? `(${inv.invoiceCode})` : ''} • Lịch hẹn: {inv.appointment?.appointmentCode}
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 bg-amber-100 text-amber-800 rounded-full text-[10px] font-bold border border-amber-200">
                    CHỜ THANH TOÁN
                  </span>
                </div>

                {/* Invoice items breakdown */}
                {((inv.items && inv.items.length > 0) || (inv.invoiceItems && inv.invoiceItems.length > 0)) && (
                  <div className="border border-gray-100 rounded-lg overflow-hidden">
                    <table className="w-full text-left text-[11px]">
                      <thead className="bg-gray-50 text-gray-500 uppercase font-bold">
                        <tr>
                          <th className="px-3 py-2">Khoản mục</th>
                          <th className="px-3 py-2 text-center">SL</th>
                          <th className="px-3 py-2 text-right">Đơn giá</th>
                          <th className="px-3 py-2 text-right">Thành tiền</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {(inv.items || inv.invoiceItems).map(item => (
                          <tr key={item.id}>
                            <td className="px-3 py-2 text-gray-700 font-medium">{item.description}</td>
                            <td className="px-3 py-2 text-center text-gray-500">{item.quantity || 1}</td>
                            <td className="px-3 py-2 text-right text-gray-500">
                              {Number(item.unitPrice || 0).toLocaleString('vi-VN')}đ
                            </td>
                            <td className="px-3 py-2 text-right font-bold text-gray-800">
                              {Number(item.subtotal || item.amount || 0).toLocaleString('vi-VN')}đ
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="flex items-center justify-between bg-indigo-50 px-4 py-3 rounded-lg border border-indigo-200">
                  <span className="font-bold text-indigo-900">Tổng cộng viện phí:</span>
                  <span className="text-xl font-black text-indigo-700">{Number(inv.totalAmount || 0).toLocaleString('vi-VN')} VNĐ</span>
                </div>

                {/* Payment Action Row */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                  {/* Default Action Button */}
                  <button
                    onClick={() => handlePayInvoice(inv)}
                    disabled={payingId === inv.id}
                    className={`flex-1 py-2.5 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 transition disabled:opacity-50 ${
                      paymentMethod === 'TRANSFER'
                        ? 'bg-teal-600 hover:bg-teal-700 shadow-md shadow-teal-600/20'
                        : paymentMethod === 'VNPAY'
                          ? 'bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-600/20'
                          : 'bg-green-600 hover:bg-green-700 shadow-md shadow-green-600/20'
                    }`}
                  >
                    {payingId === inv.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : paymentMethod === 'TRANSFER' ? (
                      <QrCode className="w-4 h-4" />
                    ) : paymentMethod === 'VNPAY' ? (
                      <CreditCard className="w-4 h-4" />
                    ) : (
                      <Banknote className="w-4 h-4" />
                    )}
                    <span>
                      {paymentMethod === 'TRANSFER' && 'Hiện Mã QR Chuyển Khoản'}
                      {paymentMethod === 'VNPAY' && 'Thanh Toán Cổng VNPay'}
                      {paymentMethod === 'CASH' && 'Xác Nhận Tiền Mặt'}
                    </span>
                  </button>

                  {/* Quick Alternate Options */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {paymentMethod !== 'TRANSFER' && (
                      <button
                        onClick={() => setSelectedTransferInvoice(inv)}
                        className="px-3 py-2.5 bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 rounded-xl font-bold flex items-center gap-1 transition"
                        title="Hiện mã QR chuyển khoản"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        <span>Mã QR</span>
                      </button>
                    )}

                    {paymentMethod !== 'VNPAY' && (
                      <button
                        onClick={() => handleVNPayPayment(inv.id)}
                        disabled={payingId === inv.id}
                        className="px-3 py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-xl font-bold flex items-center gap-1 transition"
                        title="Thanh toán VNPay"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>VNPay</span>
                      </button>
                    )}

                    {paymentMethod !== 'CASH' && (
                      <button
                        onClick={() => handleConfirmPayment(inv.id, 'CASH')}
                        disabled={payingId === inv.id}
                        className="px-3 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl font-bold flex items-center gap-1 transition"
                        title="Xác nhận tiền mặt"
                      >
                        <Banknote className="w-3.5 h-3.5" />
                        <span>Tiền mặt</span>
                      </button>
                    )}

                    <button
                      onClick={() => handleExportInvoicePdf(inv.id)}
                      className="px-3 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl flex items-center gap-1 transition"
                      title="In hóa đơn PDF"
                    >
                      <FileDown className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── TRANSFER QR MODAL (Mã QR chuyển khoản ngân hàng) ── */}
      {selectedTransferInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200 overflow-y-auto">
          <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden border border-slate-100 my-6 relative animate-in zoom-in-95 duration-150">
            
            {/* Header */}
            <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 text-white relative">
              <button
                onClick={() => setSelectedTransferInvoice(null)}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300 backdrop-blur-md">
                  <QrCode className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                      Thanh Toán Chuyển Khoản
                    </span>
                    <span className="text-[10px] text-slate-300">VietQR Napas 247</span>
                  </div>
                  <h3 className="text-lg font-black text-white mt-0.5">Mã QR Thanh Toán Viện Phí</h3>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                {/* QR Image */}
                <div className="sm:col-span-5 flex flex-col items-center justify-center text-center">
                  <div className="p-2.5 bg-white border-2 border-indigo-500/30 rounded-2xl shadow-lg hover:shadow-indigo-500/10 transition">
                    <img
                      src={`https://img.vietqr.io/image/${paymentConfig.bankId}-${paymentConfig.accountNo}-${paymentConfig.template || 'compact2'}.png?amount=${selectedTransferInvoice.totalAmount}&addInfo=${encodeURIComponent('HD ' + (selectedTransferInvoice.invoiceCode || selectedTransferInvoice.id))}&accountName=${encodeURIComponent(paymentConfig.accountName)}`}
                      alt="Mã QR Chuyển Khoản"
                      className="w-48 h-auto rounded-xl object-contain mx-auto"
                      loading="eager"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-2 font-medium flex items-center justify-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                    Quét bằng App Ngân Hàng hoặc MoMo
                  </p>
                </div>

                {/* Details */}
                <div className="sm:col-span-7 space-y-2 text-xs">
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2">
                    <div className="flex justify-between items-center pb-1.5 border-b border-slate-200">
                      <span className="text-slate-500 font-medium flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-slate-400" /> Bệnh nhân:
                      </span>
                      <span className="font-bold text-slate-800">
                        {selectedTransferInvoice.appointment?.patientProfile?.fullName || '---'}
                      </span>
                    </div>

                    <div className="flex justify-between items-center pb-1.5 border-b border-slate-200">
                      <span className="text-slate-500 font-medium flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" /> Ngân hàng:
                      </span>
                      <span className="font-bold text-slate-800 text-right">
                        {paymentConfig.bankName} ({paymentConfig.bankId})
                      </span>
                    </div>

                    <div className="flex justify-between items-center pb-1.5 border-b border-slate-200">
                      <span className="text-slate-500 font-medium flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5 text-slate-400" /> Số tài khoản:
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-black text-slate-900 text-sm">
                          {paymentConfig.accountNo}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(paymentConfig.accountNo, 'acc')}
                          className="p-1 hover:bg-slate-200 rounded text-slate-600 transition"
                          title="Sao chép STK"
                        >
                          {copiedField === 'acc' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-between items-center pb-1.5 border-b border-slate-200">
                      <span className="text-slate-500 font-medium">Chủ tài khoản:</span>
                      <span className="font-bold text-slate-800 uppercase">
                        {paymentConfig.accountName}
                      </span>
                    </div>

                    <div className="flex justify-between items-center pb-1.5 border-b border-slate-200">
                      <span className="text-slate-500 font-medium">Số tiền cần chuyển:</span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-black text-indigo-700 text-sm">
                          {Number(selectedTransferInvoice.totalAmount || 0).toLocaleString('vi-VN')} VNĐ
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(String(selectedTransferInvoice.totalAmount), 'amount')}
                          className="p-1 hover:bg-slate-200 rounded text-slate-600 transition"
                          title="Sao chép số tiền"
                        >
                          {copiedField === 'amount' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-0.5">
                      <span className="text-slate-500 font-medium">Nội dung CK:</span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                          {`HD ${selectedTransferInvoice.invoiceCode || selectedTransferInvoice.id}`}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(`HD ${selectedTransferInvoice.invoiceCode || selectedTransferInvoice.id}`, 'desc')}
                          className="p-1 hover:bg-slate-200 rounded text-slate-600 transition"
                          title="Sao chép nội dung"
                        >
                          {copiedField === 'desc' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {copiedField && (
                <div className="p-2 bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold rounded-xl text-center flex items-center justify-center gap-1.5 animate-in fade-in">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Đã sao chép vào bộ nhớ tạm!</span>
                </div>
              )}

              {/* Modal Buttons */}
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => handleConfirmPayment(selectedTransferInvoice.id, 'TRANSFER')}
                  disabled={payingId === selectedTransferInvoice.id}
                  className="flex-1 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition disabled:opacity-50"
                >
                  {payingId === selectedTransferInvoice.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  <span>Đã Nhận Tiền - Xác Nhận Hoàn Tất</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedTransferInvoice(null)}
                  className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition"
                >
                  Đóng
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────
// MAIN ReceptionDashboard
// ─────────────────────────────────────────────
const ReceptionDashboard = () => {
  const [activeTab, setActiveTab] = useState('checkin');

  const tabs = [
    { key: 'checkin', label: 'Check-in & Sinh Tồn', icon: UserCheck, color: 'green' },
    { key: 'lab', label: 'Cận Lâm Sàng (CLS)', icon: FlaskConical, color: 'teal' },
    { key: 'invoice', label: 'Hóa Đơn & Thanh Toán', icon: Receipt, color: 'indigo' },
  ];

  const activeColor = {
    green: 'bg-green-600 text-white',
    teal: 'bg-teal-600 text-white',
    indigo: 'bg-indigo-600 text-white',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between bg-blue-700 p-8 rounded-xl text-white shadow-xl">
        <div>
          <span className="text-xs uppercase font-bold tracking-wider text-green-200">Phân Hệ Điều Dưỡng & Quầy Tiếp Đón</span>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1 flex items-center gap-2">
            <UserCheck className="w-8 h-8 text-green-300" />
            Tiếp Đón · Cận Lâm Sàng · Hóa Đơn
          </h1>
          <p className="text-xs text-green-100 mt-1">
            Quản lý check-in · Nhập sinh tồn · Thu phí CLS · Nhập kết quả · Thanh toán hóa đơn
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 flex-wrap">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className={`px-5 py-3 rounded-xl text-xs font-bold flex items-center gap-2 transition ${activeTab === tab.key ? activeColor[tab.color] : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                }`}>
              <Icon className="w-4 h-4" /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'checkin' && <CheckInTab />}
      {activeTab === 'lab' && <LabOrdersTab />}
      {activeTab === 'invoice' && <InvoicesTab />}
    </div>
  );
};

export default ReceptionDashboard;
