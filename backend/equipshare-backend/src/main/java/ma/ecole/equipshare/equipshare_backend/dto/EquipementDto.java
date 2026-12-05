package ma.ecole.equipshare.equipshare_backend.dto;

import ma.ecole.equipshare.equipshare_backend.entity.*;

public record EquipementDto(Long id, String nom, String reference, String description,
        StatutEquipement statut, int dureeMaxHeures, int delaiMinPrevenanceHeures,
        Long laboratoireId, String laboratoireNom, Long responsableId, String responsableNom) {

    public static EquipementDto de(Equipement e) {
        return new EquipementDto(e.getId(), e.getNom(), e.getReference(), e.getDescription(),
                e.getStatut(), e.getDureeMaxHeures(), e.getDelaiMinPrevenanceHeures(),
                e.getLaboratoire().getId(), e.getLaboratoire().getNom(),
                e.getResponsable().getId(),
                e.getResponsable().getPrenom() + " " + e.getResponsable().getNom());
    }
}