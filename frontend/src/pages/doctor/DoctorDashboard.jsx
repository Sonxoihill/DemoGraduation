import React, { useState, useEffect, useRef } from 'react';
import axiosClient from '../../api/axiosClient';
import { useAuth } from '../../context/AuthContext';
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
  RefreshCw,
  FlaskConical,
  Microscope,
  Send,
  X,
  Download,
  FileDown,
  ChevronDown,
  ChevronUp,
  Bell
} from 'lucide-react';

const LAB_CATEGORY_LABEL = {
  XET_NGHIEM: '🧪 Xét nghiệm',
  SIEU_AM: '📡 Siêu âm',
  X_QUANG: '☢️ X-quang',
  DIEN_TIM: '💓 Điện tim',
  NOI_SOI: '🔬 Nội soi',
};

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [queue, setQueue] = useState([]);
  const [loadingQueue, setLoadingQueue] = useState(false);
  const [currentAppt, setCurrentAppt] = useState(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [labAlert, setLabAlert] = useState(null);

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

  // ── Lab Order (CLS) state ──
  const [labServices, setLabServices] = useState([]);
  const [selectedLabItems, setSelectedLabItems] = useState([]);   // [{labService, note}]
  const [labClinicalNote, setLabClinicalNote] = useState('');
  const [existingLabOrders, setExistingLabOrders] = useState([]);
  const [loadingLabOrders, setLoadingLabOrders] = useState(false);
  const [savingLabOrder, setSavingLabOrder] = useState(false);
  const [labOrderSuccess, setLabOrderSuccess] = useState('');
  const [showLabSection, setShowLabSection] = useState(true);

  // Saved medical record (for PDF export)
  const [savedRecord, setSavedRecord] = useState(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const currentApptRef = useRef(currentAppt);
  useEffect(() => {
    currentApptRef.current = currentAppt;
  }, [currentAppt]);

  useEffect(() => {
    fetchQueue();
    fetchMedications();
    fetchLabServices();

    let client = null;
    try {
      const socket = new SockJS('http://localhost:8080/ws');
      client = new Client({
        webSocketFactory: () => socket,
        reconnectDelay: 5000,
        onConnect: () => {
          setWsConnected(true);
          client.subscribe('/topic/queue/1', () => fetchQueue());
          client.subscribe('/topic/queue/2', () => fetchQueue());
          client.subscribe('/topic/queue/3', () => fetchQueue());

          if (user?.id) {
            client.subscribe(`/topic/doctor/${user.id}`, (msg) => {
              try {
                const data = JSON.parse(msg.body);
                setLabAlert(data);
                fetchQueue();
                if (currentApptRef.current && currentApptRef.current.id === data.appointmentId) {
                  fetchExistingLabOrders(data.appointmentId);
                  setShowLabSection(true);
                }
              } catch (e) {
                console.error(e);
              }
            });
          }
        },
        onDisconnect: () => setWsConnected(false),
      });
      client.activate();
    } catch (e) {
      console.warn('Không thể kết nối WebSocket Bác sĩ:', e);
    }
    return () => { if (client) client.deactivate(); };
  }, [user?.id]);

  const fetchQueue = async () => {
    setLoadingQueue(true);
    try {
      const res = await axiosClient.get('/doctor/queue');
      if (res.success) setQueue(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingQueue(false);
    }
  };

  const fetchMedications = async () => {
    try {
      const res = await axiosClient.get('/medications');
      if (res.success) setMedications(res.data || []);
    } catch (err) { console.error(err); }
  };

  const fetchLabServices = async () => {
    try {
      const res = await axiosClient.get('/lab-services');
      if (res.success) setLabServices(res.data || []);
    } catch (err) { console.error(err); }
  };

  const fetchVitalSigns = async (appointmentId) => {
    setLoadingVitals(true);
    try {
      const res = await axiosClient.get(`/doctor/vital-signs/${appointmentId}`);
      if (res.success) setVitalSigns(res.data);
    } catch {
      setVitalSigns(null);
    } finally {
      setLoadingVitals(false);
    }
  };

  const fetchMedicalHistory = async (patientProfileId) => {
    setLoadingHistory(true);
    try {
      const res = await axiosClient.get(`/doctor/patient-history/${patientProfileId}`);
      if (res.success) setMedicalHistory(res.data || []);
    } catch {
      setMedicalHistory([]);
    } finally {
      setLoadingHistory(false);
    }
  };

  const fetchExistingLabOrders = async (appointmentId) => {
    setLoadingLabOrders(true);
    try {
      const res = await axiosClient.get(`/doctor/lab-orders/appointment/${appointmentId}`);
      if (res.success) setExistingLabOrders(res.data || []);
    } catch {
      setExistingLabOrders([]);
    } finally {
      setLoadingLabOrders(false);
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
    setSavedRecord(null);
    setLabOrderSuccess('');
    try {
      const res = await axiosClient.post(`/doctor/examination/start?appointmentId=${appt.id}`);
      if (res.success && res.data) {
        setCurrentAppt(res.data);
        setQueue(queue.filter((q) => q.id !== appt.id));
        setSelectedLabItems([]);
        setLabClinicalNote('');
        setExistingLabOrders([]);
        fetchVitalSigns(res.data.id);
        fetchExistingLabOrders(res.data.id);
        if (res.data.patientProfile?.id) fetchMedicalHistory(res.data.patientProfile.id);
      }
    } catch (err) {
      setError(err.message || 'Không thể bắt đầu khám');
    }
  };

  // ── ICD-10 Search ──
  const handleIcdSearch = async (val) => {
    setIcdSearchTerm(val);
    if (val.length < 1) { setIcdResults([]); setShowIcdDropdown(false); return; }
    try {
      const res = await axiosClient.get(`/icd10/search?keyword=${encodeURIComponent(val)}`);
      if (res.success) { setIcdResults(res.data || []); setShowIcdDropdown(true); }
    } catch (err) { console.error(err); }
  };

  const handleSelectIcd = (icd) => {
    setSelectedIcd(icd);
    setIcdSearchTerm(`${icd.code} - ${icd.nameVi}`);
    setShowIcdDropdown(false);
  };

  // ── Lab Order (CLS) ──
  const handleAddLabItem = (service) => {
    if (selectedLabItems.find(i => i.labService.id === service.id)) return;
    setSelectedLabItems([...selectedLabItems, { labService: service, note: '' }]);
  };

  const handleRemoveLabItem = (serviceId) => {
    setSelectedLabItems(selectedLabItems.filter(i => i.labService.id !== serviceId));
  };

  const handleSubmitLabOrder = async () => {
    if (!currentAppt) return;
    if (selectedLabItems.length === 0) {
      alert('Vui lòng chọn ít nhất một dịch vụ cận lâm sàng!');
      return;
    }
    setSavingLabOrder(true);
    setLabOrderSuccess('');
    try {
      const res = await axiosClient.post('/doctor/lab-orders', {
        appointmentId: currentAppt.id,
        clinicalNote: labClinicalNote,
        labServiceIds: selectedLabItems.map(i => i.labService.id),
      });
      if (res.success) {
        setLabOrderSuccess(`Đã chỉ định ${selectedLabItems.length} dịch vụ CLS thành công!`);
        setSelectedLabItems([]);
        setLabClinicalNote('');
        fetchExistingLabOrders(currentAppt.id);
      }
    } catch (err) {
      alert(err.message || 'Lỗi khi chỉ định CLS');
    } finally {
      setSavingLabOrder(false);
    }
  };

  // ── E-Prescription ──
  const handleAddPrescriptionItem = () => {
    if (!selectedMed) { alert('Vui lòng chọn thuốc!'); return; }
    if (medQuantity <= 0) { alert('Số lượng phải lớn hơn 0!'); return; }
    if (selectedMed.stockQuantity < medQuantity) {
      alert(`Thuốc '${selectedMed.name}' không đủ tồn kho. Hiện có: ${selectedMed.stockQuantity}`);
      return;
    }
    setPrescriptionItems([...prescriptionItems, {
      medicationId: selectedMed.id,
      medicationName: selectedMed.name,
      unit: selectedMed.unit,
      quantity: parseInt(medQuantity, 10),
      instruction: medInstruction,
    }]);
    setSelectedMed(null);
    setMedQuantity(1);
  };

  const handleRemovePrescriptionItem = (idx) => {
    setPrescriptionItems(prescriptionItems.filter((_, i) => i !== idx));
  };

  // ── Save Examination ──
  const handleSaveExamination = async (e) => {
    e.preventDefault();
    if (!currentAppt) return;
    if (!selectedIcd) { setError('Vui lòng chọn Mã chẩn đoán ICD-10 chuẩn!'); return; }

    setSaving(true);
    setError('');
    try {
      const payload = {
        appointmentId: currentAppt.id,
        icd10Code: selectedIcd.code,
        clinicalNotes,
        diagnosisConclusion: diagnosisConclusion || selectedIcd.nameVi,
        prescriptionItems: prescriptionItems.map((item) => ({
          medicationId: item.medicationId,
          quantity: item.quantity,
          instruction: item.instruction,
        })),
      };
      const res = await axiosClient.post('/doctor/prescription/save', payload);
      if (res.success) {
        setSavedRecord(res.data);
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
        setExistingLabOrders([]);
        setLabOrderSuccess('');
        fetchQueue();
        fetchMedications();
      }
    } catch (err) {
      setError(err.message || 'Lưu bệnh án thất bại');
    } finally {
      setSaving(false);
    }
  };

  const handleExportPdf = (type, id) => {
    window.open(`/api/v1/export/${type}/${id}`, '_blank');
  };

  // ── Group lab services by category ──
  const groupedLabServices = labServices.reduce((acc, svc) => {
    const cat = svc.category || 'KHAC';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(svc);
    return acc;
  }, {});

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
            Hàng đợi thời gian thực · Chỉ định CLS · Chẩn đoán ICD-10 · Kê đơn thuốc điện tử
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

      {/* Real-time CLS Notification Banner */}
      {labAlert && (
        <div className={`p-4 rounded-xl border text-xs flex items-center justify-between shadow-md transition-all ${
          labAlert.allCompleted
            ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
            : 'bg-amber-50 border-amber-300 text-amber-900'
        }`}>
          <div className="flex items-center gap-2.5 font-bold">
            <Bell className={`w-5 h-5 shrink-0 ${labAlert.allCompleted ? 'text-emerald-600 animate-bounce' : 'text-amber-600'}`} />
            <span>{labAlert.message}</span>
          </div>
          <div className="flex items-center gap-2">
            {currentAppt?.id === labAlert.appointmentId && (
              <button
                type="button"
                onClick={() => {
                  fetchExistingLabOrders(labAlert.appointmentId);
                  setShowLabSection(true);
                }}
                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px] flex items-center gap-1 shadow-xs"
              >
                <RefreshCw className="w-3 h-3" /> Xem Kết Quả
              </button>
            )}
            <button
              onClick={() => setLabAlert(null)}
              className="p-1 hover:bg-black/5 rounded-lg text-gray-500 hover:text-gray-800 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-800 text-xs rounded-lg space-y-2">
          <div className="flex items-center gap-2 font-bold">
            <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
          {savedRecord && (
            <div className="flex gap-2 pl-7">
              <button
                onClick={() => handleExportPdf('prescription', savedRecord.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-lg transition"
              >
                <FileDown className="w-3.5 h-3.5" /> In Đơn Thuốc PDF
              </button>
              <button
                onClick={() => handleExportPdf('medical-record', savedRecord.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-[11px] font-bold rounded-lg transition"
              >
                <Download className="w-3.5 h-3.5" /> Xuất Phiếu Khám PDF
              </button>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Queue */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-md space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <h2 className="text-base font-bold text-gray-800 flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600" />
              Hàng Đợi Phòng Khám ({queue.length})
            </h2>
            <button onClick={fetchQueue} className="text-xs text-blue-600 hover:underline font-bold flex items-center gap-1">
              <RefreshCw className="w-3.5 h-3.5" /> Làm mới
            </button>
          </div>

          {loadingQueue ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse" />)}
            </div>
          ) : queue.length === 0 ? (
            <div className="text-center py-10 text-gray-400 text-xs">
              Hàng đợi phòng khám hiện không có bệnh nhân nào
            </div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto custom-scrollbar">
              {queue.map((appt) => {
                const isInProgress = appt.status === 'IN_PROGRESS';
                const isSelected = currentAppt?.id === appt.id;
                return (
                  <div
                    key={appt.id}
                    className={`p-4 rounded-xl border transition flex items-center justify-between gap-2 ${
                      isSelected
                        ? 'bg-blue-50 border-blue-500 shadow-sm'
                        : isInProgress
                        ? 'bg-amber-50/70 border-amber-300 hover:bg-amber-100/70'
                        : 'bg-gray-50 hover:bg-blue-50/60 border-gray-200'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-md border border-red-200 text-xs">
                          #{appt.queueNumber}
                        </span>
                        <span className="font-bold text-gray-800 text-xs truncate">{appt.patientProfile?.fullName}</span>
                        {isInProgress && (
                          <span className="px-1.5 py-0.5 bg-amber-100 text-amber-800 border border-amber-200 rounded text-[9px] font-bold">
                            ĐANG KHÁM
                          </span>
                        )}
                      </div>
                      <span className="block text-[11px] text-gray-500">
                        {appt.appointmentCode} • {appt.patientProfile?.gender === 'NAM' ? 'Nam' : 'Nữ'}
                      </span>
                    </div>
                    <button
                      onClick={() => handleStartExam(appt)}
                      className={`px-3 py-1.5 text-white font-bold text-xs rounded-xl shadow-xs transition shrink-0 ${
                        isInProgress ? 'bg-amber-600 hover:bg-amber-700' : 'bg-blue-600 hover:bg-blue-700'
                      }`}
                    >
                      {isInProgress ? 'Tiếp tục khám' : 'Bắt đầu khám'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Examination Form */}
        <div className="lg:col-span-2 space-y-6">
          {currentAppt ? (
            <form onSubmit={handleSaveExamination} className="bg-white p-6 rounded-xl border-2 border-blue-600 shadow-xl space-y-6">
              {/* Header */}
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

              {/* Vital Signs */}
              <div className="p-4 bg-rose-50 rounded-lg border border-rose-200 space-y-3">
                <h3 className="text-xs font-bold text-rose-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-rose-500" />
                  Chỉ Số Sinh Tồn (Vital Signs) — Do Tiếp Tân Nhập
                </h3>
                {loadingVitals ? (
                  <div className="h-12 bg-rose-100 rounded-xl animate-pulse" />
                ) : vitalSigns ? (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                    {[
                      { icon: Ruler, label: 'Chiều cao', value: vitalSigns.height, unit: 'cm', color: 'text-blue-500' },
                      { icon: Scale, label: 'Cân nặng', value: vitalSigns.weight, unit: 'kg', color: 'text-green-500' },
                      { icon: Activity, label: 'Huyết áp', value: vitalSigns.bloodPressure, unit: 'mmHg', color: 'text-purple-500' },
                      { icon: Heart, label: 'Nhịp tim', value: vitalSigns.pulse, unit: 'lần/phút', color: 'text-rose-500' },
                      { icon: Thermometer, label: 'Nhiệt độ', value: vitalSigns.temperature, unit: '°C', color: 'text-orange-500' },
                    ].map(({ icon: Icon, label, value, unit, color }) => (
                      <div key={label} className="bg-white p-3 rounded-xl border border-rose-100 text-center">
                        <Icon className={`w-4 h-4 ${color} mx-auto mb-1`} />
                        <span className="block text-gray-400 text-[10px]">{label}</span>
                        <span className="block text-lg font-bold text-gray-800">{value || '—'}</span>
                        <span className="text-[10px] text-gray-400">{unit}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs text-rose-600 italic p-2 bg-white rounded-xl border border-rose-100">
                    Chưa có dữ liệu chỉ số sinh tồn. Tiếp tân có thể chưa nhập hoặc bệnh nhân chưa đo.
                  </div>
                )}
              </div>

              {/* Medical History */}
              {showHistory && (
                <div className="p-4 bg-amber-50 rounded-lg border border-amber-200 space-y-3">
                  <h3 className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                    <ClipboardList className="w-4 h-4 text-amber-600" /> Lịch Sử Y Tế & Bệnh Án Cũ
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
                            <span className="text-[10px] text-gray-400 font-mono">{record.createdAt?.substring(0, 10)}</span>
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

              {/* ICD-10 */}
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

              {/* ── CLS SECTION ── */}
              <div className="pt-4 border-t border-gray-100 space-y-4">
                <button
                  type="button"
                  onClick={() => setShowLabSection(!showLabSection)}
                  className="w-full flex items-center justify-between p-3 bg-teal-50 hover:bg-teal-100 rounded-xl border border-teal-200 transition"
                >
                  <span className="text-xs font-bold text-teal-800 uppercase tracking-wider flex items-center gap-2">
                    <FlaskConical className="w-4 h-4 text-teal-600" />
                    2. Chỉ Định Cận Lâm Sàng (CLS)
                    {existingLabOrders.length > 0 && (
                      <span className="px-2 py-0.5 bg-teal-600 text-white rounded-full text-[10px]">
                        {existingLabOrders.length} phiếu đã chỉ định
                      </span>
                    )}
                  </span>
                  {showLabSection ? <ChevronUp className="w-4 h-4 text-teal-600" /> : <ChevronDown className="w-4 h-4 text-teal-600" />}
                </button>

                {showLabSection && (
                  <div className="space-y-4">
                    {/* Existing lab orders */}
                    {loadingLabOrders ? (
                      <div className="h-12 bg-teal-50 rounded-xl animate-pulse" />
                    ) : existingLabOrders.length > 0 && (
                      <div className="p-4 bg-teal-50/80 rounded-xl border border-teal-200 space-y-3">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-bold text-teal-800 uppercase flex items-center gap-1.5">
                            <FlaskConical className="w-4 h-4 text-teal-600" />
                            Danh Sách Phiếu CLS & Kết Quả ({existingLabOrders.length}):
                          </p>
                          <button
                            type="button"
                            onClick={() => currentAppt && fetchExistingLabOrders(currentAppt.id)}
                            className="text-[11px] text-teal-700 hover:underline flex items-center gap-1 font-bold"
                          >
                            <RefreshCw className="w-3 h-3" /> Cập nhật kết quả
                          </button>
                        </div>

                        {existingLabOrders.map((order) => {
                          const isAwaiting = order.status === 'AWAITING_PAYMENT' || order.status === 'PENDING_PAYMENT';
                          const isPendingLab = order.status === 'PENDING_LAB' || order.status === 'PAID';
                          const items = order.items || order.labOrderItems || [];
                          return (
                            <div key={order.id} className="bg-white rounded-xl border border-teal-100 p-4 space-y-3 shadow-xs">
                              <div className="flex items-start justify-between border-b border-gray-100 pb-2">
                                <div>
                                  <span className="font-bold text-gray-800 text-xs">Phiếu Chỉ Định CLS #{order.id}</span>
                                  {order.clinicalNote && (
                                    <p className="text-[11px] text-gray-500 italic mt-0.5">Chỉ định: {order.clinicalNote}</p>
                                  )}
                                </div>
                                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  isAwaiting ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' :
                                  isPendingLab ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                                  order.status === 'IN_PROGRESS' ? 'bg-purple-100 text-purple-800 border border-purple-200' :
                                  'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                }`}>
                                  {isAwaiting ? 'Chờ thu phí' :
                                   isPendingLab ? 'Chờ phòng xét nghiệm tiếp nhận' :
                                   order.status === 'IN_PROGRESS' ? 'Đang xét nghiệm' : 'Đã có kết quả'}
                                </span>
                              </div>

                              {/* Test items and results */}
                              <div className="space-y-2">
                                {items.map((item) => (
                                  <div key={item.id} className="p-3 bg-gray-50/80 rounded-lg border border-gray-100 text-xs space-y-1.5">
                                    <div className="flex items-center justify-between">
                                      <span className="font-bold text-gray-800">{item.labService?.name}</span>
                                      <span className="font-bold text-blue-700">{Number(item.price || item.labService?.price || 0).toLocaleString('vi-VN')}đ</span>
                                    </div>

                                    {order.status === 'COMPLETED' ? (
                                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-emerald-50/60 p-2.5 rounded-md border border-emerald-200 text-[11px]">
                                        <div>
                                          <span className="text-gray-500 block text-[10px]">Giá trị đo được:</span>
                                          <span className="font-bold text-emerald-800 text-xs font-mono">{item.resultValue || '—'}</span>
                                        </div>
                                        <div>
                                          <span className="text-gray-500 block text-[10px]">Khoảng tham chiếu:</span>
                                          <span className="text-gray-600 font-medium">{item.normalRange || '—'}</span>
                                        </div>
                                        <div>
                                          <span className="text-gray-500 block text-[10px]">Kết luận mô tả:</span>
                                          <span className="text-gray-700 font-semibold">{item.resultText || 'Bình thường'}</span>
                                        </div>
                                        {item.resultNote && (
                                          <div className="col-span-1 sm:col-span-3 text-[10px] text-gray-500 italic">
                                            Ghi chú XN: {item.resultNote}
                                          </div>
                                        )}
                                      </div>
                                    ) : (
                                      <p className="text-[11px] text-amber-700 italic">
                                        {isAwaiting ? '⏳ Bệnh nhân đang đóng phí tại quầy tiếp tân...' :
                                         isPendingLab ? '⏳ Đã chỉ định, đang chờ phòng xét nghiệm tiếp nhận mẫu...' :
                                         '🔬 Phòng xét nghiệm đang thực hiện phân tích mẫu...'}
                                      </p>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {labOrderSuccess && (
                      <div className="p-3 bg-green-50 border border-green-200 text-green-800 text-xs rounded-xl font-bold flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" /> {labOrderSuccess}
                      </div>
                    )}

                    {/* Ghi chú CLS */}
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Lý do / Ghi chú chỉ định CLS:</label>
                      <input
                        type="text"
                        value={labClinicalNote}
                        onChange={(e) => setLabClinicalNote(e.target.value)}
                        placeholder="Ví dụ: Nghi ngờ đái tháo đường, kiểm tra chức năng gan..."
                        className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs"
                      />
                    </div>

                    {/* Danh mục dịch vụ CLS */}
                    <div className="space-y-3">
                      {Object.entries(groupedLabServices).map(([cat, services]) => (
                        <div key={cat} className="border border-gray-200 rounded-xl overflow-hidden">
                          <div className="bg-gray-100 px-4 py-2 text-[11px] font-bold text-gray-700 uppercase tracking-wider">
                            {LAB_CATEGORY_LABEL[cat] || cat}
                          </div>
                          <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {services.map((svc) => {
                              const isAdded = selectedLabItems.some(i => i.labService.id === svc.id);
                              return (
                                <button
                                  key={svc.id}
                                  type="button"
                                  onClick={() => isAdded ? handleRemoveLabItem(svc.id) : handleAddLabItem(svc)}
                                  className={`flex items-center justify-between p-2.5 rounded-lg border text-xs text-left transition ${
                                    isAdded
                                      ? 'bg-teal-50 border-teal-400 text-teal-800 font-bold'
                                      : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                                  }`}
                                >
                                  <div>
                                    <span className="block font-semibold">{svc.name}</span>
                                    <span className="text-[10px] text-gray-400">{svc.turnAroundMinutes} phút</span>
                                  </div>
                                  <div className="text-right shrink-0 ml-2">
                                    <span className="block font-bold text-blue-700">{Number(svc.price).toLocaleString('vi-VN')}đ</span>
                                    {isAdded
                                      ? <span className="text-[10px] text-teal-600 font-bold">✓ Đã chọn</span>
                                      : <span className="text-[10px] text-gray-400">+ Thêm</span>}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Selected CLS basket */}
                    {selectedLabItems.length > 0 && (
                      <div className="p-4 bg-teal-50 rounded-xl border border-teal-300 space-y-3">
                        <p className="text-xs font-bold text-teal-800">Phiếu CLS sẽ chỉ định ({selectedLabItems.length} dịch vụ):</p>
                        <div className="space-y-1.5">
                          {selectedLabItems.map(({ labService }) => (
                            <div key={labService.id} className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-teal-200 text-xs">
                              <span className="font-semibold text-gray-800">{labService.name}</span>
                              <div className="flex items-center gap-2">
                                <span className="text-blue-700 font-bold">{Number(labService.price).toLocaleString('vi-VN')}đ</span>
                                <button type="button" onClick={() => handleRemoveLabItem(labService.id)} className="text-red-400 hover:text-red-600">
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-teal-800">
                            Tổng: {selectedLabItems.reduce((s, i) => s + Number(i.labService.price), 0).toLocaleString('vi-VN')}đ
                          </span>
                          <button
                            type="button"
                            onClick={handleSubmitLabOrder}
                            disabled={savingLabOrder}
                            className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition disabled:opacity-50"
                          >
                            <Send className="w-3.5 h-3.5" />
                            {savingLabOrder ? 'Đang gửi...' : 'Gửi Phiếu Chỉ Định CLS'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* E-Prescription */}
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Pill className="w-4 h-4 text-purple-600" />
                  3. Kê Đơn Thuốc Điện Tử (E-Prescription):
                </h3>

                <div className="p-4 bg-gray-50 rounded-lg space-y-3 border border-gray-200 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="sm:col-span-2">
                      <label className="block font-bold text-gray-700 mb-1">Chọn loại thuốc trong kho viện:</label>
                      <select
                        value={selectedMed?.id || ''}
                        onChange={(e) => {
                          const found = medications.find((m) => m.id === Number(e.target.value));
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
                    <Plus className="w-4 h-4" /> Thêm vào đơn thuốc
                  </button>
                </div>

                {prescriptionItems.length > 0 && (
                  <div className="border border-gray-200 rounded-lg overflow-hidden text-xs">
                    <table className="w-full text-left">
                      <thead className="bg-gray-100 text-gray-700 uppercase font-bold text-[11px]">
                        <tr>
                          <th className="p-3">Tên thuốc</th>
                          <th className="p-3">Số lượng</th>
                          <th className="p-3">Hướng dẫn sử dụng</th>
                          <th className="p-3 text-right">Xóa</th>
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

              {/* Submit */}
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
