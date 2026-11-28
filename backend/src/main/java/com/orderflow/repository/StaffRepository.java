package com.orderflow.repository;

import com.orderflow.entity.Staff;
import com.orderflow.entity.StaffStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StaffRepository extends JpaRepository<Staff, Long> {

    Optional<Staff> findByEmail(String email);

    boolean existsByEmail(String email);

    List<Staff> findByStatusOrderByCreatedAtDesc(StaffStatus status);

    List<Staff> findAllByOrderByCreatedAtDesc();

    long countByStatus(StaffStatus status);
}
