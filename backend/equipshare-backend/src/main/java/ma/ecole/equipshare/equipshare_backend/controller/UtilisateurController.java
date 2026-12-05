package ma.ecole.equipshare.equipshare_backend.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import ma.ecole.equipshare.equipshare_backend.dto.*;
import ma.ecole.equipshare.equipshare_backend.service.UtilisateurService;

@RestController
@RequestMapping("/utilisateurs")
@PreAuthorize("hasRole('ADMIN')")
public class UtilisateurController {

    public record Activation(@NotNull Boolean actif) {}

    private final UtilisateurService service;

    public UtilisateurController(UtilisateurService service) {
        this.service = service;
    }

    @GetMapping
    public PageReponse<UtilisateurDto> lister(
            @RequestParam(name = "q", defaultValue = "") String q,
            @ParameterObject @PageableDefault(size = 10, sort = "nom") Pageable pageable) {
        return service.lister(q, pageable);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UtilisateurDto creer(@Valid @RequestBody CreationUtilisateur d) {
        return service.creer(d);
    }

    @PutMapping("/{id}")
    public UtilisateurDto modifier(@PathVariable("id") Long id,
                                   @Valid @RequestBody ModificationUtilisateur d) {
        return service.modifier(id, d);
    }

    @PatchMapping("/{id}/activation")
    public UtilisateurDto activation(@PathVariable("id") Long id,
                                     @Valid @RequestBody Activation a,
                                     Authentication auth) {
        return service.changerActivation(id, a.actif(), auth.getName());
    }
}