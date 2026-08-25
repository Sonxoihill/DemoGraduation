package com.example.demograduation.service.impl;

import com.example.demograduation.dto.request.PatientProfileRequest;
import com.example.demograduation.entity.PatientProfile;
import com.example.demograduation.entity.User;
import com.example.demograduation.exception.BadRequestException;
import com.example.demograduation.exception.ResourceNotFoundException;
import com.example.demograduation.repository.PatientProfileRepository;
import com.example.demograduation.repository.UserRepository;
import com.example.demograduation.service.PatientProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PatientProfileServiceImpl implements PatientProfileService {

    private final PatientProfileRepository profileRepository;
    private final UserRepository userRepository;

    private static final int MAX_PROFILES_PER_USER = 5;

    @Override
    @Transactional
    public PatientProfile createProfile(Long userId, PatientProfileRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng", "id", userId));

        long currentCount = profileRepository.countByUserId(userId);
        if (currentCount >= MAX_PROFILES_PER_USER) {
            throw new BadRequestException(
                    "Bạn đã đạt giới hạn tối đa " + MAX_PROFILES_PER_USER + " hồ sơ bệnh nhân"
            );
        }

        PatientProfile profile = PatientProfile.builder()
                .user(user)
                .fullName(request.getFullName())
                .gender(request.getGender())
                .dob(request.getDob())
                .phoneNumber(request.getPhoneNumber())
                .identityCard(request.getIdentityCard())
                .relationship(request.getRelationship())
                .build();

        return profileRepository.save(profile);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PatientProfile> getProfilesByUser(Long userId) {
        return profileRepository.findByUserId(userId);
    }

    @Override
    @Transactional(readOnly = true)
    public PatientProfile getProfileById(Long profileId) {
        return profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Hồ sơ bệnh nhân", "id", profileId));
    }

    @Override
    @Transactional
    public PatientProfile updateProfile(Long profileId, Long userId, PatientProfileRequest request) {
        PatientProfile profile = getProfileById(profileId);
        if (!profile.getUser().getId().equals(userId)) {
            throw new BadRequestException("Bạn không có quyền chỉnh sửa hồ sơ này");
        }
        profile.setFullName(request.getFullName());
        profile.setGender(request.getGender());
        profile.setDob(request.getDob());
        profile.setPhoneNumber(request.getPhoneNumber());
        profile.setIdentityCard(request.getIdentityCard());
        profile.setRelationship(request.getRelationship());
        return profileRepository.save(profile);
    }

    @Override
    @Transactional
    public void deleteProfile(Long profileId, Long userId) {
        PatientProfile profile = getProfileById(profileId);
        if (!profile.getUser().getId().equals(userId)) {
            throw new BadRequestException("Bạn không có quyền xóa hồ sơ này");
        }
        profileRepository.delete(profile);
    }
}
