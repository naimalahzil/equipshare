package ma.ecole.equipshare.equipshare_backend.controller;

import java.time.LocalDateTime;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.*;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import ma.ecole.equipshare.equipshare_backend.dto.PageReponse;
import ma.ecole.equipshare.equipshare_backend.repository.JournalActionRepository;

@RestController
@RequestMapping("/journal")
@PreAuthorize("hasAnyRole('RESPONSABLE','ADMIN')")
public class JournalController {

    public record Ligne(Long id, String auteur, String action, String entite, Long entiteId,
                        String details, LocalDateTime date) {}

    private final JournalActionRepository repository;

    public JournalController(JournalActionRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public PageReponse<Ligne> lister(
            @RequestParam(name = "auteur", defaultValue = "") String auteur,
            @RequestParam(name = "action", defaultValue = "") String action,
            @RequestParam(name = "du", required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime du,
            @RequestParam(name = "au", required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime au,
            @ParameterObject @PageableDefault(size = 20, sort = "dateAction",
                    direction = Sort.Direction.DESC) Pageable pageable) {
        return PageReponse.de(repository.rechercher(auteur, action, du, au, pageable)
                .map(j -> new Ligne(j.getId(), j.getAuteur().getEmail(), j.getAction(),
                        j.getEntite(), j.getEntiteId(), j.getDetails(), j.getDateAction())));
    }
}