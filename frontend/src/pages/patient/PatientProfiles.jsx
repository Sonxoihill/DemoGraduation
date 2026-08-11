import React, { useState, useEffect } from 'react';
import axiosClient from '../../api/axiosClient';
import { User, Plus, Trash2, Calendar, Phone, IdCard, AlertCircle } from 'lucide-react';

const PatientProfiles = () => {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    gender: 'NAM',
    dob: '1995-01-01',
    phoneNumber: '',
    identityCard: ''
  });

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get('/patient/profiles');
      if (res.success) {
        setProfiles(res.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await axiosClient.post('/patient/profiles', formData);
      if (res.success) {
        setProfiles([...profiles, res.data]);
        setShowModal(false);
        setFormData({
          fullName: '',
          gender: 'NAM',
          dob: '1995-01-01',
          phoneNumber: '',
          identityCard: ''
        });
      }
    } catch (err) {
      alert(err.message || 'Tạo hồ sơ thất bại');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa hồ sơ người thân này?')) return;
    try {
      const res = await axiosClient.delete(`/patient/profiles/${id}`);
      if (res.success) {
        setProfiles(profiles.filter((p) => p.id !== id));
      }
    } catch (err) {
      alert(err.message || 'Xóa hồ sơ thất bại');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2">
            <User className="w-6 h-6 text-teal-600" />
            Quản Lý Hồ Sơ Bệnh Nhân & Người Thân
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Một tài khoản có thể quản lý tối đa 5 hồ sơ người thân để đặt lịch và theo dõi bệnh án riêng biệt
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2 transition shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm Hồ Sơ Mới</span>
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-32 bg-slate-200 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : profiles.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-3xl border border-slate-200">
          <User className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-600 text-sm font-bold">Chưa có hồ sơ người thân nào</p>
          <p className="text-slate-400 text-xs mt-1">Bấm "Thêm Hồ Sơ Mới" để bắt đầu khai báo thông tin người thân</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {profiles.map((profile) => (
            <div
              key={profile.id}
              className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition relative flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 font-bold flex items-center justify-center text-lg border border-teal-100">
                      {profile.fullName?.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 text-base">{profile.fullName}</h3>
                      <span className="text-[11px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-100">
                        Giới tính: {profile.gender === 'NAM' ? 'Nam' : 'Nữ'}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(profile.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                    title="Xóa hồ sơ"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>Ngày sinh: <strong className="text-slate-800">{profile.dob}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>SĐT: <strong className="text-slate-800">{profile.phoneNumber || 'N/A'}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <IdCard className="w-3.5 h-3.5 text-slate-400" />
                    <span>CCCD/CMND: <strong className="text-slate-800">{profile.identityCard || 'N/A'}</strong></span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white p-6 rounded-3xl shadow-2xl max-w-md w-full space-y-4">
            <h3 className="text-base font-bold text-slate-800">Thêm Hồ Sơ Bệnh Nhân Mới</h3>
            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Họ và tên *</label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Ví dụ: Nguyễn Văn Nam"
                  className="w-full p-2.5 bg-slate-50 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Giới tính</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border rounded-xl"
                  >
                    <option value="NAM">Nam</option>
                    <option value="NU">Nữ</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Ngày sinh *</label>
                  <input
                    type="date"
                    required
                    value={formData.dob}
                    onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Số điện thoại</label>
                <input
                  type="text"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                  placeholder="0912345678"
                  className="w-full p-2.5 bg-slate-50 border rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Số CCCD / CMND</label>
                <input
                  type="text"
                  value={formData.identityCard}
                  onChange={(e) => setFormData({ ...formData, identityCard: e.target.value })}
                  placeholder="012345678901"
                  className="w-full p-2.5 bg-slate-50 border rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-slate-100 font-bold rounded-xl text-slate-700"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 text-white font-bold rounded-xl"
                >
                  Lưu Hồ Sơ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientProfiles;
