package com.orderflow.controller;

import com.orderflow.dto.LoginRequest;
import com.orderflow.dto.LoginResponse;
import com.orderflow.dto.RegisterStaffRequest;
import com.orderflow.dto.StaffResponse;
import com.orderflow.entity.Staff;
import com.orderflow.entity.StaffStatus;
import com.orderflow.repository.StaffRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Slf4j
public class AuthController {

    private final StaffRepository staffRepository;

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterStaffRequest request) {
        String email = request.email().trim().toLowerCase();

        if (staffRepository.existsByEmail(email)) {
            return ResponseEntity.badRequest().body(Map.of(
                    "message", "A staff account with this email already exists."
            ));
        }

        Staff newStaff = Staff.builder()
                .name(request.name().trim())
                .email(email)
                .password(request.password())
                .role(request.role())
                .storeLocation(request.storeLocation())
                .status(StaffStatus.PENDING_APPROVAL)
                .build();

        newStaff = staffRepository.save(newStaff);
        log.info("New staff registered (pending approval): {} ({})", newStaff.getName(), newStaff.getEmail());

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Registration submitted successfully! Your account is pending approval by the Store Manager.",
                "staff", StaffResponse.from(newStaff)
        ));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        String email = request.email().trim().toLowerCase();
        String password = request.password();

        Optional<Staff> staffOpt = staffRepository.findByEmail(email);

        if (staffOpt.isPresent()) {
            Staff staff = staffOpt.get();

            // Verify password
            if (!staff.getPassword().equals(password)) {
                return ResponseEntity.badRequest().body(Map.of(
                        "message", "Invalid email or password."
                ));
            }

            // Check approval status
            if (staff.getStatus() == StaffStatus.PENDING_APPROVAL) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(
                        "status", "PENDING_APPROVAL",
                        "message", "Your account is pending approval by the Store Manager. You will be able to sign in once approved."
                ));
            }

            if (staff.getStatus() == StaffStatus.REJECTED) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(
                        "status", "REJECTED",
                        "message", "Your staff registration request was declined by the Store Manager."
                ));
            }

            // Staff is APPROVED
            log.info("Staff logged in: {} | Role: {}", staff.getName(), staff.getRole());
            return ResponseEntity.ok(new LoginResponse(
                    staff.getId(),
                    staff.getName(),
                    staff.getEmail(),
                    staff.getRole(),
                    staff.getStoreLocation(),
                    UUID.randomUUID().toString()
            ));
        }

        return ResponseEntity.badRequest().body(Map.of(
                "message", "Staff account not found. Please register or check your credentials."
        ));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        return ResponseEntity.ok(new LoginResponse(
                1L, "Aarav Patel", "staff@orderflow.com", "STORE_OPERATIONS", "Mumbai Flagship", "token-active"
        ));
    }
}
