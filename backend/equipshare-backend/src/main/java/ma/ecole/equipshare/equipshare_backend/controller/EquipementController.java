package ma.ecole.equipshare.equipshare_backend.controller;

import jakarta.validation.Valid;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import ma.ecole.equipshare.equipshare_backend.dto.*;
import ma.ecole.equipshare.equipshare_backend.entity.StatutEquipement;
import ma.ecole.equipshare.equipshare_backend.service.EquipementService;

@RestController
@RequestMapping("/equipements")
public class EquipementController {

    private final EquipementService service;

    public EquipementController(EquipementService service) {
        this.service = service;
    }

    @GetMapping
    public PageReponse<EquipementDto> lister(
            @RequestParam(name = "q", defaultValue = "") String q,
            @RequestParam(name = "statut", required = false) StatutEquipement statut,
            @RequestParam(name = "labo", required = false) Long labo,
            @ParameterObject @PageableDefault(size = 10, sort = "nom") Pageable pageable) {
        return service.lister(q, statut, labo, pageable);
    }

    @GetMapping("/{id}")
    public EquipementDto consulter(@PathVariable("id") Long id) {
        return service.consulter(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('RESPONSABLE','ADMIN')")
    public EquipementDto creer(@Valid @RequestBody SaisieEquipement s) {
        return service.creer(s);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('RESPONSABLE','ADMIN')")
    public EquipementDto modifier(@PathVariable("id") Long id, @Valid @RequestBody SaisieEquipement s) {
        return service.modifier(id, s);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAnyRole('RESPONSABLE','ADMIN')")
    public void supprimer(@PathVariable("id") Long id) {
        service.supprimer(id);
    }
}