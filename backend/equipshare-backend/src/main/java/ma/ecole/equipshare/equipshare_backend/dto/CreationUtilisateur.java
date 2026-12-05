package ma.ecole.equipshare.equipshare_backend.dto;

import jakarta.validation.constraints.*;
import ma.ecole.equipshare.equipshare_backend.entity.Role;

public record CreationUtilisateur(
        @NotBlank String nom,
        @NotBlank String prenom,
        @NotBlank
        @Email(regexp = ".+@.+\\..+", message = "adresse email invalide")
        String email,
        @NotBlank @Size(min = 8) String motDePasse,
        @NotNull Role role) {}