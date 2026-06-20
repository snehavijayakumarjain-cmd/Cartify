package com.demo.repo;

import com.demo.entity.Order;
import com.demo.entity.OrderStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Integer> {

    // ================= RAZORPAY LOOKUP =================
    Optional<Order> findByOrderId(String orderId);

    // ================= STATUS FILTER =================
    List<Order> findAllByStatus(OrderStatus status);

    // ================= DAILY REPORT =================
    @Query("""
        SELECT o FROM Order o
        WHERE FUNCTION('DATE', o.createdAt) = FUNCTION('DATE', :date)
        AND o.status = :status
    """)
    List<Order> findSuccessfulOrdersByDate(
            @Param("date") LocalDateTime date,
            @Param("status") OrderStatus status
    );

    // ================= MONTHLY REPORT =================
    @Query("""
        SELECT o FROM Order o
        WHERE FUNCTION('MONTH', o.createdAt) = :month
        AND FUNCTION('YEAR', o.createdAt) = :year
        AND o.status = :status
    """)
    List<Order> findSuccessfulOrdersByMonthAndYear(
            @Param("month") int month,
            @Param("year") int year,
            @Param("status") OrderStatus status
    );

    // ================= YEARLY REPORT =================
    @Query("""
        SELECT o FROM Order o
        WHERE FUNCTION('YEAR', o.createdAt) = :year
        AND o.status = :status
    """)
    List<Order> findSuccessfulOrdersByYear(
            @Param("year") int year,
            @Param("status") OrderStatus status
    );

    // ================= OVERALL BUSINESS =================
    @Query("""
        SELECT COALESCE(SUM(o.totalAmount), 0)
        FROM Order o
        WHERE o.status = com.demo.entity.OrderStatus.SUCCESS
    """)
    BigDecimal calculateOverallBusiness();
}