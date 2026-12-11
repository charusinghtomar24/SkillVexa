package com.nova.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ai_chat_history")
public class AIChatHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "chat_id")
    private Long id;


    @Column(name = "user_id", nullable = false)
    private Long userId;


    @Column(name = "user_message", nullable = false, columnDefinition = "TEXT")
    private String userMessage;


    @Column(name = "ai_response", nullable = false, columnDefinition = "TEXT")
    private String aiResponse;


    @Column(name = "created_at")
    private LocalDateTime createdAt;


    public AIChatHistory() {
    }


    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();
    }


    public Long getId() {
        return id;
    }


    public Long getUserId() {
        return userId;
    }


    public String getUserMessage() {
        return userMessage;
    }


    public String getAiResponse() {
        return aiResponse;
    }


    public LocalDateTime getCreatedAt() {
        return createdAt;
    }


    public void setUserId(Long userId) {
        this.userId = userId;
    }


    public void setUserMessage(String userMessage) {
        this.userMessage = userMessage;
    }


    public void setAiResponse(String aiResponse) {
        this.aiResponse = aiResponse;
    }
}