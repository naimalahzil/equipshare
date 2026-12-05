package ma.ecole.equipshare.equipshare_backend.controller;

import java.time.LocalDateTime;
import java.util.List;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import ma.ecole.equipshare.equipshare_backend.entity.Maintenance;
import ma.ecole.equipshare.equipshare_backend.repository.*;
import ma.ecole.equipshare.equipshare_backend.service.ReservationService;
@RestController
@RequestMapping("/equipements/{id}/maintenances")
@Transactional
public class MaintenanceController {

    public record Saisie(@NotNull LocalDateTime dateDebut, @NotNull LocalDateTime dateFin,
                         @NotBlank String motif) {}

    public record Reponse(Long id, LocalDateTime dateDebut, LocalDateTime dateFin, String motif) {
        static Reponse de(Maintenance m) {
            return new Reponse(m.getId(), m.getDateDebut(), m.getDateFin(), m.getMotif());
        }
    }

    private final MaintenanceRepository maintenances;
    private final EquipementRepository equipements;
    private final UtilisateurRepository utilisateurs;
    private final ReservationService reservationService;
    
    public MaintenanceController(MaintenanceRepository maintenances, EquipementRepository equipements,
                                 UtilisateurRepository utilisateurs, ReservationService reservationService) {
        this.maintenances = maintenances;
        this.equipements = equipements;
        this.utilisateurs = utilisateurs;
        this.reservationService = reservationService;
    }

    @GetMapping
    public List<Reponse> lister(@PathVariable("id") Long id) {
        return maintenances.findByEquipementIdOrderByDateDebut(id).stream().map(Reponse::de).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('RESPONSABLE','ADMIN')")
    public Reponse planifier(@PathVariable("id") Long id, @Valid @RequestBody Saisie s,
                             Authentication auth) {
        if (!s.dateFin().isAfter(s.dateDebut())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La fin doit suivre le début");
        }
        Maintenance m = new Maintenance();
        m.setEquipement(equipements.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Équipement introuvable")));
        m.setDateDebut(s.dateDebut());
        m.setDateFin(s.dateFin());
        m.setMotif(s.motif());
        m.setCreePar(utilisateurs.findByEmail(auth.getName()).orElseThrow());
        maintenances.save(m);
        reservationService.annulerPourMaintenance(id, s.dateDebut(), s.dateFin(), m.getCreePar());
        return Reponse.de(m);
    }
}