package ma.ecole.equipshare.equipshare_backend.dto;

import java.time.LocalDate;
import jakarta.validation.constraints.*;

public record SaisieProjet(
        @NotBlank String titre,
        @Size(max = 1000) String description,
        @Positive int quotaHeures,
        @NotNull LocalDate dateDebut,
        @NotNull LocalDate dateFin) {}