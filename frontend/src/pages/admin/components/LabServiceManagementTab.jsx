import React, { useState, useEffect, useCallback } from 'react';
import axiosClient from '../../../api/axiosClient';
import {
  FlaskConical, PlusCircle, Pencil, Trash2, Save, X,
  CheckCircle2, AlertCircle, ToggleLeft, ToggleRight
} from 'lucide-react';

const LAB_CATEGORIES = ['XET_NGHIEM', 'SIEU_AM', 'X_QUANG', 'DIEN_TIM', 'NOI_SOI', 'KHAC'];
const CATEGORY_LABEL = {
  XET_NGHIEM: '🧪 Xét nghiệm', SIEU_AM: '📡 Siêu âm', X_QUANG: '☢️ X-quang',
  DIEN_TIM: '💓 Điện tim', NOI_SOI: '🔬 Nội soi', KHAC: '🔹 Khác',
};

const emptyForm = { name: '', category: 'XET_NGHIEM', description: '', price: '', turnAroundMinutes: 60, isActive: true };

const LabServiceManagementTab = () => {
  const [labServices, setLabServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');

  const fetchLabServices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get('/admin/lab-services');
      if (res.success) setLabServices(res.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchLabServices(); }, [fetchLabServices]);

  const handleOpenCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setError('');
  };

  const handleOpenEdit = (svc) => {
    setEditingId(svc.id);
    setForm({
      name: svc.name, category: svc.category, description: svc.description || '',
      price: svc.price, turnAroundMinutes: svc.turnAroundMinutes, isActive: svc.isActive,
    });
    setShowForm(true);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccessMsg('');
    try {
      const payload = { ...form, price: Number(form.price), turnAroundMinutes: Number(form.turnAroundMinutes) };
      let res;
      if (editingId) {
        res = await axiosClient.put(`/admin/lab-services/${editingId}`, payload);
      } else {
        res = await axiosClient.post('/admin/lab-services', payload);
      }
      if (res.success) {
        setSuccessMsg(editingId ? 'Cập nhật dịch vụ CLS thành công!' : 'Thêm dịch vụ CLS thành công!');
        setShowForm(false);
        setEditingId(null);
        fetchLabServices();
      }
    } catch (err) { setError(err.message || 'Lỗi lưu dịch vụ CLS'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa dịch vụ CLS này không?')) return;
    setError(''); setSuccessMsg('');
    try {
      const res = await axiosClient.delete(`/admin/lab-services/${id}`);
      if (res.success) { setSuccessMsg('Đã xóa dịch vụ CLS!'); fetchLabServices(); }
    } catch (err) { setError(err.message || 'Lỗi xóa'); }
  };

  const grouped = labServices.reduce((acc, svc) => {
    const cat = svc.category || 'KHAC';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(svc);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
          <FlaskConical className="w-5 h-5 text-teal-600" /> Quản Lý Danh Mục Dịch Vụ Cận Lâm Sàng
          <span className="ml-1 px-2 py-0.5 bg-teal-100 text-teal-700 rounded-full text-[11px] font-bold">
            {labServices.length} dịch vụ
          </span>
        </h3>
        <button onClick={handleOpenCreate}
          className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 transition">
          <PlusCircle className="w-4 h-4" /> Thêm Dịch Vụ CLS
        </button>
      </div>

      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center gap-2"><AlertCircle className="w-4 h-4" />{error}</div>}
      {successMsg && <div className="p-3 bg-green-50 border border-green-200 text-green-800 text-xs rounded-lg flex items-center gap-2 font-bold"><CheckCircle2 className="w-4 h-4" />{successMsg}</div>}

      {/* Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border-2 border-teal-400 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-gray-800">{editingId ? 'Cập nhật dịch vụ CLS' : 'Thêm dịch vụ CLS mới'}</h4>
            <button type="button" onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="sm:col-span-2">
              <label className="block font-bold text-gray-700 mb-1">Tên dịch vụ: *</label>
              <input type="text" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="Ví dụ: Siêu âm bụng tổng quát"
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl" />
            </div>
            <div>
              <label className="block font-bold text-gray-700 mb-1">Loại dịch vụ:</label>
              <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl">
                {LAB_CATEGORIES.map(c => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
              </select>
            </div>
            <div>
              <label className="block font-bold text-gray-700 mb-1">Giá (đ): *</label>
              <input type="number" min="0" required value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold" />
            </div>
            <div>
              <label className="block font-bold text-gray-700 mb-1">Thời gian thực hiện (phút):</label>
              <input type="number" min="1" value={form.turnAroundMinutes}
                onChange={e => setForm(f => ({ ...f, turnAroundMinutes: e.target.value }))}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl" />
            </div>
            <div className="flex items-center gap-3 pt-4">
              <label className="font-bold text-gray-700 text-xs">Kích hoạt:</label>
              <button type="button" onClick={() => setForm(f => ({ ...f, isActive: !f.isActive }))}
                className={`transition ${form.isActive ? 'text-teal-600' : 'text-gray-400'}`}>
                {form.isActive ? <ToggleRight className="w-7 h-7" /> : <ToggleLeft className="w-7 h-7" />}
              </button>
              <span className={`text-xs font-bold ${form.isActive ? 'text-teal-700' : 'text-gray-400'}`}>
                {form.isActive ? 'Đang hoạt động' : 'Tạm ngưng'}
              </span>
            </div>
            <div className="sm:col-span-2">
              <label className="block font-bold text-gray-700 mb-1">Mô tả:</label>
              <textarea rows={2} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="Mô tả ngắn gọn về dịch vụ..."
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl" />
            </div>
          </div>
          <button type="submit"
            className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition">
            <Save className="w-4 h-4" /> {editingId ? 'Cập Nhật Dịch Vụ' : 'Thêm Dịch Vụ'}
          </button>
        </form>
      )}

      {/* Grouped list */}
      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}</div>
      ) : (
        <div className="space-y-4">
          {Object.entries(grouped).map(([cat, services]) => (
            <div key={cat} className="border border-gray-200 rounded-xl overflow-hidden">
              <div className="bg-gray-100 px-4 py-2.5 flex items-center justify-between">
                <span className="text-xs font-bold text-gray-700">{CATEGORY_LABEL[cat] || cat}</span>
                <span className="text-[11px] text-gray-500">{services.length} dịch vụ</span>
              </div>
              <div className="divide-y divide-gray-100">
                {services.map(svc => (
                  <div key={svc.id} className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 text-xs">
                    <div className="flex items-center gap-3">
                      <span className={`w-2 h-2 rounded-full ${svc.isActive ? 'bg-green-500' : 'bg-gray-300'}`} />
                      <div>
                        <span className="font-bold text-gray-800">{svc.name}</span>
                        {svc.description && <span className="text-gray-400 ml-2">— {svc.description}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <span className="font-bold text-teal-700">{Number(svc.price).toLocaleString('vi-VN')}đ</span>
                      <span className="text-gray-400">{svc.turnAroundMinutes} phút</span>
                      <div className="flex gap-1">
                        <button onClick={() => handleOpenEdit(svc)}
                          className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition">
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDelete(svc.id)}
                          className="p-1.5 bg-red-50 hover:bg-red-100 text-red-500 rounded-lg transition">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LabServiceManagementTab;
