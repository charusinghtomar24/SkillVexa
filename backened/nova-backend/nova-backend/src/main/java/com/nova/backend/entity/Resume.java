package com.nova.backend.entity;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;

import jakarta.persistence.*;

@Entity
@Table(name = "resume")
public class Resume {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "resume_id")
    private Long id;


    @Column(name = "user_id", nullable = false)
    private Long userId;


    @Column(name = "file_name", nullable = false)
    private String fileName;


    @Column(name = "file_path", nullable = false)
    private String filePath;


    @Column(name = "file_type")
    private String fileType;


    @CreationTimestamp
    @Column(name = "uploaded_at", updatable = false)
    private LocalDateTime uploadedAt;


    public Resume() {
    }


    public Long getId() {
        return id;
    }


    public Long getUserId() {
        return userId;
    }


    public String getFileName() {
        return fileName;
    }


    public String getFilePath() {
        return filePath;
    }


    public String getFileType() {
        return fileType;
    }


    public LocalDateTime getUploadedAt() {
        return uploadedAt;
    }


    public void setUserId(Long userId) {
        this.userId = userId;
    }


    public void setFileName(String fileName) {
        this.fileName = fileName;
    }


    public void setFilePath(String filePath) {
        this.filePath = filePath;
    }


    public void setFileType(String fileType) {
        this.fileType = fileType;
    }
}