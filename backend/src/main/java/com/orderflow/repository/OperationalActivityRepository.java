package com.orderflow.repository;

import com.orderflow.entity.ActivityType;
import com.orderflow.entity.OperationalActivity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OperationalActivityRepository extends JpaRepository<OperationalActivity, Long> {

    List<OperationalActivity> findTop25ByOrderByCreatedAtDesc();

    long countByType(ActivityType type);
}
