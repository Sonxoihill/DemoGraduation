import React, { useState, useEffect, useCallback } from 'react';
import axiosClient from '../../../api/axiosClient';
import {
  Package, PlusCircle, Save, X, CheckCircle2, AlertCircle,
  AlertTriangle, Clock, FileDown, ChevronDown, ChevronUp, Loader2
} from 'lucide-react';

const StockImportTab = () => {
  const [medications, setMedications] = useState([]);
  const [lowStockMeds, setLowStockMeds] = useState([]);
  const [expiringMeds, setExpiringMeds] = useState([]);
  const [importHistory, setImportHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');
  const [activeAlert, setActiveAlert] = useState('low');

  const [form, setForm] = useState({
    note: '',
    items: [{ medicationId: '', quantity: 1, unitPrice: '', expirationDate: '', lotNumber: '' }],
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [medRes, lowRes, expRes, histRes] = await Promise.all([
        axiosClient.get('/admin/medications'),
        axiosClient.get('/admin/medications/low-stock'),
        axiosClient.get('/admin/medications/expiring-soon'),
        axiosClient.get('/admin/stock-imports'),
      ]);
      if (medRes.success) setMedications(medRes.data || []);
      if (lowRes.success) setLowStockMeds(lowRes.data || []);
      if (expRes.success) setExpiringMeds(expRes.data || []);
      if (histRes.success) setImportHistory(histRes.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const addItem = () => setForm(f => ({
    ...f, items: [...f.items, { medicationId: '', quantity: 1, unitPrice: '', expirationDate: '', lotNumber: '' }]
  }));

  const removeItem = (idx) => setForm(f => ({ ...f, items: f.items.filter((_, i) => i !== idx) }));

  const updateItem = (idx, field, value) => setForm(f => ({
    ...f,
    items: f.items.map((it, i) => i === idx ? { ...it, [field]: value } : it),
  }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccessMsg('');
    try {
      const payload = {
        note: form.note,
        items: form.items.map(it => ({
          medicationId: Number(it.medicationId),
          quantity: Number(it.quantity),
          unitPrice: Number(it.unitPrice),
          expirationDate: it.expirationDate || null,
          lotNumber: it.lotNumber || null,
        })),
      };
      const res = await axiosClient.post('/admin/stock-imports', payload);
      if (res.success) {
        setSuccessMsg(`Nhập kho thành công! Phiếu #${res.data.id}`);
        setForm({ note: '', items: [{ medicationId: '', quantity: 1, unitPrice: '', expirationDate: '', lotNumber: '' }] });
        setShowForm(false);
        fetchData();
      }
    } catch (err) { setError(err.message || 'Lỗi nhập kho'); }
  };

  return (
    <div className="space-y-6">
      {/* Alert cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          onClick={() => setActiveAlert('low')}
          className={`p-5 rounded-xl border-2 text-left transition ${activeAlert === 'low' ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-white hover:bg-red-50/50'}`}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 rounded-lg"><AlertTriangle className="w-5 h-5 text-red-600" /></div>
            <div>
              <span className="text-2xl font-black text-red-700">{lowStockMeds.length}</span>
              <p className="text-xs font-bold text-red-600">Thuốc sắp hết tồn kho</p>
            </div>
          </div>
        </button>
        <button
          onClick={() => setActiveAlert('exp')}
          className={`p-5 rounded-xl border-2 text-left transition ${activeAlert === 'exp' ? 'border-amber-400 bg-amber-50' : 'border-gray-200 bg-white hover:bg-amber-50/50'}`}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 rounded-lg"><Clock className="w-5 h-5 text-amber-600" /></div>
            <div>
              <span className="text-2xl font-black text-amber-700">{expiringMeds.length}</span>
              <p className="text-xs font-bold text-amber-600">Thuốc sắp hết hạn (&lt;3 tháng)</p>
            </div>
          </div>
        </button>
      </div>

      {/* Alert list */}
      {activeAlert === 'low' && lowStockMeds.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-2">
          <p className="text-xs font-bold text-red-800 uppercase">⚠️ Thuốc dưới ngưỡng tối thiểu:</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {lowStockMeds.map(m => (
              <div key={m.id} className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-red-100 text-xs">
                <span className="font-bold text-gray-800">{m.name}</span>
                <span className="text-red-600 font-bold">{m.stockQuantity} / {m.minThreshold} {m.unit}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeAlert === 'exp' && expiringMeds.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2">
          <p className="text-xs font-bold text-amber-800 uppercase">🕐 Thuốc sắp hết hạn:</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {expiringMeds.map(m => (
              <div key={m.id} className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-amber-100 text-xs">
                <span className="font-bold text-gray-800">{m.name}</span>
                <span className="text-amber-700 font-bold">HSD: {m.expirationDate?.substring(0, 10)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create import button */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
          <Package className="w-5 h-5 text-blue-600" /> Phiếu Nhập Kho Thuốc
        </h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 transition"
        >
          <PlusCircle className="w-4 h-4" /> Tạo Phiếu Nhập Kho
        </button>
      </div>

      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center gap-2"><AlertCircle className="w-4 h-4 shrink-0" />{error}</div>}
      {successMsg && <div className="p-3 bg-green-50 border border-green-200 text-green-800 text-xs rounded-lg flex items-center gap-2 font-bold"><CheckCircle2 className="w-4 h-4" />{successMsg}</div>}

      {/* Import form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border-2 border-blue-400 shadow-md space-y-5">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-gray-800">Thông tin phiếu nhập kho</h4>
            <button type="button" onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Ghi chú phiếu nhập:</label>
            <input type="text" value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
              placeholder="Nhập từ nhà cung cấp ABC, lô hàng tháng 9..."
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-700">Danh sách thuốc nhập:</span>
              <button type="button" onClick={addItem} className="text-xs text-blue-600 font-bold hover:underline flex items-center gap-1">
                <PlusCircle className="w-3.5 h-3.5" /> Thêm dòng
              </button>
            </div>

            {form.items.map((item, idx) => (
              <div key={idx} className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-gray-500">Dòng {idx + 1}</span>
                  {form.items.length > 1 && (
                    <button type="button" onClick={() => removeItem(idx)} className="text-red-400 hover:text-red-600"><X className="w-4 h-4" /></button>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block font-bold text-gray-600 mb-1">Thuốc:</label>
                    <select value={item.medicationId} onChange={e => updateItem(idx, 'medicationId', e.target.value)} required
                      className="w-full p-2 bg-white border rounded-xl">
                      <option value="">-- Chọn thuốc --</option>
                      {medications.map(m => <option key={m.id} value={m.id}>{m.name} (Tồn: {m.stockQuantity} {m.unit})</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-gray-600 mb-1">Số lượng:</label>
                    <input type="number" min="1" required value={item.quantity} onChange={e => updateItem(idx, 'quantity', e.target.value)}
                      className="w-full p-2 bg-white border rounded-xl font-bold" />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-600 mb-1">Đơn giá (đ):</label>
                    <input type="number" min="0" required value={item.unitPrice} onChange={e => updateItem(idx, 'unitPrice', e.target.value)}
                      className="w-full p-2 bg-white border rounded-xl" />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-600 mb-1">Hạn sử dụng:</label>
                    <input type="date" value={item.expirationDate} onChange={e => updateItem(idx, 'expirationDate', e.target.value)}
                      className="w-full p-2 bg-white border rounded-xl" />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-600 mb-1">Số lô:</label>
                    <input type="text" value={item.lotNumber} onChange={e => updateItem(idx, 'lotNumber', e.target.value)}
                      placeholder="VD: LOT-2024-001"
                      className="w-full p-2 bg-white border rounded-xl" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button type="submit"
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition">
            <Save className="w-4 h-4" /> Lưu Phiếu Nhập Kho
          </button>
        </form>
      )}

      {/* Import history */}
      {importHistory.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-gray-700 uppercase">Lịch Sử Phiếu Nhập Kho ({importHistory.length} phiếu):</h4>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {importHistory.map(imp => (
              <div key={imp.id} className="flex items-center justify-between bg-white px-4 py-3 rounded-xl border border-gray-200 text-xs">
                <div>
                  <span className="font-bold text-gray-800">Phiếu #{imp.id}</span>
                  {imp.note && <span className="text-gray-500 ml-2">— {imp.note}</span>}
                </div>
                <span className="text-gray-400 font-mono">{imp.createdAt?.substring(0, 10)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default StockImportTab;
