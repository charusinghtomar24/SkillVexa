package com.nova.backend.controller;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.nova.backend.dto.NotificationPreferenceRequest;
import com.nova.backend.dto.NotificationPreferenceResponse;
import com.nova.backend.service.NotificationPreferenceService;

@RestController
@RequestMapping("/users/notification-preferences")
public class NotificationPreferenceController {

    private final NotificationPreferenceService preferenceService;

    public NotificationPreferenceController(
            NotificationPreferenceService preferenceService) {

        this.preferenceService = preferenceService;
    }

    @GetMapping
    public NotificationPreferenceResponse getPreferences(
            Authentication authentication) {

        return preferenceService.getPreferences(authentication.getName());
    }

    @PutMapping
    public NotificationPreferenceResponse savePreferences(
            Authentication authentication,
            @RequestBody NotificationPreferenceRequest request) {

        return preferenceService.savePreferences(
                authentication.getName(),
                request
        );
    }
}