package ma.ecole.equipshare.equipshare_backend.controller;

import java.util.List;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import ma.ecole.equipshare.equipshare_backend.dto.*;
import ma.ecole.equipshare.equipshare_backend.service.ProjetService;

@RestController
@RequestMapping("/projets")
public class ProjetController {

    public record Quota(@Positive int quotaHeures) {}

    private final ProjetService service;

    public ProjetController(ProjetService service) {
        this.service = service;
    }

    @GetMapping
    public List<ProjetDto> lister(Authentication auth) {
        return service.lister(auth.getName());
    }

    @GetMapping("/etudiants")
    @PreAuthorize("hasRole('ENCADRANT')")
    public List<UtilisateurDto> etudiants() {
        return service.etudiants();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ENCADRANT')")
    public ProjetDto creer(@Valid @RequestBody SaisieProjet s, Authentication auth) {
        return service.creer(s, auth.getName());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ENCADRANT')")
    public ProjetDto modifier(@PathVariable("id") Long id, @Valid @RequestBody SaisieProjet s,
                              Authentication auth) {
        return service.modifier(id, s, auth.getName());
    }

    @PostMapping("/{id}/membres/{userId}")
    @PreAuthorize("hasRole('ENCADRANT')")
    public ProjetDto ajouter(@PathVariable("id") Long id, @PathVariable("userId") Long userId,
                             Authentication auth) {
        return service.ajouterMembre(id, userId, auth.getName());
    }

    @DeleteMapping("/{id}/membres/{userId}")
    @PreAuthorize("hasRole('ENCADRANT')")
    public ProjetDto retirer(@PathVariable("id") Long id, @PathVariable("userId") Long userId,
                             Authentication auth) {
        return service.retirerMembre(id, userId, auth.getName());
    }

    @PatchMapping("/{id}/quota")
    @PreAuthorize("hasAnyRole('RESPONSABLE','ADMIN')")
    public ProjetDto quota(@PathVariable("id") Long id, @Valid @RequestBody Quota q) {
        return service.changerQuota(id, q.quotaHeures());
    }
}