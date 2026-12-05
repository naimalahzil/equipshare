package ma.ecole.equipshare.equipshare_backend.dto;

import jakarta.validation.constraints.*;
import ma.ecole.equipshare.equipshare_backend.entity.Role;

public record ModificationUtilisateur(
        @NotBlank String nom,
        @NotBlank String prenom,
        @NotBlank
        @Email(regexp = ".+@.+\\..+", message = "adresse email invalide")
        String email,
        @NotNull Role role) {}