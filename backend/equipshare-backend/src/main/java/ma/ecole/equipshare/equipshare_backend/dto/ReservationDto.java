package ma.ecole.equipshare.equipshare_backend.dto;

import java.time.LocalDateTime;
import ma.ecole.equipshare.equipshare_backend.entity.*;

public record ReservationDto(Long id, Long equipementId, String equipementNom, Long projetId,
        String projetTitre, Long demandeurId, String demandeurNom, LocalDateTime debut,
        LocalDateTime fin, String objet, StatutReservation statut, String motifRefus) {

    public static ReservationDto de(Reservation r) {
        return new ReservationDto(r.getId(),
                r.getEquipement().getId(), r.getEquipement().getNom(),
                r.getProjet().getId(), r.getProjet().getTitre(),
                r.getDemandeur().getId(),
                r.getDemandeur().getPrenom() + " " + r.getDemandeur().getNom(),
                r.getDebut(), r.getFin(), r.getObjet(), r.getStatut(), r.getMotifRefus());
    }
}