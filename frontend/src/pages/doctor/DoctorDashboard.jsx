import React, { useState, useEffect } from 'react';
import axiosClient from '../../api/axiosClient';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import {
  Stethoscope,
  Users,
  Volume2,
  Search,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  AlertCircle,
  Activity,
  Pill,
  FileText,
  User,
  Heart,
  Scale,
  Ruler,
  Thermometer,
  ClipboardList,
  History,
  Radio,
  RefreshCw
} from 'lucide-react';

const DoctorDashboard = () => {
  const [queue, setQueue] = useState([]);
  const [loadingQueue, setLoadingQueue] = useState(false);
  const [currentAppt, setCurrentAppt] = useState(null);
  const [wsConnected, setWsConnected] = useState(false);

  // ICD-10 Autocomplete state
  const [icdSearchTerm, setIcdSearchTerm] = useState('');
  const [icdResults, setIcdResults] = useState([]);
  const [selectedIcd, setSelectedIcd] = useState(null);
  const [showIcdDropdown, setShowIcdDropdown] = useState(false);

  // Clinical Notes & Diagnosis
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [diagnosisConclusion, setDiagnosisConclusion] = useState('');

  // Medication E-Prescription state
  const [medications, setMedications] = useState([]);
  const [prescriptionItems, setPrescriptionItems] = useState([]);
  const [medSearchTerm, setMedSearchTerm] = useState('');
  const [selectedMed, setSelectedMed] = useState(null);
  const [medQuantity, setMedQuantity] = useState(1);
  const [medInstruction, setMedInstruction] = useState('Uống 1 viên sau ăn sáng, 1 viên sau ăn tối');

  // Vital Signs state
  const [vitalSigns, setVitalSigns] = useState(null);
  const [loadingVitals, setLoadingVitals] = useState(false);

  // Medical History state
  const [medicalHistory, setMedicalHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchQueue();
    fetchMedications();

    // Setup STOMP WebSocket for real-time queue updates
    let client = null;
    try {
      const socket = new SockJS('http://localhost:8080/ws');
      client = new Client({
        webSocketFactory: () => socket,
        reconnectDelay: 5000,
        onConnect: () => {
          setWsConnected(true);
          // Subscribe to general queue topic pattern
          client.subscribe('/topic/queue/1', () => {
            fetchQueue();
          });
          client.subscribe('/topic/queue/2', () => {
            fetchQueue();
          });
          client.subscribe('/topic/queue/3', () => {
            fetchQueue();
          });
        },
        onDisconnect: () => {
          setWsConnected(false);
        }
      });
      client.activate();
    } catch (e) {
      console.warn('Không thể kết nối WebSocket Bác sĩ:', e);
    }

    return () => {
      if (client) client.deactivate();
    };
  }, []);

  const fetchQueue = async () => {
    setLoadingQueue(true);
    try {
      const res = await axiosClient.get('/doctor/queue');
      if (res.success) {
        setQueue(res.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingQueue(false);
    }
  };

  const fetchMedications = async () => {
    try {
      const res = await axiosClient.get('/medications');
      if (res.success) {
        setMedications(res.data || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchVitalSigns = async (appointmentId) => {
    setLoadingVitals(true);
    try {
      const res = await axiosClient.get(`/doctor/vital-signs/${appointmentId}`);
      if (res.success) {
        setVitalSigns(res.data);
      }
    } catch (err) {
      console.log('Chưa có chỉ số sinh tồn cho bệnh nhân này');
      setVitalSigns(null);
    } finally {
      setLoadingVitals(false);
    }
  };

  const fetchMedicalHistory = async (patientProfileId) => {
    setLoadingHistory(true);
    try {
      const res = await axiosClient.get(`/doctor/patient-history/${patientProfileId}`);
      if (res.success) {
        setMedicalHistory(res.data || []);
      }
    } catch (err) {
      console.log('Không tìm thấy lịch sử khám bệnh');
      setMedicalHistory([]);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleCallNext = async () => {
    setError('');
    setSuccessMsg('');
    try {
      const res = await axiosClient.post('/doctor/call-next');
      if (res.success && res.data) {
        setSuccessMsg(`Đã phát loa gọi bệnh nhân: ${res.data.patientProfile?.fullName} (STT #${res.data.queueNumber})`);
        fetchQueue();
      }
    } catch (err) {
      setError(err.message || 'Không có bệnh nhân nào trong hàng đợi');
    }
  };

  const handleStartExam = async (appt) => {
    setError('');
    try {
      const res = await axiosClient.post(`/doctor/examination/start?appointmentId=${appt.id}`);
      if (res.success && res.data) {
        setCurrentAppt(res.data);
        setQueue(queue.filter((q) => q.id !== appt.id));
        // Fetch vital signs and medical history
        fetchVitalSigns(res.data.id);
        if (res.data.patientProfile?.id) {
          fetchMedicalHistory(res.data.patientProfile.id);
        }
      }
    } catch (err) {
      setError(err.message || 'Không thể bắt đầu khám');
    }
  };

  // Search ICD-10 API
  const handleIcdSearch = async (val) => {
    setIcdSearchTerm(val);
    if (val.length < 1) {
      setIcdResults([]);
      setShowIcdDropdown(false);
      return;
    }
    try {
      const res = await axiosClient.get(`/icd10/search?keyword=${encodeURIComponent(val)}`);
      if (res.success) {
        setIcdResults(res.data || []);
        setShowIcdDropdown(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Select ICD-10
  const handleSelectIcd = (icd) => {
    setSelectedIcd(icd);
    setIcdSearchTerm(`${icd.code} - ${icd.nameVi}`);
    setShowIcdDropdown(false);
  };

  // Add Item to E-Prescription
  const handleAddPrescriptionItem = () => {
    if (!selectedMed) {
      alert('Vui lòng chọn thuốc!');
      return;
    }
    if (medQuantity <= 0) {
      alert('Số lượng thuốc phải lớn hơn 0!');
      return;
    }
    if (selectedMed.stockQuantity < medQuantity) {
      alert(`Thuốc '${selectedMed.name}' không đủ tồn kho. Hiện có: ${selectedMed.stockQuantity}`);
      return;
    }

    setPrescriptionItems([
      ...prescriptionItems,
      {
        medicationId: selectedMed.id,
        medicationName: selectedMed.name,
        unit: selectedMed.unit,
        quantity: parseInt(medQuantity, 10),
        instruction: medInstruction
      }
    ]);

    setSelectedMed(null);
    setMedSearchTerm('');
    setMedQuantity(1);
  };

  const handleRemovePrescriptionItem = (idx) => {
    setPrescriptionItems(prescriptionItems.filter((_, i) => i !== idx));
  };

  const handleSaveExamination = async (e) => {
    e.preventDefault();
    if (!currentAppt) return;
    if (!selectedIcd) {
      setError('Vui lòng chọn Mã chẩn đoán ICD-10 chuẩn!');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const payload = {
        appointmentId: currentAppt.id,
        icd10Code: selectedIcd.code,
        clinicalNotes: clinicalNotes,
        diagnosisConclusion: diagnosisConclusion || selectedIcd.nameVi,
        prescriptionItems: prescriptionItems.map((item) => ({
          medicationId: item.medicationId,
          quantity: item.quantity,
          instruction: item.instruction
        }))
      };

      const res = await axiosClient.post('/doctor/prescription/save', payload);
      if (res.success) {
        setSuccessMsg('Đã hoàn tất khám và lưu đơn thuốc điện tử thành công!');
        setCurrentAppt(null);
        setSelectedIcd(null);
        setIcdSearchTerm('');
        setClinicalNotes('');
        setDiagnosisConclusion('');
        setPrescriptionItems([]);
        setVitalSigns(null);
        setMedicalHistory([]);
        setShowHistory(false);
        fetchQueue();
        fetchMedications(); // Refresh stock quantities
      }
    } catch (err) {
      setError(err.message || 'Lưu bệnh án thất bại');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-blue-900 p-8 rounded-xl text-white shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase font-bold tracking-wider text-blue-200">Phân Hệ Bác Sĩ Bệnh Viện</span>
            {wsConnected && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-500/20 text-green-300 border border-green-500/30">
                <Radio className="w-3 h-3 animate-pulse" /> Live Queue Sync
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1 flex items-center gap-2">
            <Stethoscope className="w-8 h-8 text-blue-300" />
            Phòng Khám Bác Sĩ & Bệnh Án Điện Tử
          </h1>
          <p className="text-xs text-blue-100 mt-1">
            Quản lý hàng đợi thời gian thực, chẩn đoán mã chuẩn WHO ICD-10 và kê đơn thuốc điện tử
          </p>
        </div>

        <button
          onClick={handleCallNext}
          className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-lg shadow-sm flex items-center gap-2 transition transform active:scale-95 shrink-0"
        >
          <Volume2 className="w-5 h-5 animate-bounce" />
          <span>GỌI BỆNH NHÂN TIẾP THEO</span>
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-800 text-xs rounded-lg flex items-center gap-2 font-bold">
          <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Queue List (1 Col) */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-md space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <h2 className="text-base font-bold text-gray-800 flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600" />
              Hàng Đợi Chờ Khám ({queue.length})
            </h2>
            <button
              onClick={fetchQueue}
              className="text-xs text-blue-600 hover:underline font-bold"
            >
              Làm mới
            </button>
          </div>

          {loadingQueue ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : queue.length === 0 ? (
            <div className="text-center py-10 text-gray-400 text-xs">
              Hàng đợi phòng khám hiện không có bệnh nhân nào
            </div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto custom-scrollbar">
              {queue.map((appt) => (
                <div
                  key={appt.id}
                  className="p-4 bg-gray-50 hover:bg-blue-50/60 rounded-lg border border-gray-100 transition flex items-center justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-md border border-red-200 text-xs">
                        #{appt.queueNumber}
                      </span>
                      <span className="font-bold text-gray-800 text-xs">
                        {appt.patientProfile?.fullName}
                      </span>
                    </div>
                    <span className="block text-[11px] text-gray-500">
                      Mã LH: {appt.appointmentCode} • {appt.patientProfile?.gender === 'NAM' ? 'Nam' : 'Nữ'}
                    </span>
                  </div>

                  <button
                    onClick={() => handleStartExam(appt)}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition"
                  >
                    Bắt đầu khám
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right 2 Columns: Medical Record & E-Prescription Form */}
        <div className="lg:col-span-2 space-y-6">
          {currentAppt ? (
            <form onSubmit={handleSaveExamination} className="bg-white p-6 rounded-xl border-2 border-blue-600 shadow-xl space-y-6">
              {/* Header Info */}
              <div className="flex items-start justify-between pb-4 border-b border-gray-100">
                <div>
                  <span className="text-[10px] uppercase font-bold text-blue-600">Đang Khám Cho Bệnh Nhân</span>
                  <h2 className="text-xl font-bold text-gray-800">{currentAppt.patientProfile?.fullName}</h2>
                  <p className="text-xs text-gray-500">
                    Mã LH: <strong className="font-mono">{currentAppt.appointmentCode}</strong> • Triệu chứng: <em className="text-gray-700">{currentAppt.symptoms || 'Không ghi nhận'}</em>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowHistory(!showHistory)}
                    className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold text-xs rounded-xl border border-amber-200 flex items-center gap-1 transition"
                  >
                    <History className="w-3.5 h-3.5" />
                    {showHistory ? 'Ẩn lịch sử' : 'Lịch sử y tế'}
                  </button>
                  <span className="px-3 py-1 bg-indigo-50 text-indigo-700 font-bold text-xs rounded-xl border border-indigo-200 animate-pulse">
                    IN_PROGRESS
                  </span>
                </div>
              </div>

              {/* Vital Signs Display Card */}
              <div className="p-4 bg-rose-50 rounded-lg border border-rose-200 space-y-3">
                <h3 className="text-xs font-bold text-rose-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-rose-500" />
                  Chỉ Số Sinh Tồn (Vital Signs) — Do Tiếp Tân Nhập
                </h3>

                {loadingVitals ? (
                  <div className="h-12 bg-rose-100 rounded-xl animate-pulse" />
                ) : vitalSigns ? (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                    <div className="bg-white p-3 rounded-xl border border-rose-100 text-center">
                      <Ruler className="w-4 h-4 text-blue-500 mx-auto mb-1" />
                      <span className="block text-gray-400 text-[10px]">Chiều cao</span>
                      <span className="block text-lg font-bold text-gray-800">{vitalSigns.height || '—'}</span>
                      <span className="text-[10px] text-gray-400">cm</span>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-rose-100 text-center">
                      <Scale className="w-4 h-4 text-green-500 mx-auto mb-1" />
                      <span className="block text-gray-400 text-[10px]">Cân nặng</span>
                      <span className="block text-lg font-bold text-gray-800">{vitalSigns.weight || '—'}</span>
                      <span className="text-[10px] text-gray-400">kg</span>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-rose-100 text-center">
                      <Activity className="w-4 h-4 text-purple-500 mx-auto mb-1" />
                      <span className="block text-gray-400 text-[10px]">Huyết áp</span>
                      <span className="block text-lg font-bold text-gray-800">{vitalSigns.bloodPressure || '—'}</span>
                      <span className="text-[10px] text-gray-400">mmHg</span>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-rose-100 text-center">
                      <Heart className="w-4 h-4 text-rose-500 mx-auto mb-1" />
                      <span className="block text-gray-400 text-[10px]">Nhịp tim</span>
                      <span className="block text-lg font-bold text-gray-800">{vitalSigns.pulse || '—'}</span>
                      <span className="text-[10px] text-gray-400">lần/phút</span>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-rose-100 text-center">
                      <Thermometer className="w-4 h-4 text-orange-500 mx-auto mb-1" />
                      <span className="block text-gray-400 text-[10px]">Nhiệt độ</span>
                      <span className="block text-lg font-bold text-gray-800">{vitalSigns.temperature || '—'}</span>
                      <span className="text-[10px] text-gray-400">°C</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-rose-600 italic p-2 bg-white rounded-xl border border-rose-100">
                    Chưa có dữ liệu chỉ số sinh tồn. Tiếp tân có thể chưa nhập hoặc bệnh nhân chưa đo.
                  </div>
                )}
              </div>

              {/* Medical History Panel (Collapsible) */}
              {showHistory && (
                <div className="p-4 bg-amber-50 rounded-lg border border-amber-200 space-y-3">
                  <h3 className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                    <ClipboardList className="w-4 h-4 text-amber-600" />
                    Lịch Sử Y Tế & Bệnh Án Cũ
                  </h3>

                  {loadingHistory ? (
                    <div className="h-16 bg-amber-100 rounded-xl animate-pulse" />
                  ) : medicalHistory.length === 0 ? (
                    <div className="text-xs text-amber-700 italic p-2 bg-white rounded-xl border border-amber-100">
                      Bệnh nhân chưa có lịch sử khám bệnh trước đó tại hệ thống.
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
                      {medicalHistory.map((record) => (
                        <div key={record.id} className="p-3 bg-white rounded-xl border border-amber-100 text-xs">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-gray-800">
                              {record.icd10Disease?.code} — {record.icd10Disease?.nameVi}
                            </span>
                            <span className="text-[10px] text-gray-400 font-mono">
                              {record.createdAt?.substring(0, 10)}
                            </span>
                          </div>
                          {record.diagnosisConclusion && (
                            <p className="text-gray-600 italic">Kết luận: {record.diagnosisConclusion}</p>
                          )}
                          {record.prescriptionItems?.length > 0 && (
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              {record.prescriptionItems.map((item) => (
                                <span key={item.id} className="inline-block px-2 py-0.5 bg-purple-50 text-purple-700 rounded text-[10px] font-medium border border-purple-100">
                                  {item.medication?.name} x{item.quantity}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Autocomplete ICD-10 Search */}
              <div className="space-y-2 relative">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                  1. Chẩn đoán mã bệnh ICD-10 (Bắt buộc chuẩn WHO):
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="Gõ tên bệnh hoặc mã bệnh (Ví dụ: Viêm dạ dày, K29, J00...)"
                    value={icdSearchTerm}
                    onChange={(e) => handleIcdSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Dropdown list */}
                {showIcdDropdown && icdResults.length > 0 && (
                  <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-lg border border-gray-200 max-h-48 overflow-y-auto custom-scrollbar">
                    {icdResults.map((icd) => (
                      <div
                        key={icd.code}
                        onClick={() => handleSelectIcd(icd)}
                        className="p-3 hover:bg-blue-50 cursor-pointer text-xs border-b border-gray-100 flex items-center justify-between"
                      >
                        <span className="font-bold text-gray-800">{icd.nameVi} ({icd.name})</span>
                        <span className="font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded text-[11px]">{icd.code}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Clinical Notes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-gray-700 uppercase mb-1">Ghi chú lâm sàng:</label>
                  <textarea
                    rows={3}
                    placeholder="Nhập ghi chú lâm sàng (ví dụ: niêm mạc họng đỏ, bụng mềm không đề kháng...)"
                    value={clinicalNotes}
                    onChange={(e) => setClinicalNotes(e.target.value)}
                    className="w-full p-3 bg-gray-50 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 uppercase mb-1">Kết luận chẩn đoán chữ:</label>
                  <textarea
                    rows={3}
                    placeholder="Kết luận chi tiết của bác sĩ..."
                    value={diagnosisConclusion}
                    onChange={(e) => setDiagnosisConclusion(e.target.value)}
                    className="w-full p-3 bg-gray-50 border rounded-xl"
                  />
                </div>
              </div>

              {/* E-Prescription Form Section */}
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Pill className="w-4 h-4 text-purple-600" />
                  2. Kê Đơn Thuốc Điện Tử (E-Prescription):
                </h3>

                {/* Add Medicine input */}
                <div className="p-4 bg-gray-50 rounded-lg space-y-3 border border-gray-200 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="sm:col-span-2">
                      <label className="block font-bold text-gray-700 mb-1">Chọn loại thuốc trong kho viện:</label>
                      <select
                        value={selectedMed?.id || ''}
                        onChange={(e) => {
                          const medId = Number(e.target.value);
                          const found = medications.find((m) => m.id === medId);
                          setSelectedMed(found || null);
                        }}
                        className="w-full p-2 bg-white border rounded-xl font-medium"
                      >
                        <option value="">-- Chọn thuốc --</option>
                        {medications.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name} ({m.activeIngredient}) — Tồn kho: {m.stockQuantity} {m.unit}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-gray-700 mb-1">Số lượng:</label>
                      <input
                        type="number"
                        min="1"
                        value={medQuantity}
                        onChange={(e) => setMedQuantity(e.target.value)}
                        className="w-full p-2 bg-white border rounded-xl font-bold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Liều dùng & Cách dùng:</label>
                    <input
                      type="text"
                      value={medInstruction}
                      onChange={(e) => setMedInstruction(e.target.value)}
                      placeholder="Ví dụ: Uống 1 viên sau ăn sáng, 1 viên sau ăn tối"
                      className="w-full p-2 bg-white border rounded-xl"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleAddPrescriptionItem}
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl text-xs flex items-center gap-1 transition"
                  >
                    <Plus className="w-4 h-4" />
                    Thêm vào đơn thuốc
                  </button>
                </div>

                {/* Prescription Table */}
                {prescriptionItems.length > 0 && (
                  <div className="border border-gray-200 rounded-lg overflow-hidden text-xs">
                    <table className="w-full text-left">
                      <thead className="bg-gray-100 text-gray-700 uppercase font-bold text-[11px]">
                        <tr>
                          <th className="p-3">Tên thuốc</th>
                          <th className="p-3">Số lượng</th>
                          <th className="p-3">Hướng dẫn sử dụng</th>
                          <th className="p-3 text-right">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {prescriptionItems.map((item, idx) => (
                          <tr key={idx} className="hover:bg-gray-50">
                            <td className="p-3 font-bold text-gray-800">{item.medicationName}</td>
                            <td className="p-3 font-bold text-purple-700">{item.quantity} {item.unit}</td>
                            <td className="p-3 text-gray-600">{item.instruction}</td>
                            <td className="p-3 text-right">
                              <button
                                type="button"
                                onClick={() => handleRemovePrescriptionItem(idx)}
                                className="text-red-500 hover:text-red-700 p-1"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm flex items-center gap-2 transition disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Đang lưu bệnh án...' : 'Hoàn Tất Khám & Cấp Đơn Thuốc'}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="bg-white p-16 rounded-xl border border-gray-200 text-center space-y-4">
              <Stethoscope className="w-16 h-16 text-gray-300 mx-auto" />
              <h3 className="text-gray-800 font-bold text-lg">Chưa chọn bệnh nhân khám</h3>
              <p className="text-gray-400 text-xs max-w-sm mx-auto">
                Bấm "Bắt đầu khám" trên danh sách hàng đợi bên trái hoặc bấm nút "GỌI BỆNH NHÂN TIẾP THEO" để tiến hành chẩn đoán.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
