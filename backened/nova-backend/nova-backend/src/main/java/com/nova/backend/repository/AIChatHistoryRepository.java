package com.nova.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.nova.backend.entity.AIChatHistory;

public interface AIChatHistoryRepository extends JpaRepository<AIChatHistory, Long> {

    List<AIChatHistory> findByUserId(Long userId);
void deleteByUserId(Long userId);
}