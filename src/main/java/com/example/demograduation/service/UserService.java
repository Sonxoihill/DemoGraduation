package com.example.demograduation.service;

import com.example.demograduation.dto.request.CreateUserRequest;
import com.example.demograduation.dto.request.ResetPasswordRequest;
import com.example.demograduation.entity.User;

import java.util.List;
import java.util.Map;

public interface UserService {

    List<Map<String, Object>> getAllUsers();

    Map<String, Object> createUser(CreateUserRequest request);

    User toggleUserStatus(Long id);

    void resetPassword(Long id, ResetPasswordRequest request);
}
