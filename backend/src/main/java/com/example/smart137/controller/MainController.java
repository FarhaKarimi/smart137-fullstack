package com.example.smart137.controller;

import com.example.smart137.model.Report;
import com.example.smart137.model.User;
import com.example.smart137.repository.ReportRepository;
import com.example.smart137.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class MainController {

    @Autowired private UserRepository userRepository;
    @Autowired private ReportRepository reportRepository;

    // --- Auth ---
    @PostMapping("/auth/login")
    public User login(@RequestBody User loginRequest) {
        Optional<User> user = userRepository.findById(loginRequest.getPhoneNumber());
        if (user.isPresent() && user.get().getPassword().equals(loginRequest.getPassword())) {
            user.get().setPassword(null); // don't leak password
            return user.get();
        }
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
    }

    @PostMapping("/auth/register")
    public User register(@RequestBody User newUser) {
        if (userRepository.existsById(newUser.getPhoneNumber())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "User already exists");
        }
        // default role if not sent
        if (newUser.getRole() == null) newUser.setRole(com.example.smart137.model.Role.CITIZEN);
        User saved = userRepository.save(newUser);
        saved.setPassword(null);
        return saved;
    }

    // --- Users ---
    @GetMapping("/users")
    public List<User> getAllUsers() {
        List<User> users = userRepository.findAll();
        users.forEach(u -> u.setPassword(null));
        return users;
    }

    @PutMapping("/users/{id}/password")
    public void updatePassword(@PathVariable("id") String id, @RequestBody User body) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        user.setPassword(body.getPassword());
        userRepository.save(user);
    }


    // --- Reports ---
    @GetMapping("/reports")
    public List<Report> getAllReports() {
        return reportRepository.findAll();
    }

    @PostMapping("/reports")
    public Report createReport(@RequestBody Report report) {
        if (report.getTrackingCode() == null || report.getTrackingCode().isBlank()) {
            report.setTrackingCode(UUID.randomUUID().toString().substring(0,8).toUpperCase());
        } else if (reportRepository.existsByTrackingCode(report.getTrackingCode())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Tracking code already exists");
        }
        if (report.getCreatedAt() == null) report.setCreatedAt(java.time.LocalDateTime.now());
        if (report.getStatus() == null) report.setStatus(com.example.smart137.model.ReportStatus.SUBMITTED);
        System.out.println("Incoming report userId = " + report.getUserId());
        return reportRepository.save(report);
    }

    @GetMapping("/reports/user/{userId}")
    public List<Report> getReportsByUser(@PathVariable String userId) {
        return reportRepository.findByUserId(userId);
    }


    @PutMapping("/reports/{trackingCode}")
    public Report updateReport(@PathVariable String trackingCode, @RequestBody Report updatedReport) {
        Report report = reportRepository.findByTrackingCode(trackingCode);
        if (report != null) {
            report.setStatus(updatedReport.getStatus());
            report.setAssignedUnit(updatedReport.getAssignedUnit());
            report.setRating(updatedReport.getRating());
            report.setDescription(updatedReport.getDescription());
            report.setFeedback(updatedReport.getFeedback());
            report.setAdminNotes(updatedReport.getAdminNotes());
            report.setIssueType(updatedReport.getIssueType());
            report.setLocation(updatedReport.getLocation());
            report.setImageUrl(updatedReport.getImageUrl());
            report.setUrgent(updatedReport.isUrgent());
            report.setReceiveSms(updatedReport.isReceiveSms());
            return reportRepository.save(report);
        }
        throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Report not found");
    }
}
