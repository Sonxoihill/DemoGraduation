package com.example.demograduation.config;

import com.example.demograduation.entity.Role;
import com.example.demograduation.entity.User;
import com.example.demograduation.enums.RoleName;
import com.example.demograduation.enums.UserStatus;
import com.example.demograduation.repository.RoleRepository;
import com.example.demograduation.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.Collections;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        initRoles();
        initAdminAccount();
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
}
