package com.demo.controller;

import com.demo.service.OrderService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // ================= SAFE USER FETCH =================
    private String getAuthenticatedUsername() {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth == null || auth.getPrincipal() == null) {
            throw new RuntimeException("User not authenticated");
        }

        Object principal = auth.getPrincipal();

        if ("anonymousUser".equals(principal)) {
            throw new RuntimeException("User not authenticated");
        }

        if (principal instanceof UserDetails) {
            return ((UserDetails) principal).getUsername();
        }

        return principal.toString();
    }

    // ================= GET USER ORDERS =================
    @GetMapping
    public ResponseEntity<?> getOrdersForUser() {

        try {
            String username = getAuthenticatedUsername();

            Map<String, Object> response =
                    orderService.getOrdersForUser(username);

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {

            return ResponseEntity.status(401)
                    .body(Map.of(
                            "error", "Unauthorized",
                            "message", e.getMessage()
                    ));

        } catch (Exception e) {

            return ResponseEntity.status(500)
                    .body(Map.of(
                            "error", "Server error",
                            "message", e.getMessage()
                    ));
        }
    }
}