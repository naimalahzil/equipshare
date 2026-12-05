package ma.ecole.equipshare.equipshare_backend.entity;

import java.time.LocalDateTime;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "notifications")
@Getter @Setter @NoArgsConstructor
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Utilisateur destinataire;

    private String message;
    private boolean lue;
    private String type;
    private LocalDateTime dateCreation = LocalDateTime.now();
}