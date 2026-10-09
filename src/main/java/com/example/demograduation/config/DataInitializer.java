package com.example.demograduation.config;

import com.example.demograduation.entity.*;
import com.example.demograduation.enums.RoleName;
import com.example.demograduation.enums.UserStatus;
import com.example.demograduation.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.Collections;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final DoctorRepository doctorRepository;
    private final Icd10DiseaseRepository icd10DiseaseRepository;
    private final MedicationRepository medicationRepository;
    private final PaymentConfigRepository paymentConfigRepository;
    private final LabServiceRepository labServiceRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        initRoles();
        initAdminAccount();
        initStaffAccounts(); // Tạo tài khoản nhân viên (tiếp tân, dược sĩ, KTV) — luôn chạy
        initDepartments();
        initDoctors();
        initIcd10Diseases();
        initMedications();
        initPaymentConfig();
        initLabServices();
    }

    private void initPaymentConfig() {
        if (paymentConfigRepository.count() == 0) {
            paymentConfigRepository.save(PaymentConfig.builder()
                    .bankId("MB")
                    .bankName("Ngân hàng TMCP Quân Đội (MB Bank)")
                    .accountNo("0388888888")
                    .accountName("BV DAKHOA MINI-HIS")
                    .template("compact2")
                    .transferSyntax("KHAM")
                    .build());
            log.info("Đã khởi tạo cấu hình thanh toán VietQR mặc định");
        }
    }

    private void initRoles() {
        Arrays.stream(RoleName.values()).forEach(roleName -> {
            if (roleRepository.findByName(roleName).isEmpty()) {
                roleRepository.save(Role.builder().name(roleName).build());
                log.info("Đã khởi tạo vai trò: {}", roleName);
            }
        });
    }

    private void initAdminAccount() {
        if (userRepository.findByUsername("admin").isEmpty()) {
            Role adminRole = roleRepository.findByName(RoleName.ROLE_ADMIN)
                    .orElseThrow(() -> new RuntimeException("Chưa khởi tạo vai trò ADMIN"));

            User admin = User.builder()
                    .username("admin")
                    .password(passwordEncoder.encode("admin123"))
                    .email("admin@hospital.com")
                    .fullName("Quản trị viên hệ thống")
                    .status(UserStatus.ACTIVE)
                    .roles(Collections.singleton(adminRole))
                    .build();

            userRepository.save(admin);
            log.info("Đã tạo tài khoản Admin mặc định (admin / admin123)");
        }
    }

    private void initDepartments() {
        if (departmentRepository.count() > 0) return;

        String[][] departments = {
                {"Nội khoa", "Khám và điều trị các bệnh nội tạng"},
                {"Ngoại khoa", "Phẫu thuật và can thiệp ngoại khoa"},
                {"Tim mạch", "Chẩn đoán và điều trị bệnh tim mạch"},
                {"Thần kinh", "Khám và điều trị bệnh thần kinh"},
                {"Da liễu", "Điều trị các bệnh về da"},
                {"Tai - Mũi - Họng", "Khám và điều trị bệnh Tai Mũi Họng"},
                {"Mắt", "Khám và điều trị bệnh về mắt"},
                {"Nhi khoa", "Khám và điều trị bệnh trẻ em"},
                {"Sản phụ khoa", "Khám và điều trị bệnh phụ nữ, thai sản"},
                {"Răng - Hàm - Mặt", "Khám và điều trị bệnh răng hàm mặt"}
        };

        for (String[] dept : departments) {
            departmentRepository.save(Department.builder()
                    .name(dept[0])
                    .description(dept[1])
                    .build());
        }
        log.info("Đã khởi tạo {} chuyên khoa", departments.length);
    }

    private void initStaffAccounts() {
        // Tạo tài khoản tiếp tân
        if (userRepository.findByUsername("reception01").isEmpty()) {
            Role receptionRole = roleRepository.findByName(RoleName.ROLE_RECEPTIONIST)
                    .orElseThrow(() -> new RuntimeException("Chưa khởi tạo vai trò RECEPTIONIST"));
            User receptionist = User.builder()
                    .username("reception01")
                    .password(passwordEncoder.encode("123456"))
                    .email("reception01@hospital.com")
                    .fullName("Nguyễn Thị Tiếp Tân")
                    .status(UserStatus.ACTIVE)
                    .roles(Collections.singleton(receptionRole))
                    .build();
            userRepository.save(receptionist);
            log.info("Đã tạo tài khoản Tiếp tân (reception01 / 123456)");
        }

        // Tạo tài khoản dược sĩ
        if (userRepository.findByUsername("pharmacist01").isEmpty()) {
            Role pharmacistRole = roleRepository.findByName(RoleName.ROLE_PHARMACIST)
                    .orElseThrow(() -> new RuntimeException("Chưa khởi tạo vai trò PHARMACIST"));
            User pharmacist = User.builder()
                    .username("pharmacist01")
                    .password(passwordEncoder.encode("123456"))
                    .email("pharmacist01@hospital.com")
                    .fullName("Trần Văn Dược Sĩ")
                    .status(UserStatus.ACTIVE)
                    .roles(Collections.singleton(pharmacistRole))
                    .build();
            userRepository.save(pharmacist);
            log.info("Đã tạo tài khoản Dược sĩ (pharmacist01 / 123456)");
        }

        // Tạo tài khoản kỹ thuật viên xét nghiệm (KTV Cận lâm sàng)
        if (userRepository.findByUsername("lab01").isEmpty()) {
            Role labRole = roleRepository.findByName(RoleName.ROLE_LAB_TECHNICIAN)
                    .orElseThrow(() -> new RuntimeException("Chưa khởi tạo vai trò LAB_TECHNICIAN"));
            User labTech = User.builder()
                    .username("lab01")
                    .password(passwordEncoder.encode("123456"))
                    .email("lab01@hospital.com")
                    .fullName("KTV. Lê Văn Xét Nghiệm")
                    .status(UserStatus.ACTIVE)
                    .roles(Collections.singleton(labRole))
                    .build();
            userRepository.save(labTech);
            log.info("Đã tạo tài khoản Kỹ thuật viên Xét nghiệm (lab01 / 123456)");
        }
    }

    private void initDoctors() {
        if (doctorRepository.count() > 0) return;

        Role doctorRole = roleRepository.findByName(RoleName.ROLE_DOCTOR)
                .orElseThrow(() -> new RuntimeException("Chưa khởi tạo vai trò DOCTOR"));

        // Tạo bác sĩ mẫu
        String[][] doctorData = {
                {"doctor01", "bs.nguyen@hospital.com", "BS. Nguyễn Văn An", "Tiến sĩ Y khoa", "1", "300000"},
                {"doctor02", "bs.tran@hospital.com", "BS. Trần Thị Bình", "Thạc sĩ Y khoa", "1", "250000"},
                {"doctor03", "bs.le@hospital.com", "BS. Lê Hoàng Cường", "BS CK1", "3", "350000"},
                {"doctor04", "bs.pham@hospital.com", "BS. Phạm Minh Đức", "Tiến sĩ Y khoa", "4", "400000"},
                {"doctor05", "bs.vo@hospital.com", "BS. Võ Thị Hoa", "BS CK2", "8", "280000"},
        };

        for (String[] data : doctorData) {
            if (userRepository.findByUsername(data[0]).isPresent()) continue;

            User doctorUser = User.builder()
                    .username(data[0])
                    .password(passwordEncoder.encode("123456"))
                    .email(data[1])
                    .fullName(data[2])
                    .status(UserStatus.ACTIVE)
                    .roles(Collections.singleton(doctorRole))
                    .build();
            doctorUser = userRepository.save(doctorUser);

            Department dept = departmentRepository.findById(Integer.parseInt(data[4])).orElse(null);
            if (dept != null) {
                doctorRepository.save(Doctor.builder()
                        .user(doctorUser)
                        .department(dept)
                        .title(data[3])
                        .consultationFee(new BigDecimal(data[5]))
                        .build());
            }
        }
        log.info("Đã tạo {} bác sĩ mẫu", doctorData.length);
    }

    private void initIcd10Diseases() {
        if (icd10DiseaseRepository.count() > 0) return;

        String[][] diseases = {
                {"J00", "Acute nasopharyngitis", "Viêm mũi họng cấp (Cảm lạnh)"},
                {"J06.9", "Acute upper respiratory infection", "Nhiễm trùng đường hô hấp trên cấp"},
                {"J18.9", "Pneumonia, unspecified", "Viêm phổi, không xác định"},
                {"K29", "Gastritis and duodenitis", "Viêm dạ dày và tá tràng"},
                {"K21", "Gastro-oesophageal reflux disease", "Trào ngược dạ dày thực quản"},
                {"I10", "Essential hypertension", "Tăng huyết áp nguyên phát"},
                {"E11", "Type 2 diabetes mellitus", "Đái tháo đường típ 2"},
                {"M54.5", "Low back pain", "Đau lưng dưới"},
                {"N39.0", "Urinary tract infection", "Nhiễm trùng đường tiết niệu"},
                {"L30.9", "Dermatitis, unspecified", "Viêm da, không xác định"},
                {"H10.9", "Conjunctivitis, unspecified", "Viêm kết mạc, không xác định"},
                {"B34.9", "Viral infection, unspecified", "Nhiễm virus, không xác định"},
                {"R50.9", "Fever, unspecified", "Sốt, không xác định"},
                {"R51", "Headache", "Đau đầu"},
                {"G43", "Migraine", "Đau nửa đầu"},
                {"J45", "Asthma", "Hen suyễn"},
                {"A09", "Infectious gastroenteritis", "Viêm dạ dày ruột nhiễm trùng"},
                {"K35", "Acute appendicitis", "Viêm ruột thừa cấp"},
                {"I25", "Chronic ischaemic heart disease", "Bệnh tim thiếu máu cục bộ mạn tính"},
                {"F41.1", "Generalized anxiety disorder", "Rối loạn lo âu lan tỏa"},
        };

        for (String[] disease : diseases) {
            icd10DiseaseRepository.save(Icd10Disease.builder()
                    .code(disease[0])
                    .name(disease[1])
                    .nameVi(disease[2])
                    .build());
        }
        log.info("Đã khởi tạo {} mã bệnh ICD-10", diseases.length);
    }

    private void initMedications() {
        if (medicationRepository.count() > 0) return;

        Object[][] meds = {
                {"Paracetamol 500mg", "Paracetamol", "Viên", 1000, 100, "5000", "A1-01"},
                {"Amoxicillin 500mg", "Amoxicillin", "Viên", 500, 50, "3000", "A1-02"},
                {"Omeprazole 20mg", "Omeprazole", "Viên", 800, 80, "4500", "A2-01"},
                {"Metformin 500mg", "Metformin", "Viên", 600, 60, "2500", "A2-02"},
                {"Amlodipine 5mg", "Amlodipine", "Viên", 400, 40, "3500", "A3-01"},
                {"Cetirizine 10mg", "Cetirizine", "Viên", 700, 70, "2000", "A3-02"},
                {"Ibuprofen 400mg", "Ibuprofen", "Viên", 900, 90, "3000", "B1-01"},
                {"Vitamin C 500mg", "Ascorbic acid", "Viên", 1500, 150, "1500", "B1-02"},
                {"Dexamethasone 0.5mg", "Dexamethasone", "Viên", 300, 30, "2000", "B2-01"},
                {"Loperamide 2mg", "Loperamide", "Viên", 400, 40, "2500", "B2-02"},
                {"Salbutamol 2mg", "Salbutamol", "Viên", 350, 35, "3000", "C1-01"},
                {"Diazepam 5mg", "Diazepam", "Viên", 200, 20, "4000", "C1-02"},
        };

        for (Object[] med : meds) {
            medicationRepository.save(Medication.builder()
                    .name((String) med[0])
                    .activeIngredient((String) med[1])
                    .unit((String) med[2])
                    .stockQuantity((Integer) med[3])
                    .minThreshold((Integer) med[4])
                    .price(new BigDecimal((String) med[5]))
                    .expirationDate(LocalDate.now().plusMonths(12))
                    .shelfLocation((String) med[6])
                    .build());
        }
        log.info("Đã khởi tạo {} loại thuốc trong kho", meds.length);
    }

    private void initLabServices() {
        if (labServiceRepository.count() > 0) return;

        Object[][] services = {
                {"Xét nghiệm công thức máu (CBC)", "XET_NGHIEM", "Đếm tế bào máu toàn bộ", "150000", 30},
                {"Xét nghiệm đường huyết", "XET_NGHIEM", "Đo nồng độ glucose trong máu", "80000", 20},
                {"Xét nghiệm chức năng gan (ALT, AST)", "XET_NGHIEM", "Đánh giá chức năng gan", "200000", 45},
                {"Xét nghiệm chức năng thận (Creatinin, Ure)", "XET_NGHIEM", "Đánh giá chức năng thận", "180000", 45},
                {"Xét nghiệm mỡ máu (Cholesterol, Triglyceride)", "XET_NGHIEM", "Bộ xét nghiệm lipid máu", "250000", 60},
                {"Xét nghiệm nước tiểu tổng quát", "XET_NGHIEM", "Phân tích nước tiểu 10 thông số", "100000", 20},
                {"Xét nghiệm HbA1c", "XET_NGHIEM", "Đánh giá đường huyết trung bình 3 tháng", "200000", 60},
                {"Siêu âm ổ bụng tổng quát", "SIEU_AM", "Siêu âm gan, mật, tụy, lách, thận", "300000", 30},
                {"Siêu âm tuyến giáp", "SIEU_AM", "Đánh giá hình thái tuyến giáp", "250000", 20},
                {"Siêu âm tim", "SIEU_AM", "Đánh giá chức năng và cấu trúc tim", "400000", 30},
                {"X-quang ngực thẳng", "X_QUANG", "Chụp phổi tầm soát", "200000", 15},
                {"X-quang cột sống", "X_QUANG", "Chụp cột sống thắt lưng", "250000", 15},
                {"Điện tâm đồ (ECG)", "DIEN_TIM", "Ghi điện tim 12 chuyển đạo", "150000", 15},
                {"Nội soi dạ dày", "NOI_SOI", "Nội soi thực quản - dạ dày - tá tràng", "800000", 30},
                {"Nội soi đại tràng", "NOI_SOI", "Nội soi toàn bộ đại tràng", "1200000", 45},
        };

        for (Object[] svc : services) {
            labServiceRepository.save(LabService.builder()
                    .name((String) svc[0])
                    .category((String) svc[1])
                    .description((String) svc[2])
                    .price(new java.math.BigDecimal((String) svc[3]))
                    .turnAroundMinutes((Integer) svc[4])
                    .isActive(true)
                    .build());
        }
        log.info("Đã khởi tạo {} dịch vụ cận lâm sàng", services.length);
    }
}
