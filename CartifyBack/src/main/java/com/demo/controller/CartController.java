package com.demo.controller;

import com.demo.entity.User;
import com.demo.service.CartService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    // ================= SAFE USER FETCH =================
    private int getUserIdFromAuth() {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth == null || !auth.isAuthenticated() ||
            auth.getPrincipal().equals("anonymousUser")) {
            throw new RuntimeException("User not authenticated");
        }

        Object principal = auth.getPrincipal();

        if (principal instanceof User user) {
            return user.getUserId();
        }

        throw new RuntimeException("Invalid authentication principal type: " + principal.getClass());
    }

    // ================= GET CART COUNT =================
    @GetMapping("/items/count")
    public ResponseEntity<?> getCartItemCount() {

        int userId = getUserIdFromAuth();

        return ResponseEntity.ok(
                Map.of("count", cartService.getCartItemCount(userId))
        );
    }

    // ================= ADD TO CART =================
    @PostMapping("/add")
    public ResponseEntity<?> addToCart(@RequestBody Map<String, Integer> request) {

        int userId = getUserIdFromAuth();

        if (request.get("productId") == null || request.get("quantity") == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "productId and quantity are required"));
        }

        cartService.addToCart(
                userId,
                request.get("productId"),
                request.get("quantity")
        );

        return ResponseEntity.ok(Map.of("message", "Item added"));
    }

    // ================= UPDATE CART =================
    @PutMapping("/update")
    public ResponseEntity<?> updateCartItem(
            @RequestParam int productId,
            @RequestParam int quantity) {

        int userId = getUserIdFromAuth();

        cartService.updateCartItemQuantity(userId, productId, quantity);

        return ResponseEntity.ok(Map.of("message", "Updated"));
    }

    // ================= REMOVE ITEM =================
    @DeleteMapping("/remove")
    public ResponseEntity<?> removeFromCart(
            @RequestParam int productId) {

        int userId = getUserIdFromAuth();

        cartService.deleteCartItem(userId, productId);

        return ResponseEntity.ok(Map.of("message", "Removed"));
    }

    // ================= GET CART ITEMS =================
    @GetMapping("/items")
    public ResponseEntity<?> getCart() {

        int userId = getUserIdFromAuth();

        return ResponseEntity.ok(cartService.getCartItems(userId));
    }
}