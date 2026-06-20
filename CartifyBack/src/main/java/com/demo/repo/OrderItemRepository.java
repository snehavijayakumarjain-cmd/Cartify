package com.demo.repo;

import com.demo.entity.OrderItem;
import com.demo.entity.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Integer> {

    // ✅ FIXED: correct nested property path
    List<OrderItem> findByOrder_OrderId(String orderId);

    // optional (if needed)
    List<OrderItem> findByOrder_UserIdAndOrder_Status(int userId, OrderStatus status);
}