package ma.ecole.equipshare.equipshare_backend.entity;

import java.time.LocalDateTime;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "maintenances")
@Getter @Setter @NoArgsConstructor
public class Maintenance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Equipement equipement;

    private LocalDateTime dateDebut;
    private LocalDateTime dateFin;
    private String motif;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Utilisateur creePar;
}