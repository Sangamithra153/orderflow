package com.orderflow.repository;

import com.orderflow.entity.Order;
import com.orderflow.entity.OrderStatus;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    Optional<Order> findByOrderReference(String orderReference);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT o FROM Order o WHERE o.id = :id")
    Optional<Order> findByIdWithLock(@Param("id") Long id);

    // Derived queries for each filter combination (portable across MySQL & H2)
    List<Order> findAllByOrderByCreatedAtDesc();

    List<Order> findByStatusOrderByCreatedAtDesc(OrderStatus status);

    List<Order> findByOrderReferenceContainingIgnoreCaseOrCustomerNameContainingIgnoreCaseOrCityContainingIgnoreCaseOrderByCreatedAtDesc(
            String ref, String customerName, String city);

    List<Order> findByStatusAndOrderReferenceContainingIgnoreCaseOrStatusAndCustomerNameContainingIgnoreCaseOrStatusAndCityContainingIgnoreCaseOrderByCreatedAtDesc(
            OrderStatus status1, String ref, OrderStatus status2, String customerName, OrderStatus status3, String city);

    // Dashboard top-10 recent orders
    @Query("SELECT o FROM Order o ORDER BY o.createdAt DESC")
    List<Order> findRecentPaged(Pageable pageable);

    default List<Order> findTop10Recent() {
        return findRecentPaged(PageRequest.of(0, 10));
    }

    long countByStatus(OrderStatus status);
}
