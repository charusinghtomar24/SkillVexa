package com.nova.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(
    name = "notification_preferences",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_notification_preferences_user",
            columnNames = "user_id"
        )
    }
)
public class NotificationPreference {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(nullable = false)
    private boolean roadmapNotifications = true;

    @Column(nullable = false)
    private boolean interviewNotifications = true;

    @Column(nullable = false)
    private boolean platformNotifications = true;

    public NotificationPreference() {}

    public Long getId() {
        return id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public boolean isRoadmapNotifications() {
        return roadmapNotifications;
    }

    public void setRoadmapNotifications(boolean value) {
        this.roadmapNotifications = value;
    }

    public boolean isInterviewNotifications() {
        return interviewNotifications;
    }

    public void setInterviewNotifications(boolean value) {
        this.interviewNotifications = value;
    }

    public boolean isPlatformNotifications() {
        return platformNotifications;
    }

    public void setPlatformNotifications(boolean value) {
        this.platformNotifications = value;
    }
}