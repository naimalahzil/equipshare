package ma.ecole.equipshare.equipshare_backend.entity;

import java.time.LocalDateTime;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "journal_actions")
@Getter @Setter @NoArgsConstructor
public class JournalAction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Utilisateur auteur;

    private String action;
    private String entite;
    private Long entiteId;
    private String details;
    private LocalDateTime dateAction = LocalDateTime.now();
}