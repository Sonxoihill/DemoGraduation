package com.example.demograduation.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {

    private String accessToken;
    private String refreshToken;
    private String tokenType;
    private String username;
    private String fullName;
    private List<String> roles;

    public AuthResponse(String accessToken, String refreshToken, String username,
                        String fullName, List<String> roles) {
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
        this.tokenType = "Bearer";
        this.username = username;
        this.fullName = fullName;
        this.roles = roles;
    }
}
