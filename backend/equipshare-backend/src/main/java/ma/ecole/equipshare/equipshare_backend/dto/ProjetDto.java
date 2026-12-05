package ma.ecole.equipshare.equipshare_backend.dto;

import java.time.LocalDate;
import java.util.List;
import ma.ecole.equipshare.equipshare_backend.entity.Projet;

public record ProjetDto(Long id, String titre, String description, int quotaHeures,
        LocalDate dateDebut, LocalDate dateFin, Long encadrantId, List<UtilisateurDto> membres) {

    public static ProjetDto de(Projet p) {
        return new ProjetDto(p.getId(), p.getTitre(), p.getDescription(), p.getQuotaHeures(),
                p.getDateDebut(), p.getDateFin(), p.getEncadrant().getId(),
                p.getMembres().stream().map(UtilisateurDto::de).toList());
    }
}