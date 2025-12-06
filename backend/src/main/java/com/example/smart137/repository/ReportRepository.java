package com.example.smart137.repository;

import com.example.smart137.model.Report;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReportRepository extends JpaRepository<Report, Long> {
    Report findByTrackingCode(String trackingCode);
    boolean existsByTrackingCode(String trackingCode);
    List<Report> findByUserId(String userId);

}
