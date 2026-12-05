package ma.ecole.equipshare.equipshare_backend.service;

import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import ma.ecole.equipshare.equipshare_backend.dto.*;
import ma.ecole.equipshare.equipshare_backend.entity.*;
import ma.ecole.equipshare.equipshare_backend.repository.*;

@Service
@Transactional
public class EquipementService {

    private final EquipementRepository equipements;
    private final LaboratoireRepository laboratoires;
    private final UtilisateurRepository utilisateurs;

    public EquipementService(EquipementRepository equipements, LaboratoireRepository laboratoires,
                             UtilisateurRepository utilisateurs) {
        this.equipements = equipements;
        this.laboratoires = laboratoires;
        this.utilisateurs = utilisateurs;
    }

    public PageReponse<EquipementDto> lister(String q, StatutEquipement statut, Long labo, Pageable p) {
        return PageReponse.de(equipements.rechercher(q, statut, labo, p).map(EquipementDto::de));
    }

    public EquipementDto consulter(Long id) {
        return EquipementDto.de(trouver(id));
    }

    public EquipementDto creer(SaisieEquipement s) {
        verifierReference(s.reference());
        Equipement e = new Equipement();
        remplir(e, s);
        return EquipementDto.de(equipements.save(e));
    }

    public EquipementDto modifier(Long id, SaisieEquipement s) {
        Equipement e = trouver(id);
        if (!e.getReference().equalsIgnoreCase(s.reference())) {
            verifierReference(s.reference());
        }
        remplir(e, s);
        return EquipementDto.de(e);
    }

    public void supprimer(Long id) {
        equipements.delete(trouver(id));
    }

    private void remplir(Equipement e, SaisieEquipement s) {
        Laboratoire labo = laboratoires.findById(s.laboratoireId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Laboratoire introuvable"));
        Utilisateur resp = utilisateurs.findById(s.responsableId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Responsable introuvable"));
        if (resp.getRole() != Role.RESPONSABLE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "L'utilisateur choisi n'a pas le rôle RESPONSABLE");
        }
        e.setNom(s.nom());
        e.setReference(s.reference());
        e.setDescription(s.description());
        e.setStatut(s.statut());
        e.setDureeMaxHeures(s.dureeMaxHeures());
        e.setDelaiMinPrevenanceHeures(s.delaiMinPrevenanceHeures());
        e.setLaboratoire(labo);
        e.setResponsable(resp);
    }

    private Equipement trouver(Long id) {
        return equipements.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Équipement introuvable"));
    }

    private void verifierReference(String reference) {
        if (equipements.existsByReference(reference)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cette référence existe déjà");
        }
    }
}