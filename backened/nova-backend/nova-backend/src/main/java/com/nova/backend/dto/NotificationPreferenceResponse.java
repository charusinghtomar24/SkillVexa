package com.nova.backend.dto;

public class NotificationPreferenceResponse {

    private boolean roadmapNotifications;
    private boolean interviewNotifications;
    private boolean platformNotifications;

    public NotificationPreferenceResponse(
            boolean roadmapNotifications,
            boolean interviewNotifications,
            boolean platformNotifications) {

        this.roadmapNotifications = roadmapNotifications;
        this.interviewNotifications = interviewNotifications;
        this.platformNotifications = platformNotifications;
    }

    public boolean isRoadmapNotifications() {
        return roadmapNotifications;
    }

    public boolean isInterviewNotifications() {
        return interviewNotifications;
    }

    public boolean isPlatformNotifications() {
        return platformNotifications;
    }
}