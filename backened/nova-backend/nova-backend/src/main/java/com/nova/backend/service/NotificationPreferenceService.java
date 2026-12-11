package com.nova.backend.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nova.backend.dto.NotificationPreferenceRequest;
import com.nova.backend.dto.NotificationPreferenceResponse;
import com.nova.backend.entity.NotificationPreference;
import com.nova.backend.entity.User;
import com.nova.backend.repository.NotificationPreferenceRepository;
import com.nova.backend.repository.UserRepository;

@Service
public class NotificationPreferenceService {

    private final NotificationPreferenceRepository preferenceRepository;
    private final UserRepository userRepository;

    public NotificationPreferenceService(
            NotificationPreferenceRepository preferenceRepository,
            UserRepository userRepository) {

        this.preferenceRepository = preferenceRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public NotificationPreferenceResponse getPreferences(String email) {

        User user = getUser(email);

        return preferenceRepository.findByUser_Id(user.getId())
                .map(this::toResponse)
                .orElseGet(() -> new NotificationPreferenceResponse(
                        true, true, true
                ));
    }

    @Transactional
    public NotificationPreferenceResponse savePreferences(
            String email,
            NotificationPreferenceRequest request) {

        User user = getUser(email);

        NotificationPreference preferences =
                preferenceRepository.findByUser_Id(user.getId())
                        .orElseGet(() -> {
                            NotificationPreference created =
                                    new NotificationPreference();
                            created.setUser(user);
                            return created;
                        });

        preferences.setRoadmapNotifications(
                request.isRoadmapNotifications()
        );

        preferences.setInterviewNotifications(
                request.isInterviewNotifications()
        );

        preferences.setPlatformNotifications(
                request.isPlatformNotifications()
        );

        return toResponse(preferenceRepository.save(preferences));
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found."));
    }

    private NotificationPreferenceResponse toResponse(
            NotificationPreference preference) {

        return new NotificationPreferenceResponse(
                preference.isRoadmapNotifications(),
                preference.isInterviewNotifications(),
                preference.isPlatformNotifications()
        );
    }
}