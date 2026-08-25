package com.example.demograduation.service;

import com.example.demograduation.dto.request.LoginRequest;
import com.example.demograduation.dto.request.RegisterRequest;
import com.example.demograduation.dto.response.AuthResponse;

public interface AuthService {

    AuthResponse register(RegisterRequest request);

    AuthResponse login(LoginRequest request);

    AuthResponse refreshToken(String refreshToken);

    void changePassword(String username, com.example.demograduation.dto.request.ChangePasswordRequest request);
}
