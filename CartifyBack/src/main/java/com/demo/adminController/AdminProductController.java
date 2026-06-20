package com.demo.adminController;

import com.demo.entity.Product;
import com.demo.adminServices.AdminProductService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/admin/products")
public class AdminProductController {

    private final AdminProductService adminProductService;

    public AdminProductController(AdminProductService adminProductService) {
        this.adminProductService = adminProductService;
    }

    // ================= ADD PRODUCT =================
    @PostMapping("/add")
    public ResponseEntity<?> addProduct(@RequestBody Map<String, Object> req) {

        try {
            String name = (String) req.get("name");
            String description = (String) req.get("description");
            String imageUrl = (String) req.get("imageUrl");

            Double price = Double.parseDouble(req.get("price").toString());
            Integer stock = Integer.parseInt(req.get("stock").toString());
            Integer categoryId = Integer.parseInt(req.get("categoryId").toString());

            Product addedProduct = adminProductService.addProductWithImage(
                    name,
                    description,
                    price,
                    stock,
                    categoryId,
                    imageUrl
            );

            return ResponseEntity.status(HttpStatus.CREATED).body(addedProduct);

        } catch (NumberFormatException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Invalid number format in request");

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Something went wrong");
        }
    }

    // ================= DELETE PRODUCT =================
    @DeleteMapping("/{productId}")
    public ResponseEntity<?> deleteProduct(@PathVariable Integer productId) {

        try {
            adminProductService.deleteProduct(productId);
            return ResponseEntity.ok("Product deleted successfully");

        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Something went wrong");
        }
    }
}