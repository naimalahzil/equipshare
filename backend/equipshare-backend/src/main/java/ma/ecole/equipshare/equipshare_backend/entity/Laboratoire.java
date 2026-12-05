package ma.ecole.equipshare.equipshare_backend.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "laboratoires")
@Getter @Setter @NoArgsConstructor
public class Laboratoire {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nom;

    private String localisation;
}