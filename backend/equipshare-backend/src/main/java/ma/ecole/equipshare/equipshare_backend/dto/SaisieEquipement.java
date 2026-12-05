package ma.ecole.equipshare.equipshare_backend.dto;

import jakarta.validation.constraints.*;
import ma.ecole.equipshare.equipshare_backend.entity.StatutEquipement;

public record SaisieEquipement(
        @NotBlank String nom,
        @NotBlank String reference,
        @Size(max = 1000) String description,
        @NotNull StatutEquipement statut,
        @Positive int dureeMaxHeures,
        @PositiveOrZero int delaiMinPrevenanceHeures,
        @NotNull Long laboratoireId,
        @NotNull Long responsableId) {}