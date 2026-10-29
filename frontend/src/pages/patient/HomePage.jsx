import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';
import {
  Search,
  Stethoscope,
  Building2,
  Calendar,
  Clock,
  ChevronDown,
  ShieldCheck,
  Users,
  Sparkles,
  QrCode,
  CreditCard,
  HeartPulse,
  Star,
  Phone,
  ArrowUp,
  ClipboardList,
  Pill,
  MessageSquareQuote,
  HelpCircle,
  Zap,
  BadgeCheck,
  Timer,
  ArrowRight,
  CheckCircle2,
  Activity,
  MapPin
} from 'lucide-react';
import BookingWizard from './BookingWizard';

// Images
import heroHospitalImg from '../../assets/hero-hospital.jpg';
import doctorPortraitImg from '../../assets/doctor-portrait.jpg';
import clinicInteriorImg from '../../assets/clinic-interior.jpg';
import medicalTeamImg from '../../assets/medical-team.jpg';

/* ═══════════════════════════════════════════
   Custom Hooks
   ═══════════════════════════════════════════ */

const useScrollReveal = () => {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );
    document.querySelectorAll('.scroll-reveal').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
};

const useCountUp = (end, duration = 2000) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          let startTime = null;
          const animate = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            setCount(Math.floor(progress * end));
            if (progress < 1) requestAnimationFrame(animate);
          };
          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [end, duration]);

  return { count, ref };
};

/* ═══════════════════════════════════════════
   Static Data
   ═══════════════════════════════════════════ */

const PROCESS_STEPS = [
  {
    icon: Calendar,
    title: 'Đặt Lịch Online',
    desc: 'Chọn bác sĩ, chuyên khoa và khung giờ. Thanh toán trực tuyến tiện lợi qua VNPay.',
    color: 'from-teal-500 to-emerald-500'
  },
  {
    icon: QrCode,
    title: 'Nhận Mã QR',
    desc: 'Mã QR check-in được gửi ngay qua email. Không cần giấy tờ, không cần xếp hàng.',
    color: 'from-blue-500 to-indigo-500'
  },
  {
    icon: Stethoscope,
    title: 'Khám Bệnh',
    desc: 'Bác sĩ chuyên khoa tiếp nhận và chẩn đoán. Bệnh án điện tử tự động lưu trữ.',
    color: 'from-violet-500 to-purple-500'
  },
  {
    icon: Pill,
    title: 'Nhận Thuốc',
    desc: 'Đơn thuốc điện tử chuyển thẳng nhà thuốc. Nhận thuốc nhanh và ra về.',
    color: 'from-rose-500 to-pink-500'
  }
];

const WHY_CHOOSE = [
  {
    icon: Timer,
    title: 'Tiết Kiệm Thời Gian',
    desc: 'Đặt lịch 24/7, slot khám chính xác 15 phút. Không xếp hàng, không chờ đợi.',
    gradient: 'from-teal-500 to-cyan-500',
    bg: 'bg-teal-500/10'
  },
  {
    icon: BadgeCheck,
    title: 'Bác Sĩ Uy Tín',
    desc: 'Đội ngũ Tiến sĩ, Thạc sĩ y khoa giàu kinh nghiệm từ các bệnh viện hàng đầu.',
    gradient: 'from-blue-500 to-indigo-500',
    bg: 'bg-blue-500/10'
  },
  {
    icon: ShieldCheck,
    title: 'Bảo Mật Tuyệt Đối',
    desc: 'Hồ sơ bệnh án điện tử được mã hóa SSL 256-bit theo tiêu chuẩn quốc tế.',
    gradient: 'from-emerald-500 to-green-500',
    bg: 'bg-emerald-500/10'
  },
  {
    icon: CreditCard,
    title: 'Thanh Toán Linh Hoạt',
    desc: 'Hỗ trợ VNPay, chuyển khoản ngân hàng và thanh toán tại quầy tiếp đón.',
    gradient: 'from-amber-500 to-orange-500',
    bg: 'bg-amber-500/10'
  }
];

const TESTIMONIALS = [
  {
    name: 'Nguyễn Thị Mai',
    role: 'Bệnh nhân Khoa Nội',
    text: 'Tôi rất hài lòng với hệ thống đặt lịch online. Không phải chờ đợi lâu như trước, chỉ cần quét mã QR là vào khám ngay. Bác sĩ tận tâm và chu đáo.',
    rating: 5
  },
  {
    name: 'Trần Văn Hùng',
    role: 'Bệnh nhân Tim Mạch',
    text: 'Quy trình khám rất chuyên nghiệp, từ đặt lịch đến nhận thuốc đều nhanh gọn. Đặc biệt tính năng QR check-in giúp tiết kiệm rất nhiều thời gian.',
    rating: 5
  },
  {
    name: 'Lê Thị Hương',
    role: 'Bệnh nhân Khoa Sản',
    text: 'Lần đầu đặt lịch khám qua mạng mà thấy rất tiện lợi. Giao diện dễ sử dụng, chọn đúng bác sĩ mình muốn và giờ khám phù hợp.',
    rating: 4
  }
];

const FAQ_DATA = [
  {
    q: 'Làm thế nào để đặt lịch khám bệnh?',
    a: 'Bạn chỉ cần chọn chuyên khoa, bác sĩ, và khung giờ trên trang chủ. Đăng nhập, xác nhận thông tin và thanh toán. Mã QR check-in sẽ được gửi qua email ngay.'
  },
  {
    q: 'Tôi có thể hủy hoặc đổi lịch hẹn không?',
    a: 'Có, bạn có thể hủy tại mục "Lịch hẹn cá nhân". Hệ thống sẽ hoàn tiền tự động nếu hủy đúng quy định.'
  },
  {
    q: 'Thanh toán online có an toàn không?',
    a: 'Hoàn toàn an toàn! Hệ thống sử dụng cổng VNPay được mã hóa SSL 256-bit và đạt chuẩn bảo mật PCI DSS.'
  },
  {
    q: 'Tôi có thể đặt lịch cho người thân không?',
    a: 'Có, tính năng "Hồ sơ người thân" cho phép bạn tạo hồ sơ cho con cái, bố mẹ và đặt lịch khám thay.'
  },
  {
    q: 'Check-in bằng QR code hoạt động như thế nào?',
    a: 'Sau khi đặt lịch, mã QR gửi qua email. Đến bệnh viện, đưa QR cho quầy tiếp đón quét. Hệ thống tự động xác nhận và đưa vào hàng đợi.'
  }
];

/* ═══════════════════════════════════════════
   Main Component
   ═══════════════════════════════════════════ */

const HomePage = () => {
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [selectedDept, setSelectedDept] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [openFaq, setOpenFaq] = useState(null);

  const stat1 = useCountUp(50, 2000);
  const stat2 = useCountUp(10, 1500);
  const stat3 = useCountUp(1000, 2500);
  const stat4 = useCountUp(24, 1200);

  useScrollReveal();

  useEffect(() => {
    fetchDepartments();
    fetchDoctors();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
      );
      document.querySelectorAll('.scroll-reveal:not(.visible)').forEach((el) => observer.observe(el));
      return () => observer.disconnect();
    }, 300);
    return () => clearTimeout(timer);
  }, [doctors, departments]);

  const fetchDepartments = async () => {
    try {
      const res = await axiosClient.get('/departments');
      if (res.success) setDepartments(res.data || []);
    } catch (err) { console.error(err); }
  };

  const fetchDoctors = async (deptId = null) => {
    setLoading(true);
    try {
      const url = deptId ? `/doctors?departmentId=${deptId}` : '/doctors';
      const res = await axiosClient.get(url);
      if (res.success) setDoctors(res.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleSelectDepartment = (deptId) => {
    if (selectedDept === deptId) {
      setSelectedDept(null);
      fetchDoctors(null);
    } else {
      setSelectedDept(deptId);
      fetchDoctors(deptId);
    }

    // Đẩy thẳng xuống phần chọn bác sĩ
    setTimeout(() => {
      const docSection = document.getElementById('doctors-section');
      if (docSection) {
        docSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  const filteredDoctors = doctors.filter((doc) =>
    doc.user?.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.department?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-0 pb-0 overflow-hidden">

      {/* ════════════════════════════════════
          SECTION 1: HERO — Full-width image + overlay
         ════════════════════════════════════ */}
      <section className="relative min-h-[85vh] flex items-center">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img
            src={heroHospitalImg}
            alt="Bệnh viện Mini-HIS"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-900/70 to-slate-900/40" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 border border-white/20 rounded-full text-xs font-semibold text-teal-300 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5" /> Hệ Thống Y Tế Thông Minh Mini-HIS
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.1]">
              Chăm Sóc Sức Khỏe
              <br />
              <span className="bg-gradient-to-r from-teal-400 via-emerald-300 to-cyan-400 bg-clip-text text-transparent animate-gradient-text">
                Hiện Đại & Tận Tâm
              </span>
            </h1>

            <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-xl">
              Đặt lịch khám bệnh online, chọn bác sĩ chuyên khoa, thanh toán tiện lợi và nhận mã QR check-in nhanh chóng.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#doctors-section"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-white font-bold text-sm rounded-2xl shadow-lg shadow-teal-500/30 transition-all hover:shadow-xl hover:-translate-y-0.5"
              >
                <Calendar className="w-5 h-5" />
                Đặt Lịch Khám Ngay
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#process-section"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold text-sm rounded-2xl border border-white/20 backdrop-blur-sm transition-all"
              >
                <HelpCircle className="w-5 h-5" />
                Tìm Hiểu Thêm
              </a>
            </div>

            {/* Mini stats */}
            <div className="flex gap-6 pt-8">
              {[
                { icon: Building2, value: '10+', label: 'Chuyên khoa' },
                { icon: Users, value: '50+', label: 'Bác sĩ' },
                { icon: Activity, value: '24/7', label: 'Phục vụ' }
              ].map((s, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-sm text-teal-300 flex items-center justify-center">
                    <s.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-lg font-black text-white">{s.value}</span>
                    <span className="text-[11px] text-slate-400">{s.label}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════
          SECTION 2: QUY TRÌNH KHÁM BỆNH
         ════════════════════════════════════ */}
      <section id="process-section" className="py-20 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14 scroll-reveal">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-teal-50 text-teal-700 text-xs font-bold rounded-full border border-teal-100 mb-4">
              <ClipboardList className="w-3.5 h-3.5" /> Quy Trình Đơn Giản
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-800">
              Chỉ <span className="text-teal-600">4 Bước</span> Hoàn Tất Khám Bệnh
            </h2>
            <p className="text-slate-500 mt-3 max-w-lg mx-auto">
              Quy trình được tối ưu hoá, giúp bạn tiết kiệm tối đa thời gian chờ đợi.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {PROCESS_STEPS.map((step, idx) => (
              <div key={idx} className={`scroll-reveal stagger-${idx + 1} relative group`}>
                {/* Connector */}
                {idx < 3 && (
                  <div className="hidden lg:flex absolute top-14 -right-4 w-8 items-center z-0">
                    <div className="w-full border-t-2 border-dashed border-slate-200" />
                    <ArrowRight className="w-4 h-4 text-slate-300 shrink-0 -ml-1" />
                  </div>
                )}
                <div className="relative bg-white rounded-3xl p-7 border border-slate-100 shadow-sm hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 text-center h-full">
                  <div className="absolute -top-4 -right-2 w-9 h-9 rounded-full bg-slate-900 text-white text-xs font-black flex items-center justify-center shadow-lg z-10">
                    {idx + 1}
                  </div>
                  <div className={`w-18 h-18 mx-auto rounded-2xl bg-gradient-to-br ${step.color} text-white flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 transition-transform duration-300`} style={{width: '4.5rem', height: '4.5rem'}}>
                    <step.icon className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-2">{step.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════
          SECTION 3: CHUYÊN KHOA
         ════════════════════════════════════ */}
      <section className="py-14 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="flex items-center justify-between scroll-reveal">
            <div>
              <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <Building2 className="w-6 h-6 text-teal-600" />
                Danh Mục Chuyên Khoa
              </h2>
              <p className="text-sm text-slate-500 mt-1">Bấm chọn chuyên khoa để lọc danh sách bác sĩ</p>
            </div>
            {selectedDept && (
              <button onClick={() => handleSelectDepartment(null)} className="text-sm font-semibold text-teal-600 hover:underline">
                Xem tất cả
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 overflow-x-auto pb-3 custom-scrollbar scroll-reveal">
            {departments.map((dept) => {
              const isSelected = selectedDept === dept.id;
              return (
                <button
                  key={dept.id}
                  onClick={() => handleSelectDepartment(dept.id)}
                  className={`px-5 py-3 rounded-2xl text-sm font-bold whitespace-nowrap transition-all flex items-center gap-2 border ${isSelected
                    ? 'bg-teal-600 text-white border-teal-600 shadow-lg shadow-teal-600/20 scale-105'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-teal-300 hover:shadow-md'
                  }`}
                >
                  <Stethoscope className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-teal-600'}`} />
                  {dept.name}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════
          SECTION 4: TẠI SAO CHỌN MINI-HIS (with image)
         ════════════════════════════════════ */}
      <section className="py-20 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left: Image */}
            <div className="scroll-reveal from-left relative">
              <div className="rounded-3xl overflow-hidden shadow-2xl">
                <img
                  src={clinicInteriorImg}
                  alt="Phòng khám hiện đại Mini-HIS"
                  className="w-full h-80 lg:h-[420px] object-cover"
                />
              </div>
              {/* Floating badge */}
              <div className="absolute -bottom-4 -right-4 lg:bottom-6 lg:-right-6 bg-white rounded-2xl p-4 shadow-xl border border-slate-100 flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-500 text-white flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <span className="block text-lg font-black text-slate-800">98%</span>
                  <span className="text-xs text-slate-500">Bệnh nhân hài lòng</span>
                </div>
              </div>
            </div>

            {/* Right: Content */}
            <div className="scroll-reveal from-right space-y-6">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-teal-50 text-teal-700 text-xs font-bold rounded-full border border-teal-100">
                <Zap className="w-3.5 h-3.5" /> Lợi Ích Vượt Trội
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-800 leading-tight">
                Tại Sao Chọn
                <span className="text-teal-600"> Mini-HIS</span>?
              </h2>
              <p className="text-slate-500 leading-relaxed">
                Hệ thống y tế thông minh giúp bạn tiếp cận dịch vụ khám chữa bệnh chất lượng cao một cách dễ dàng nhất.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {WHY_CHOOSE.map((item, idx) => (
                  <div key={idx} className={`scroll-reveal stagger-${idx + 1} flex items-start gap-3 p-4 rounded-2xl border border-slate-100 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 bg-white`}>
                    <div className={`w-11 h-11 rounded-xl ${item.bg} flex items-center justify-center shrink-0`}>
                      <item.icon className={`w-5 h-5 bg-gradient-to-br ${item.gradient} bg-clip-text`} style={{color: 'currentColor'}} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">{item.title}</h4>
                      <p className="text-xs text-slate-500 leading-relaxed mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════
          SECTION 5: ĐỘI NGŨ BÁC SĨ
         ════════════════════════════════════ */}
      <section id="doctors-section" className="py-20 bg-slate-50 scroll-mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 scroll-reveal">
            <div>
              <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-50 text-blue-700 text-xs font-bold rounded-full border border-blue-100 mb-3">
                <Stethoscope className="w-3.5 h-3.5" /> Bác Sĩ Chuyên Khoa
              </span>
              <h2 className="text-3xl font-black text-slate-800">
                Đội Ngũ Bác Sĩ Uy Tín
              </h2>
              <p className="text-sm text-slate-500 mt-1">Lựa chọn bác sĩ phù hợp và đặt lịch khám ngay</p>
              {selectedDept && (
                <div className="flex items-center gap-2 mt-3">
                  <span className="text-xs text-slate-500 font-medium">Đang lọc theo chuyên khoa:</span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-teal-100 text-teal-800 text-xs font-bold rounded-full shadow-xs">
                    {departments.find((d) => d.id === selectedDept)?.name || 'Chuyên khoa'}
                    <button
                      type="button"
                      onClick={() => handleSelectDepartment(null)}
                      className="hover:bg-teal-200 rounded-full w-4 h-4 flex items-center justify-center text-teal-800 font-black ml-0.5 transition"
                      title="Bỏ lọc chuyên khoa"
                    >
                      ×
                    </button>
                  </span>
                </div>
              )}
            </div>

            <div className="relative max-w-sm w-full">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
              <input
                type="text"
                placeholder="Tìm tên bác sĩ, chuyên khoa..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500 shadow-sm"
              />
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-72 bg-white rounded-3xl animate-pulse border border-slate-100" />
              ))}
            </div>
          ) : filteredDoctors.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-200">
              <Stethoscope className="w-16 h-16 text-slate-200 mx-auto mb-4" />
              <p className="text-slate-700 text-base font-bold">Không tìm thấy bác sĩ phù hợp</p>
              <p className="text-slate-400 text-sm mt-1">Vui lòng thử chọn chuyên khoa hoặc từ khóa khác</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDoctors.map((doc, idx) => (
                <div
                  key={doc.id}
                  className={`scroll-reveal stagger-${(idx % 6) + 1} bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 flex flex-col group overflow-hidden`}
                >
                  {/* Card top gradient bar */}
                  <div className="h-1.5 bg-gradient-to-r from-teal-500 via-emerald-500 to-cyan-500" />

                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-start gap-4 mb-5">
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 text-white flex items-center justify-center font-bold text-2xl shadow-lg shrink-0 group-hover:scale-105 transition-transform">
                        {doc.user?.fullName?.split(' ').pop()?.charAt(0) || 'BS'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="inline-block px-2.5 py-0.5 bg-teal-50 text-teal-700 text-[10px] font-bold rounded-md mb-1.5 border border-teal-100">
                          {doc.title || 'Bác Sĩ CK'}
                        </span>
                        <h3 className="text-lg font-bold text-slate-800 group-hover:text-teal-600 transition truncate">
                          {doc.user?.fullName}
                        </h3>
                        <p className="text-xs text-slate-500 font-medium flex items-center gap-1 mt-0.5">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          {doc.department?.name}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 bg-gradient-to-r from-slate-50 to-teal-50/30 rounded-2xl space-y-2 mb-6 flex-1">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-slate-500">Phí khám:</span>
                        <span className="font-extrabold text-teal-700 text-base">
                          {Number(doc.consultationFee).toLocaleString('vi-VN')} đ
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500">Thời gian:</span>
                        <span className="font-semibold text-slate-700 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> 15 phút / Slot
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => setSelectedDoctor(doc)}
                      className="w-full py-3 bg-slate-900 hover:bg-teal-600 text-white font-bold text-sm rounded-2xl flex items-center justify-center gap-2 transition-all shadow-md group-hover:shadow-teal-500/20"
                    >
                      <Calendar className="w-4 h-4" />
                      Đặt Lịch Khám
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ════════════════════════════════════
          SECTION 6: THỐNG KÊ NỔI BẬT (with team image)
         ════════════════════════════════════ */}
      <section className="relative py-24 overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img src={medicalTeamImg} alt="Đội ngũ y tế" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/95 via-teal-900/90 to-slate-900/95" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-14 scroll-reveal">
            <h2 className="text-3xl sm:text-4xl font-black text-white">Con Số Ấn Tượng</h2>
            <p className="text-teal-200 mt-3 text-base">Hệ thống Mini-HIS không ngừng phát triển và phục vụ cộng đồng</p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { ref: stat1.ref, count: stat1.count, suffix: '+', label: 'Bác Sĩ Chuyên Khoa', icon: Stethoscope },
              { ref: stat2.ref, count: stat2.count, suffix: '+', label: 'Chuyên Khoa Đa Dạng', icon: Building2 },
              { ref: stat3.ref, count: stat3.count, suffix: '+', label: 'Bệnh Nhân Tin Tưởng', icon: Users },
              { ref: stat4.ref, count: stat4.count, suffix: '/7', label: 'Phục Vụ Liên Tục', icon: Clock }
            ].map((stat, idx) => (
              <div key={idx} ref={stat.ref} className="text-center scroll-reveal from-scale group">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mb-4 border border-white/10 group-hover:bg-white/20 transition">
                  <stat.icon className="w-7 h-7 text-teal-300" />
                </div>
                <div className="text-5xl sm:text-6xl font-black text-white tabular-nums">
                  {stat.count}{stat.suffix}
                </div>
                <div className="text-sm text-teal-200 font-medium mt-2">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════
          SECTION 7: Ý KIẾN BỆNH NHÂN
         ════════════════════════════════════ */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14 scroll-reveal">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-amber-50 text-amber-700 text-xs font-bold rounded-full border border-amber-100 mb-4">
              <MessageSquareQuote className="w-3.5 h-3.5" /> Phản Hồi Thực Tế
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-800">
              Bệnh Nhân Nói Gì Về <span className="text-teal-600">Mini-HIS</span>?
            </h2>
            <p className="text-slate-500 mt-3 max-w-lg mx-auto">
              Những phản hồi chân thực từ bệnh nhân đã sử dụng dịch vụ
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TESTIMONIALS.map((t, idx) => (
              <div key={idx} className={`scroll-reveal stagger-${idx + 1} bg-white rounded-3xl p-7 border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 relative group`}>
                <div className="absolute -top-4 left-7 w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-500 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                  <MessageSquareQuote className="w-5 h-5" />
                </div>

                <div className="pt-5">
                  <div className="flex gap-0.5 mb-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`w-4.5 h-4.5 ${i < t.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200'}`} />
                    ))}
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed mb-5">
                    "{t.text}"
                  </p>

                  <div className="flex items-center gap-3 pt-5 border-t border-slate-100">
                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-teal-500 to-emerald-500 text-white flex items-center justify-center font-bold text-sm shadow-md">
                      {t.name.split(' ').pop()?.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">{t.name}</h4>
                      <p className="text-xs text-slate-500">{t.role}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════
          SECTION 8: CTA — with doctor portrait
         ════════════════════════════════════ */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src={heroHospitalImg} alt="Bệnh viện" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/95 via-teal-900/85 to-slate-900/90" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="scroll-reveal from-left space-y-6">
              <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight">
                Sức Khỏe Của Bạn Là
                <br />
                <span className="bg-gradient-to-r from-teal-400 to-emerald-300 bg-clip-text text-transparent">Ưu Tiên Hàng Đầu</span>
              </h2>
              <p className="text-slate-300 text-base leading-relaxed max-w-lg">
                Đừng chần chừ, hãy đặt lịch khám ngay hôm nay. Đội ngũ bác sĩ chuyên khoa luôn sẵn sàng chăm sóc sức khỏe cho bạn và gia đình.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <a
                  href="#doctors-section"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-white font-bold text-sm rounded-2xl shadow-xl shadow-teal-500/30 transition-all hover:-translate-y-0.5"
                >
                  <Calendar className="w-5 h-5" />
                  Đặt Lịch Khám Ngay
                </a>
                <a
                  href="tel:19008888"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/10 hover:bg-white/20 text-white font-bold text-sm rounded-2xl border border-white/20 backdrop-blur-sm transition-all"
                >
                  <Phone className="w-5 h-5" />
                  Hotline: 1900 - 8888
                </a>
              </div>

              <div className="flex items-center gap-4 pt-4">
                <div className="flex -space-x-3">
                  {['M', 'H', 'L', 'T'].map((char, i) => (
                    <div key={i} className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-500 to-emerald-500 text-white flex items-center justify-center text-xs font-bold border-2 border-white/20 shadow-md">
                      {char}
                    </div>
                  ))}
                </div>
                <div>
                  <span className="block text-sm font-bold text-white">1000+ Bệnh nhân</span>
                  <span className="text-xs text-teal-300">đã tin tưởng sử dụng Mini-HIS</span>
                </div>
              </div>
            </div>

            {/* Doctor portrait */}
            <div className="scroll-reveal from-right hidden lg:block">
              <div className="relative">
                <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white/10">
                  <img src={doctorPortraitImg} alt="Bác sĩ Mini-HIS" className="w-full h-[480px] object-cover object-top" />
                </div>
                <div className="absolute -bottom-4 -left-4 bg-white rounded-2xl p-4 shadow-xl flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white flex items-center justify-center">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="block text-sm font-bold text-slate-800">Phòng Khám Đa Khoa</span>
                    <span className="text-xs text-slate-500">Bệnh viện Mini-HIS</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════
          SECTION 9: FAQ ACCORDION
         ════════════════════════════════════ */}
      <section className="py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14 scroll-reveal">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-50 text-blue-700 text-xs font-bold rounded-full border border-blue-100 mb-4">
              <HelpCircle className="w-3.5 h-3.5" /> Hỗ Trợ
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-800">
              Câu Hỏi <span className="text-teal-600">Thường Gặp</span>
            </h2>
            <p className="text-slate-500 mt-3">
              Giải đáp nhanh những thắc mắc phổ biến của bệnh nhân
            </p>
          </div>

          <div className="space-y-3">
            {FAQ_DATA.map((faq, idx) => (
              <div
                key={idx}
                className={`border rounded-2xl overflow-hidden transition-all duration-300 ${openFaq === idx
                  ? 'shadow-lg border-teal-200 bg-teal-50/40 ring-1 ring-teal-200'
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full flex items-center justify-between p-5 sm:p-6 text-left cursor-pointer"
                >
                  <span className="text-sm font-bold text-slate-800 pr-4 flex items-center gap-3">
                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 transition-all ${openFaq === idx ? 'bg-teal-600 text-white shadow-md' : 'bg-slate-100 text-slate-500'}`}>
                      {idx + 1}
                    </span>
                    {faq.q}
                  </span>
                  <ChevronDown className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-300 ${openFaq === idx ? 'rotate-180 text-teal-600' : ''}`} />
                </button>
                <div className={`accordion-content ${openFaq === idx ? 'open' : ''}`}>
                  <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-0">
                    <p className="text-sm text-slate-600 leading-relaxed pl-11">{faq.a}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Scroll to Top */}
      <ScrollToTopButton />

      {/* Booking Wizard Modal */}
      {selectedDoctor && (
        <BookingWizard doctor={selectedDoctor} onClose={() => setSelectedDoctor(null)} />
      )}
    </div>
  );
};

/* ═══════════════════════════════════════════
   Scroll-to-Top Floating Button
   ═══════════════════════════════════════════ */
const ScrollToTopButton = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => setVisible(window.scrollY > 600);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="fixed bottom-6 right-6 z-40 w-12 h-12 bg-teal-600 hover:bg-teal-700 text-white rounded-2xl shadow-xl shadow-teal-600/30 flex items-center justify-center transition-all hover:scale-110 hover:-translate-y-1"
      title="Lên đầu trang"
    >
      <ArrowUp className="w-5 h-5" />
    </button>
  );
};

export default HomePage;
