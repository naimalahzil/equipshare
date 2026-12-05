package ma.ecole.equipshare.equipshare_backend.service;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import ma.ecole.equipshare.equipshare_backend.dto.*;
import ma.ecole.equipshare.equipshare_backend.entity.*;
import ma.ecole.equipshare.equipshare_backend.repository.*;

@Service
@Transactional
public class ProjetService {

    private final ProjetRepository projets;
    private final UtilisateurRepository utilisateurs;

    public ProjetService(ProjetRepository projets, UtilisateurRepository utilisateurs) {
        this.projets = projets;
        this.utilisateurs = utilisateurs;
    }

    public List<ProjetDto> lister(String email) {
        Role role = connecte(email).getRole();
        List<Projet> liste = (role == Role.RESPONSABLE || role == Role.ADMIN)
                ? projets.findAll() : projets.mesProjets(email);
        return liste.stream().map(ProjetDto::de).toList();
    }

    public List<UtilisateurDto> etudiants() {
        return utilisateurs.findByRoleAndActifTrue(Role.ETUDIANT).stream()
                .map(UtilisateurDto::de).toList();
    }

    public ProjetDto creer(SaisieProjet s, String email) {
        Projet p = new Projet();
        p.setEncadrant(connecte(email));
        remplir(p, s);
        return ProjetDto.de(projets.save(p));
    }

    public ProjetDto modifier(Long id, SaisieProjet s, String email) {
        Projet p = monProjet(id, email);
        int quotaActuel = p.getQuotaHeures();
        remplir(p, s);
        p.setQuotaHeures(quotaActuel);
        return ProjetDto.de(p);
    }

    public ProjetDto ajouterMembre(Long id, Long userId, String email) {
        Projet p = monProjet(id, email);
        Utilisateur u = utilisateurs.findById(userId)
                .orElseThrow(() -> erreur(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
        if (u.getRole() != Role.ETUDIANT || !u.isActif()) {
            throw erreur(HttpStatus.BAD_REQUEST, "Seul un étudiant actif peut être membre");
        }
        p.getMembres().add(u);
        return ProjetDto.de(p);
    }

    public ProjetDto retirerMembre(Long id, Long userId, String email) {
        Projet p = monProjet(id, email);
        p.getMembres().removeIf(u -> u.getId().equals(userId));
        return ProjetDto.de(p);
    }

    public ProjetDto changerQuota(Long id, int quota) {
        Projet p = trouver(id);
        p.setQuotaHeures(quota);
        return ProjetDto.de(p);
    }

    private void remplir(Projet p, SaisieProjet s) {
        if (!s.dateFin().isAfter(s.dateDebut())) {
            throw erreur(HttpStatus.BAD_REQUEST, "La date de fin doit suivre la date de début");
        }
        p.setTitre(s.titre());
        p.setDescription(s.description());
        p.setQuotaHeures(s.quotaHeures());
        p.setDateDebut(s.dateDebut());
        p.setDateFin(s.dateFin());
    }

    private Projet monProjet(Long id, String email) {
        Projet p = trouver(id);
        if (!p.getEncadrant().getEmail().equals(email)) {
            throw erreur(HttpStatus.FORBIDDEN, "Ce projet n'est pas le vôtre");
        }
        return p;
    }

    private Projet trouver(Long id) {
        return projets.findById(id)
                .orElseThrow(() -> erreur(HttpStatus.NOT_FOUND, "Projet introuvable"));
    }

    private Utilisateur connecte(String email) {
        return utilisateurs.findByEmail(email).orElseThrow();
    }

    private ResponseStatusException erreur(HttpStatus statut, String message) {
        return new ResponseStatusException(statut, message);
    }
}