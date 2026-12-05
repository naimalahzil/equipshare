package ma.ecole.equipshare.equipshare_backend.controller;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import ma.ecole.equipshare.equipshare_backend.entity.Notification;
import ma.ecole.equipshare.equipshare_backend.repository.NotificationRepository;

@RestController
@RequestMapping("/notifications")
@Transactional
public class NotificationController {

    public record Reponse(Long id, String message, String type, boolean lue, LocalDateTime date) {
        static Reponse de(Notification n) {
            return new Reponse(n.getId(), n.getMessage(), n.getType(), n.isLue(), n.getDateCreation());
        }
    }

    private final NotificationRepository repository;

    public NotificationController(NotificationRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Reponse> lister(Authentication auth) {
        return repository.findByDestinataireEmailOrderByDateCreationDesc(auth.getName())
                .stream().map(Reponse::de).toList();
    }

    @PatchMapping("/{id}/lue")
    public Reponse marquerLue(@PathVariable("id") Long id, Authentication auth) {
        Notification n = repository.findById(id)
                .filter(x -> x.getDestinataire().getEmail().equals(auth.getName()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Notification introuvable"));
        n.setLue(true);
        return Reponse.de(n);
    }
}