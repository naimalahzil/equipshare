package ma.ecole.equipshare.equipshare_backend.dto;

import ma.ecole.equipshare.equipshare_backend.entity.Role;
import ma.ecole.equipshare.equipshare_backend.entity.Utilisateur;

public record UtilisateurDto(Long id, String nom, String prenom, String email, Role role, boolean actif) {
    public static UtilisateurDto de(Utilisateur u) {
        return new UtilisateurDto(u.getId(), u.getNom(), u.getPrenom(), u.getEmail(), u.getRole(), u.isActif());
    }
}