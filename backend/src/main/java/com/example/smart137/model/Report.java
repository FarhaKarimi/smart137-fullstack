package com.example.smart137.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "reports")
public class Report {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String trackingCode;

    private String userId;
    private String contactName;
    private String contactPhone;

    private String issueType;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(columnDefinition = "TEXT")
    private String imageUrl;

    private String location;

    @Enumerated(EnumType.STRING)
    private ReportStatus status = ReportStatus.SUBMITTED;

    private LocalDateTime createdAt = LocalDateTime.now();

    private boolean isUrgent;
    private boolean receiveSms;
    private Integer rating;
    private String feedback;

    private String assignedUnit;
    @Column(columnDefinition = "TEXT")
    private String adminNotes;
}
