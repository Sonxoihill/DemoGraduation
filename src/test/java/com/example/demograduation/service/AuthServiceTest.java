package com.example.demograduation.service;

import com.example.demograduation.dto.request.ChangePasswordRequest;
import com.example.demograduation.dto.request.LoginRequest;
import com.example.demograduation.dto.request.RegisterRequest;
import com.example.demograduation.dto.response.AuthResponse;
import com.example.demograduation.entity.Role;
import com.example.demograduation.entity.User;
import com.example.demograduation.enums.RoleName;
import com.example.demograduation.exception.BadRequestException;
import com.example.demograduation.repository.RoleRepository;
import com.example.demograduation.repository.UserRepository;
import com.example.demograduation.security.JwtTokenProvider;
import com.example.demograduation.service.impl.AuthServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Collections;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private RoleRepository roleRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtTokenProvider jwtTokenProvider;

    @InjectMocks
    private AuthServiceImpl authService;

    private User user;
    private Role patientRole;

    @BeforeEach
    void setUp() {
        patientRole = Role.builder().id(1).name(RoleName.ROLE_PATIENT).build();
        user = User.builder()
                .id(1L)
                .username("patient1")
                .password("encoded_pass")
                .email("patient1@example.com")
                .fullName("Nguyễn Văn A")
                .roles(Collections.singleton(patientRole))
                .build();
    }

    @Test
    @DisplayName("Đăng ký tài khoản thành công")
    void register_Success() {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("patient1");
        request.setPassword("password123");
        request.setEmail("patient1@example.com");
        request.setFullName("Nguyễn Văn A");

        when(userRepository.existsByUsername("patient1")).thenReturn(false);
        when(userRepository.existsByEmail("patient1@example.com")).thenReturn(false);
        when(roleRepository.findByName(RoleName.ROLE_PATIENT)).thenReturn(Optional.of(patientRole));
        when(passwordEncoder.encode("password123")).thenReturn("encoded_pass");
        when(userRepository.save(any(User.class))).thenReturn(user);

        Authentication auth = mock(Authentication.class);
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class))).thenReturn(auth);
        when(jwtTokenProvider.generateAccessToken(auth)).thenReturn("mock_access_token");
        when(jwtTokenProvider.generateRefreshToken(auth)).thenReturn("mock_refresh_token");

        AuthResponse response = authService.register(request);

        assertNotNull(response);
        assertEquals("mock_access_token", response.getAccessToken());
        assertEquals("mock_refresh_token", response.getRefreshToken());
        assertEquals("patient1", response.getUsername());
        verify(userRepository, times(1)).save(any(User.class));
    }

    @Test
    @DisplayName("Ném ngoại lệ khi đăng ký với username đã tồn tại")
    void register_UsernameExists_ThrowsException() {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("patient1");
        when(userRepository.existsByUsername("patient1")).thenReturn(true);

        assertThrows(BadRequestException.class, () -> {
            authService.register(request);
        });

        verify(userRepository, never()).save(any());
    }

    @Test
    @DisplayName("Đổi mật khẩu thành công khi nhập đúng mật khẩu cũ")
    void changePassword_Success() {
        ChangePasswordRequest request = new ChangePasswordRequest("old_pass", "new_pass_123");

        when(userRepository.findByUsername("patient1")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("old_pass", "encoded_pass")).thenReturn(true);
        when(passwordEncoder.encode("new_pass_123")).thenReturn("new_encoded_pass");

        authService.changePassword("patient1", request);

        assertEquals("new_encoded_pass", user.getPassword());
        verify(userRepository, times(1)).save(user);
    }

    @Test
    @DisplayName("Ném ngoại lệ khi nhập sai mật khẩu cũ")
    void changePassword_WrongOldPassword_ThrowsException() {
        ChangePasswordRequest request = new ChangePasswordRequest("wrong_pass", "new_pass_123");

        when(userRepository.findByUsername("patient1")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong_pass", "encoded_pass")).thenReturn(false);

        assertThrows(BadRequestException.class, () -> {
            authService.changePassword("patient1", request);
        });

        verify(userRepository, never()).save(any());
    }
}
