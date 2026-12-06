package ma.ecole.equipshare.equipshare_backend.controller;

import java.time.*;
import java.util.*;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import ma.ecole.equipshare.equipshare_backend.dto.UtilisateurDto;
import ma.ecole.equipshare.equipshare_backend.entity.*;
import ma.ecole.equipshare.equipshare_backend.repository.*;

@RestController
@RequestMapping("/equipements")
@Transactional(readOnly = true)
public class DisponibiliteController {

    public record Creneau(LocalDateTime debut, LocalDateTime fin, String type) {}
    public record Disponibilite(Long equipementId, LocalDate date, StatutEquipement statut,
                                List<Creneau> occupes) {}

    private final EquipementRepository equipements;
    private final ReservationRepository reservations;
    private final MaintenanceRepository maintenances;
    private final UtilisateurRepository utilisateurs;

    public DisponibiliteController(EquipementRepository equipements, ReservationRepository reservations,
            MaintenanceRepository maintenances, UtilisateurRepository utilisateurs) {
        this.equipements = equipements;
        this.reservations = reservations;
        this.maintenances = maintenances;
        this.utilisateurs = utilisateurs;
    }

    @GetMapping("/{id}/disponibilites")
    public Disponibilite disponibilites(@PathVariable("id") Long id,
            @RequestParam("date") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        Equipement e = equipements.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Équipement introuvable"));
        LocalDateTime debut = date.atStartOfDay();
        LocalDateTime fin = debut.plusDays(1);

        List<Creneau> occupes = new ArrayList<>();
        reservations.findByEquipementIdAndStatutInAndDebutBeforeAndFinAfter(id,
                List.of(StatutReservation.VALIDEE_ENCADRANT, StatutReservation.CONFIRMEE,
                        StatutReservation.EN_COURS), fin, debut)
                .forEach(r -> occupes.add(new Creneau(r.getDebut(), r.getFin(), "RESERVATION")));
        maintenances.findByEquipementIdOrderByDateDebut(id).stream()
                .filter(m -> m.getDateDebut().isBefore(fin) && m.getDateFin().isAfter(debut))
                .forEach(m -> occupes.add(new Creneau(m.getDateDebut(), m.getDateFin(), "MAINTENANCE")));
        occupes.sort(Comparator.comparing(Creneau::debut));

        return new Disponibilite(id, date, e.getStatut(), occupes);
    }

    @GetMapping("/responsables")
    @PreAuthorize("hasAnyRole('RESPONSABLE','ADMIN')")
    public List<UtilisateurDto> responsables() {
        return utilisateurs.findByRoleAndActifTrue(Role.RESPONSABLE).stream()
                .map(UtilisateurDto::de).toList();
    }
}