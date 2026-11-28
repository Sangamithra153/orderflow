package com.orderflow.controller;

import com.orderflow.dto.StaffResponse;
import com.orderflow.entity.Staff;
import com.orderflow.entity.StaffStatus;
import com.orderflow.exception.ResourceNotFoundException;
import com.orderflow.repository.StaffRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/staff")
@RequiredArgsConstructor
@Slf4j
public class StaffController {

    private final StaffRepository staffRepository;

    @GetMapping
    public ResponseEntity<List<StaffResponse>> getAllStaff(@RequestParam(required = false) String status) {
        List<Staff> staffList;
        if (status != null && !status.isBlank()) {
            try {
                StaffStatus staffStatus = StaffStatus.valueOf(status.toUpperCase());
                staffList = staffRepository.findByStatusOrderByCreatedAtDesc(staffStatus);
            } catch (IllegalArgumentException e) {
                staffList = staffRepository.findAllByOrderByCreatedAtDesc();
            }
        } else {
            staffList = staffRepository.findAllByOrderByCreatedAtDesc();
        }

        List<StaffResponse> response = staffList.stream().map(StaffResponse::from).toList();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/pending-count")
    public ResponseEntity<Map<String, Long>> getPendingCount() {
        long count = staffRepository.countByStatus(StaffStatus.PENDING_APPROVAL);
        return ResponseEntity.ok(Map.of("pendingCount", count));
    }

    @PatchMapping("/{id}/approve")
    public ResponseEntity<StaffResponse> approveStaff(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body) {
        Staff staff = staffRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Staff member not found with ID: " + id));

        String managerName = (body != null && body.containsKey("managerName"))
                ? body.get("managerName")
                : "Store Manager";

        staff.setStatus(StaffStatus.APPROVED);
        staff.setApprovedAt(LocalDateTime.now());
        staff.setApprovedBy(managerName);

        Staff updated = staffRepository.save(staff);
        log.info("Staff member {} approved by {}", staff.getName(), managerName);

        return ResponseEntity.ok(StaffResponse.from(updated));
    }

    @PatchMapping("/{id}/reject")
    public ResponseEntity<StaffResponse> rejectStaff(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body) {
        Staff staff = staffRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Staff member not found with ID: " + id));

        String managerName = (body != null && body.containsKey("managerName"))
                ? body.get("managerName")
                : "Store Manager";

        staff.setStatus(StaffStatus.REJECTED);
        staff.setApprovedAt(LocalDateTime.now());
        staff.setApprovedBy(managerName);

        Staff updated = staffRepository.save(staff);
        log.info("Staff member {} rejected by {}", staff.getName(), managerName);

        return ResponseEntity.ok(StaffResponse.from(updated));
    }
}
