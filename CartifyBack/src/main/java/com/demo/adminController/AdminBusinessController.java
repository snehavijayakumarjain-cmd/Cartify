package com.demo.adminController;

import com.demo.adminServices.AdminBusinessService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/admin/business")
public class AdminBusinessController {

    private final AdminBusinessService adminBusinessService;

    public AdminBusinessController(AdminBusinessService adminBusinessService) {
        this.adminBusinessService = adminBusinessService;
    }

    // ================= MONTHLY =================
    @GetMapping("/monthly")
    public ResponseEntity<?> getMonthlyBusiness(@RequestParam int month,
                                                 @RequestParam int year) {

        Map<String, Object> response =
                adminBusinessService.calculateMonthlyBusiness(month, year);

        return ResponseEntity.ok(response);
    }

    // ================= DAILY =================
    @GetMapping("/daily")
    public ResponseEntity<?> getDailyBusiness(@RequestParam String date) {

        LocalDate localDate = LocalDate.parse(date);

        Map<String, Object> response =
                adminBusinessService.calculateDailyBusiness(localDate);

        return ResponseEntity.ok(response);
    }

    // ================= YEARLY =================
    @GetMapping("/yearly")
    public ResponseEntity<?> getYearlyBusiness(@RequestParam int year) {

        Map<String, Object> response =
                adminBusinessService.calculateYearlyBusiness(year);

        return ResponseEntity.ok(response);
    }

    // ================= OVERALL =================
    @GetMapping("/overall")
    public ResponseEntity<?> getOverallBusiness() {

        Map<String, Object> response =
                adminBusinessService.calculateOverallBusiness();

        return ResponseEntity.ok(response);
    }
}