package com.nova.backend.dto;

public class NotificationPreferenceRequest {

    private boolean roadmapNotifications;
    private boolean interviewNotifications;
    private boolean platformNotifications;

    public boolean isRoadmapNotifications() {
        return roadmapNotifications;
    }

    public void setRoadmapNotifications(boolean roadmapNotifications) {
        this.roadmapNotifications = roadmapNotifications;
    }

    public boolean isInterviewNotifications() {
        return interviewNotifications;
    }

    public void setInterviewNotifications(boolean interviewNotifications) {
        this.interviewNotifications = interviewNotifications;
    }

    public boolean isPlatformNotifications() {
        return platformNotifications;
    }

    public void setPlatformNotifications(boolean platformNotifications) {
        this.platformNotifications = platformNotifications;
    }
}