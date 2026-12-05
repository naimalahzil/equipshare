package ma.ecole.equipshare.equipshare_backend.controller;

import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import ma.ecole.equipshare.equipshare_backend.service.DashboardService;

@RestController
@RequestMapping("/dashboard")
public class DashboardController {

    private final DashboardService service;

    public DashboardController(DashboardService service) {
        this.service = service;
    }

    @GetMapping("/stats")
    public DashboardService.Stats stats(Authentication auth) {
        return service.stats(auth.getName());
    }

    @GetMapping("/occupation")
    @PreAuthorize("hasAnyRole('RESPONSABLE','ADMIN')")
    public List<DashboardService.Point> occupation(Authentication auth) {
        return service.occupation(auth.getName());
    }

    @GetMapping("/heures-par-projet")
    @PreAuthorize("hasAnyRole('RESPONSABLE','ADMIN')")
    public List<DashboardService.Point> heuresParProjet() {
        return service.heuresParProjet();
    }
}