import React, { useState, useEffect, useCallback } from 'react';
import axiosClient from '../../api/axiosClient';
import {
  FlaskConical, CheckCircle2, AlertCircle, RefreshCw, ChevronRight,
  ClipboardCheck, Search, Clock, FileText, User, Sparkles, Loader2,
  Activity, CheckCircle, Eye, Stethoscope, Beaker
} from 'lucide-react';

const LabDashboard = () => {
  const [activeTab, setActiveTab] = useState('pending'); // 'pending' | 'in-progress' | 'completed'
  const [pendingOrders, setPendingOrders] = useState([]);
  const [inProgressOrders, setInProgressOrders] = useState([]);
  const [completedOrders, setCompletedOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Result form for the currently selected order: { [itemId]: { resultText, resultValue, normalRange, resultNote } }
  const [resultForm, setResultForm] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [pendingRes, inProgRes, compRes] = await Promise.all([
        axiosClient.get('/lab/orders/pending'),
        axiosClient.get('/lab/orders/in-progress'),
        axiosClient.get('/lab/orders/completed'),
      ]);

      if (pendingRes.success) setPendingOrders(pendingRes.data || []);
      if (inProgRes.success) setInProgressOrders(inProgRes.data || []);
      if (compRes.success) setCompletedOrders(compRes.data || []);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Lỗi tải danh sách phiếu cận lâm sàng');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // When selected order changes, initialize the form if it's in-progress
  useEffect(() => {
    if (selectedOrder) {
      const items = selectedOrder.items || selectedOrder.labOrderItems || [];
      const formMap = {};
      items.forEach(it => {
        formMap[it.id] = {
          resultText: it.resultText || '',
          resultValue: it.resultValue || '',
          normalRange: it.normalRange || '',
          resultNote: it.resultNote || '',
        };
      });
      setResultForm(formMap);
    } else {
      setResultForm({});
    }
  }, [selectedOrder]);

  // Action: Tiếp nhận mẫu & Bắt đầu phân tích
  const handleStartProcessing = async (orderId) => {
    setSubmitting(true);
    setError('');
    setSuccessMsg('');
    try {
      const res = await axiosClient.post(`/lab/orders/${orderId}/start`);
      if (res.success) {
        setSuccessMsg(`Đã tiếp nhận mẫu phiếu CLS #${orderId}. Đang tiến hành phân tích!`);
        await fetchOrders();
        // Automatically switch to in-progress tab and select this order
        setActiveTab('in-progress');
        if (res.data) setSelectedOrder(res.data);
      }
    } catch (err) {
      setError(err.message || 'Không thể tiếp nhận mẫu xét nghiệm');
    } finally {
      setSubmitting(false);
    }
  };

  // Action: Lưu & hoàn tất kết quả xét nghiệm
  const handleSubmitResults = async (orderId) => {
    if (!selectedOrder) return;
    const items = selectedOrder.items || selectedOrder.labOrderItems || [];
    
    // Validate that at least one item has some result filled
    const hasAnyResult = items.some(it => {
      const form = resultForm[it.id] || {};
      return form.resultText?.trim() || form.resultValue?.trim();
    });

    if (!hasAnyResult) {
      setError('Vui lòng nhập ít nhất kết quả mô tả hoặc chỉ số định lượng cho các xét nghiệm!');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccessMsg('');
    try {
      const payload = {
        labOrderId: orderId,
        results: items.map(it => {
          const form = resultForm[it.id] || {};
          return {
            labOrderItemId: it.id,
            resultText: form.resultText || '',
            resultValue: form.resultValue || '',
            normalRange: form.normalRange || '',
            resultNote: form.resultNote || '',
          };
        }),
      };

      const res = await axiosClient.post('/lab/orders/submit-results', payload);
      if (res.success) {
        setSuccessMsg(`Đã lưu kết quả phiếu CLS #${orderId} và tự động gửi thông báo đến Bác sĩ phụ trách!`);
        await fetchOrders();
        setActiveTab('completed');
        if (res.data) setSelectedOrder(res.data);
      }
    } catch (err) {
      setError(err.message || 'Lỗi lưu kết quả xét nghiệm');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateItemForm = (itemId, field, value) => {
    setResultForm(prev => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        [field]: value,
      }
    }));
  };

  // Select orders based on active tab and query
  const currentOrders = activeTab === 'pending'
    ? pendingOrders
    : activeTab === 'in-progress'
      ? inProgressOrders
      : completedOrders;

  const filteredOrders = currentOrders.filter(o => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const patientName = o.appointment?.patientProfile?.fullName?.toLowerCase() || '';
    const code = o.appointment?.appointmentCode?.toLowerCase() || '';
    const id = String(o.id);
    return patientName.includes(q) || code.includes(q) || id.includes(q);
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-gradient-to-r from-teal-800 to-emerald-900 p-8 rounded-2xl text-white shadow-xl">
        <div>
          <span className="text-xs uppercase font-bold tracking-wider text-teal-200 flex items-center gap-1.5">
            <Beaker className="w-4 h-4 text-teal-300" />
            Phân Hệ Kỹ Thuật Viên Xét Nghiệm & Chẩn Đoán Hình Ảnh (LIS/RIS)
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1 flex items-center gap-3">
            <FlaskConical className="w-8 h-8 text-teal-300" />
            Phòng Xét Nghiệm & Cận Lâm Sàng
          </h1>
          <p className="text-xs text-teal-100 mt-1 max-w-2xl">
            Tiếp nhận mẫu bệnh phẩm, thực hiện các kỹ thuật phân tích xét nghiệm máu/nước tiểu/X-quang, và nhập kết quả chuyên môn trả về phòng khám cho Bác sĩ.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          disabled={loading}
          className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl flex items-center gap-2 transition disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Làm Mới Dữ Liệu
        </button>
      </div>

      {/* Messages */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-800 text-xs rounded-xl flex items-center gap-2 font-bold">
          <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Main Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Orders List (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Tabs */}
          <div className="grid grid-cols-3 gap-2 bg-slate-100 p-1.5 rounded-xl">
            <button
              onClick={() => { setActiveTab('pending'); setSelectedOrder(null); }}
              className={`py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                activeTab === 'pending'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>Chờ Tiếp Nhận</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                activeTab === 'pending' ? 'bg-blue-700 text-white' : 'bg-slate-200 text-slate-700'
              }`}>
                {pendingOrders.length}
              </span>
            </button>

            <button
              onClick={() => { setActiveTab('in-progress'); setSelectedOrder(null); }}
              className={`py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                activeTab === 'in-progress'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>Đang Phân Tích</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                activeTab === 'in-progress' ? 'bg-purple-700 text-white' : 'bg-slate-200 text-slate-700'
              }`}>
                {inProgressOrders.length}
              </span>
            </button>

            <button
              onClick={() => { setActiveTab('completed'); setSelectedOrder(null); }}
              className={`py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                activeTab === 'completed'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>Đã Có KQ</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                activeTab === 'completed' ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-700'
              }`}>
                {completedOrders.length}
              </span>
            </button>
          </div>

          {/* Search box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Tìm theo tên bệnh nhân, mã lịch hẹn..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
          </div>

          {/* List content */}
          <div className="space-y-3 max-h-[640px] overflow-y-auto pr-1">
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-24 bg-white border border-slate-200 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="text-center py-16 bg-white border border-dashed border-slate-200 rounded-2xl p-6 text-slate-400">
                <FlaskConical className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                <p className="text-xs font-semibold">Không có phiếu xét nghiệm nào</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {activeTab === 'pending' && 'Chưa có phiếu cận lâm sàng nào chờ tiếp nhận.'}
                  {activeTab === 'in-progress' && 'Hiện không có mẫu bệnh phẩm nào đang phân tích.'}
                  {activeTab === 'completed' && 'Chưa có phiếu xét nghiệm nào đã hoàn tất.'}
                </p>
              </div>
            ) : (
              filteredOrders.map(order => {
                const isSelected = selectedOrder?.id === order.id;
                const items = order.items || order.labOrderItems || [];
                const patient = order.appointment?.patientProfile;

                return (
                  <div
                    key={order.id}
                    onClick={() => setSelectedOrder(order)}
                    className={`p-4 rounded-xl border cursor-pointer transition text-xs space-y-2.5 ${
                      isSelected
                        ? 'bg-teal-50/70 border-teal-500 ring-2 ring-teal-500/20 shadow-md'
                        : 'bg-white border-slate-200 hover:border-teal-300 shadow-xs'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="font-bold text-slate-800 text-sm block">
                          {patient?.fullName || 'Bệnh nhân'}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          Phiếu #{order.id} • Mã LH: <span className="font-mono font-bold text-teal-700">{order.appointment?.appointmentCode}</span>
                        </span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        (order.status === 'PENDING_LAB' || order.status === 'PAID') ? 'bg-blue-100 text-blue-700 border border-blue-200' :
                        order.status === 'IN_PROGRESS' ? 'bg-purple-100 text-purple-700 border border-purple-200' :
                        order.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' :
                        'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}>
                        {(order.status === 'PENDING_LAB' || order.status === 'PAID') ? 'Chờ Tiếp Nhận' :
                         order.status === 'IN_PROGRESS' ? 'Đang Phân Tích' :
                         order.status === 'COMPLETED' ? 'Đã Có KQ' : order.status}
                      </span>
                    </div>

                    {order.clinicalNote && (
                      <p className="text-slate-600 bg-slate-50 p-2 rounded-lg text-[11px] italic">
                        Chỉ định: {order.clinicalNote}
                      </p>
                    )}

                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                      <span>{items.length} dịch vụ cận lâm sàng</span>
                      <span className="text-teal-600 font-bold flex items-center gap-1">
                        Chi tiết <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Order Detail & Action / Result Entry Form (7 cols) */}
        <div className="lg:col-span-7">
          {selectedOrder ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
              {/* Order summary header */}
              <div className="flex items-start justify-between pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs uppercase font-bold tracking-wider text-teal-600">
                      Phiếu Y Lệnh Xét Nghiệm #{selectedOrder.id}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      (selectedOrder.status === 'PENDING_LAB' || selectedOrder.status === 'PAID') ? 'bg-blue-100 text-blue-700' :
                      selectedOrder.status === 'IN_PROGRESS' ? 'bg-purple-100 text-purple-700' :
                      selectedOrder.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {(selectedOrder.status === 'PENDING_LAB' || selectedOrder.status === 'PAID') ? 'CHỜ TIẾP NHẬN MẪU' :
                       selectedOrder.status === 'IN_PROGRESS' ? 'ĐANG TIẾN HÀNH PHÂN TÍCH' :
                       selectedOrder.status === 'COMPLETED' ? 'ĐÃ HOÀN TẤT KẾT QUẢ' : selectedOrder.status}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-slate-800 mt-1">
                    {selectedOrder.appointment?.patientProfile?.fullName}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Mã Lịch Hẹn: <span className="font-mono font-bold text-teal-700">{selectedOrder.appointment?.appointmentCode}</span>
                    {selectedOrder.appointment?.patientProfile?.phone && (
                      <span className="ml-3">SĐT: {selectedOrder.appointment?.patientProfile?.phone}</span>
                    )}
                  </p>
                </div>

                {/* Status-specific top action button */}
                {(selectedOrder.status === 'PENDING_LAB' || selectedOrder.status === 'PAID') && (
                  <button
                    onClick={() => handleStartProcessing(selectedOrder.id)}
                    disabled={submitting}
                    className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2 transition disabled:opacity-50"
                  >
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <FlaskConical className="w-4 h-4" />}
                    Tiếp Nhận Mẫu & Bắt Đầu Phân Tích
                  </button>
                )}
              </div>

              {/* Patient & Doctor metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs">
                <div>
                  <span className="text-slate-400 block text-[11px]">Bác sĩ chỉ định:</span>
                  <span className="font-bold text-slate-800 flex items-center gap-1.5 mt-0.5">
                    <Stethoscope className="w-4 h-4 text-blue-600" />
                    {selectedOrder.appointment?.slot?.doctor?.user?.fullName || 'BS Phụ trách'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Chẩn đoán sơ bộ / Ghi chú lâm sàng:</span>
                  <span className="font-bold text-slate-800 mt-0.5 block">
                    {selectedOrder.clinicalNote || 'Theo chỉ định khám'}
                  </span>
                </div>
              </div>

              {/* Items List / Result Form */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <ClipboardCheck className="w-4 h-4 text-teal-600" />
                    Danh Sách Chỉ Định & Kết Quả Chuyên Môn
                  </h3>
                  <span className="text-xs text-slate-500 font-medium">
                    {(selectedOrder.items || selectedOrder.labOrderItems || []).length} dịch vụ
                  </span>
                </div>

                <div className="space-y-3">
                  {(selectedOrder.items || selectedOrder.labOrderItems || []).map((item, idx) => {
                    const formItem = resultForm[item.id] || {};
                    const isReadOnly = selectedOrder.status === 'COMPLETED' || selectedOrder.status === 'PAID';

                    return (
                      <div key={item.id} className="p-4 bg-white border border-slate-200 rounded-xl space-y-3 shadow-2xs">
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="font-bold text-slate-900 text-xs sm:text-sm">
                              {idx + 1}. {item.labService?.name}
                            </span>
                            <span className="block text-[11px] text-slate-400">
                              Mã DV: {item.labService?.serviceCode || item.labService?.id} • Giá: {Number(item.price || item.labService?.price || 0).toLocaleString('vi-VN')}đ
                            </span>
                          </div>

                          {selectedOrder.status === 'COMPLETED' && (
                            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 font-bold text-[10px] rounded-md border border-emerald-200 flex items-center gap-1">
                              <CheckCircle className="w-3 h-3 text-emerald-600" /> Đã trả kết quả
                            </span>
                          )}
                        </div>

                        {/* If in-progress -> Editable Form Fields */}
                        {selectedOrder.status === 'IN_PROGRESS' ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 mb-1">
                                Kết Quả Mô Tả / Kết Luận
                              </label>
                              <input
                                type="text"
                                value={formItem.resultText || ''}
                                onChange={(e) => handleUpdateItemForm(item.id, 'resultText', e.target.value)}
                                placeholder="Ví dụ: Bình thường, Âm tính, Dương tính..."
                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 mb-1">
                                Chỉ Số Định Lượng (kèm đơn vị)
                              </label>
                              <input
                                type="text"
                                value={formItem.resultValue || ''}
                                onChange={(e) => handleUpdateItemForm(item.id, 'resultValue', e.target.value)}
                                placeholder="Ví dụ: 5.2 mmol/L, 128 g/L..."
                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-bold text-teal-800 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 mb-1">
                                Khoảng Tham Chiếu Bình Thường
                              </label>
                              <input
                                type="text"
                                value={formItem.normalRange || ''}
                                onChange={(e) => handleUpdateItemForm(item.id, 'normalRange', e.target.value)}
                                placeholder="Ví dụ: 3.9 - 6.1 mmol/L"
                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 mb-1">
                                Ghi Chú Kỹ Thuật Viên
                              </label>
                              <input
                                type="text"
                                value={formItem.resultNote || ''}
                                onChange={(e) => handleUpdateItemForm(item.id, 'resultNote', e.target.value)}
                                placeholder="Ghi chú thêm về chất lượng mẫu..."
                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
                              />
                            </div>
                          </div>
                        ) : selectedOrder.status === 'COMPLETED' ? (
                          /* If COMPLETED -> Professional Readonly Display */
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-emerald-50/50 p-3 rounded-lg border border-emerald-100 text-xs">
                            <div>
                              <span className="text-[10px] text-slate-400 block">Kết luận mô tả:</span>
                              <span className="font-bold text-slate-800">{item.resultText || '—'}</span>
                            </div>
                            <div>
                              <span className="text-[10px] text-slate-400 block">Chỉ số định lượng:</span>
                              <span className="font-bold font-mono text-teal-700">{item.resultValue || '—'}</span>
                            </div>
                            <div>
                              <span className="text-[10px] text-slate-400 block">Khoảng tham chiếu:</span>
                              <span className="text-slate-600">{item.normalRange || '—'}</span>
                            </div>
                            <div>
                              <span className="text-[10px] text-slate-400 block">Ghi chú:</span>
                              <span className="text-slate-600">{item.resultNote || '—'}</span>
                            </div>
                          </div>
                        ) : (
                          /* If PENDING_LAB or PAID -> Notice to start */
                          <div className="text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-lg flex items-center gap-2">
                            <Clock className="w-4 h-4 text-blue-500 shrink-0" />
                            <span>Phiếu chỉ định đã được Bác sĩ gửi sang phòng xét nghiệm. Vui lòng bấm <b>"Tiếp Nhận Mẫu & Bắt Đầu Phân Tích"</b> để bắt đầu quy trình xét nghiệm.</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Submit button for IN_PROGRESS */}
                {selectedOrder.status === 'IN_PROGRESS' && (
                  <div className="pt-4 border-t border-slate-200 space-y-2">
                    <button
                      onClick={() => handleSubmitResults(selectedOrder.id)}
                      disabled={submitting}
                      className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition disabled:opacity-50"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Đang lưu và đẩy kết quả sang phòng Bác sĩ...
                        </>
                      ) : (
                        <>
                          <ClipboardCheck className="w-4 h-4" />
                          Hoàn Tất Nhập Kết Quả & Gửi Sang Bác Sĩ Khám
                        </>
                      )}
                    </button>
                    <p className="text-[11px] text-slate-400 text-center italic">
                      Hệ thống sẽ ngay lập tức gửi tín hiệu WebSocket đến màn hình Bác sĩ chỉ định để tiếp tục ca khám.
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white border border-dashed border-slate-200 rounded-2xl p-12 text-center text-slate-400 min-h-[400px] flex flex-col items-center justify-center">
              <FlaskConical className="w-12 h-12 text-slate-300 mb-3" />
              <h3 className="text-sm font-bold text-slate-600">Chưa Chọn Phiếu Xét Nghiệm</h3>
              <p className="text-xs text-slate-400 max-w-sm mt-1">
                Chọn một phiếu xét nghiệm từ danh sách bên trái để xem chỉ định, tiếp nhận mẫu bệnh phẩm hoặc nhập kết quả chuyên môn.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LabDashboard;
