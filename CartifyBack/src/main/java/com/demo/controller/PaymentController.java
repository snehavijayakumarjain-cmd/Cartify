package com.demo.controller;

import com.demo.dto.PaymentRequest;
import com.demo.entity.User;
import com.demo.repo.UserRepository;
import com.demo.service.AuthService;
import com.demo.service.PaymentService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payment")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class PaymentController {

    private final PaymentService paymentService;
    private final AuthService authService;
    private final UserRepository userRepository;

    public PaymentController(
            PaymentService paymentService,
            AuthService authService,
            UserRepository userRepository) {

        this.paymentService = paymentService;
        this.authService = authService;
        this.userRepository = userRepository;
    }

    // ================= CREATE ORDER =================

    @PostMapping("/create")
    public ResponseEntity<?> create(
            @RequestBody PaymentRequest req,
            @RequestHeader("Authorization") String token) {

        System.out.println("PAYMENT CREATE API HIT");

        System.out.println("========== PAYMENT CREATE ==========");
        System.out.println("TOKEN = " + token);

        try {

            token = token.replace("Bearer ", "");

            String username = authService.extractUsername(token);

            System.out.println("USERNAME = " + username);

            User user = userRepository.findByUsername(username)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            System.out.println("USER FOUND = " + user.getUsername());

            Map<String, Object> order =
                    paymentService.createOrderResponse(
                            user.getUserId(),
                            req.getTotalAmount()
                    );

            System.out.println("ORDER CREATED");

            return ResponseEntity.ok(order);

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        }
    
    }

    // ================= VERIFY PAYMENT =================

    @PostMapping("/verify")
    public ResponseEntity<?> verifyPayment(
            @RequestBody Map<String, Object> body,
            @RequestHeader("Authorization") String token) {

        try {

            token = token.replace("Bearer ", "");

            String username =
                    authService.extractUsername(token);

            User user = userRepository.findByUsername(username)
                    .orElseThrow(() ->
                            new RuntimeException("User not found"));

            boolean verified =
                    paymentService.verifyPayment(
                            body.get("razorpay_order_id").toString(),
                            body.get("razorpay_payment_id").toString(),
                            body.get("razorpay_signature").toString(),
                            user.getUserId()
                    );

            if (verified) {
                return ResponseEntity.ok(
                        Map.of(
                                "status", "success"
                        )
                );
            }

            return ResponseEntity.badRequest().body(
                    Map.of(
                            "status", "failed"
                    )
            );

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity.internalServerError().body(
                    Map.of(
                            "error",
                            e.getMessage()
                    )
            );
        }
    }
}