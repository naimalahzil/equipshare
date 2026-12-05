package ma.ecole.equipshare.equipshare_backend.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "equipements")
@Getter @Setter @NoArgsConstructor
public class Equipement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nom;

    @Column(nullable = false, unique = true)
    private String reference;

    @Column(length = 1000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutEquipement statut = StatutEquipement.DISPONIBLE;

    private int dureeMaxHeures;
    private int delaiMinPrevenanceHeures;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Laboratoire laboratoire;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Utilisateur responsable;
}