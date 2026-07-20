package com.example.demograduation.service;

import com.example.demograduation.dto.request.PatientProfileRequest;
import com.example.demograduation.entity.PatientProfile;

import java.util.List;

public interface PatientProfileService {

    PatientProfile createProfile(Long userId, PatientProfileRequest request);

    List<PatientProfile> getProfilesByUser(Long userId);

    PatientProfile getProfileById(Long profileId);

    PatientProfile updateProfile(Long profileId, PatientProfileRequest request);

    void deleteProfile(Long profileId);
}
