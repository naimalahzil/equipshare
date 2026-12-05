package ma.ecole.equipshare.equipshare_backend.controller;

import java.time.LocalDateTime;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.*;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import ma.ecole.equipshare.equipshare_backend.dto.*;
import ma.ecole.equipshare.equipshare_backend.entity.StatutReservation;
import ma.ecole.equipshare.equipshare_backend.service.ReservationService;

@RestController
@RequestMapping("/reservations")
public class ReservationController {

    public record Refus(@NotBlank String motif) {}

    private final ReservationService service;

    public ReservationController(ReservationService service) {
        this.service = service;
    }

    @GetMapping
    public PageReponse<ReservationDto> lister(
            @RequestParam(name = "q", defaultValue = "") String q,
            @RequestParam(name = "statut", required = false) StatutReservation statut,
            @RequestParam(name = "equipementId", required = false) Long equipementId,
            @RequestParam(name = "du", required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime du,
            @RequestParam(name = "au", required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime au,
            @ParameterObject @PageableDefault(size = 10, sort = "debut") Pageable pageable,
            Authentication auth) {
        return service.lister(auth.getName(), q, statut, equipementId, du, au, pageable);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('ETUDIANT','ENCADRANT','RESPONSABLE')")
    public ReservationDto creer(@Valid @RequestBody SaisieReservation s, Authentication auth) {
        return service.creer(s, auth.getName());
    }

    @PatchMapping("/{id}/valider-encadrant")
    @PreAuthorize("hasRole('ENCADRANT')")
    public ReservationDto valider(@PathVariable("id") Long id, Authentication auth) {
        return service.validerEncadrant(id, auth.getName());
    }

    @PatchMapping("/{id}/confirmer")
    @PreAuthorize("hasRole('RESPONSABLE')")
    public ReservationDto confirmer(@PathVariable("id") Long id, Authentication auth) {
        return service.confirmer(id, auth.getName());
    }

    @PatchMapping("/{id}/refuser")
    @PreAuthorize("hasAnyRole('ENCADRANT','RESPONSABLE')")
    public ReservationDto refuser(@PathVariable("id") Long id, @Valid @RequestBody Refus refus,
                                  Authentication auth) {
        return service.refuser(id, refus.motif(), auth.getName());
    }

    @PatchMapping("/{id}/demarrer")
    @PreAuthorize("hasRole('RESPONSABLE')")
    public ReservationDto demarrer(@PathVariable("id") Long id, Authentication auth) {
        return service.demarrer(id, auth.getName());
    }

    @PatchMapping("/{id}/terminer")
    @PreAuthorize("hasRole('RESPONSABLE')")
    public ReservationDto terminer(@PathVariable("id") Long id, Authentication auth) {
        return service.terminer(id, auth.getName());
    }

    @PatchMapping("/{id}/annuler")
    public ReservationDto annuler(@PathVariable("id") Long id, Authentication auth) {
        return service.annuler(id, auth.getName());
    }
}