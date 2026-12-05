package ma.ecole.equipshare.equipshare_backend.dto;

import java.time.LocalDateTime;
import jakarta.validation.constraints.*;

public record SaisieReservation(
        @NotNull Long equipementId,
        @NotNull Long projetId,
        @NotNull LocalDateTime debut,
        @NotNull LocalDateTime fin,
        @NotBlank String objet) {}