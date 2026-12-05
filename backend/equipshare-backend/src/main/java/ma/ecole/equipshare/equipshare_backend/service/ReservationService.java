package ma.ecole.equipshare.equipshare_backend.service;

import java.time.*;
import java.util.List;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import ma.ecole.equipshare.equipshare_backend.dto.*;
import ma.ecole.equipshare.equipshare_backend.entity.*;
import ma.ecole.equipshare.equipshare_backend.repository.*;
import static ma.ecole.equipshare.equipshare_backend.entity.StatutReservation.*;

@Service
@Transactional(isolation = Isolation.READ_COMMITTED)
public class ReservationService {

    private static final List<StatutReservation> BLOQUANTS = List.of(VALIDEE_ENCADRANT, CONFIRMEE, EN_COURS);

    private final ReservationRepository reservations;
    private final EquipementRepository equipements;
    private final ProjetRepository projets;
    private final UtilisateurRepository utilisateurs;
    private final MaintenanceRepository maintenances;
    private final JournalActionRepository journal;
    private final NotificationRepository notifications;
    private final EntityManager em;

    public ReservationService(ReservationRepository reservations, EquipementRepository equipements,
            ProjetRepository projets, UtilisateurRepository utilisateurs,
            MaintenanceRepository maintenances, JournalActionRepository journal,
            NotificationRepository notifications, EntityManager em) {
        this.reservations = reservations;
        this.equipements = equipements;
        this.projets = projets;
        this.utilisateurs = utilisateurs;
        this.maintenances = maintenances;
        this.journal = journal;
        this.notifications = notifications;
        this.em = em;
    }

    public PageReponse<ReservationDto> lister(String email, String q, StatutReservation statut,
            Long eqId, LocalDateTime du, LocalDateTime au, Pageable p) {
        boolean tout = connecte(email).getRole() == Role.ADMIN;
        return PageReponse.de(reservations.rechercher(tout, email, q, statut, eqId, du, au, p)
                .map(ReservationDto::de));
    }

    public ReservationDto creer(SaisieReservation s, String email) {
        Utilisateur moi = connecte(email);
        Equipement eq = equipements.findById(s.equipementId())
                .orElseThrow(() -> erreur(HttpStatus.NOT_FOUND, "Équipement introuvable"));
        Projet projet = projets.findById(s.projetId())
                .orElseThrow(() -> erreur(HttpStatus.NOT_FOUND, "Projet introuvable"));

        boolean membre = projet.getEncadrant().getId().equals(moi.getId())
                || projet.getMembres().stream().anyMatch(u -> u.getId().equals(moi.getId()));
        exiger(membre, HttpStatus.FORBIDDEN, "Vous n'êtes pas membre de ce projet");

        LocalDate jour = LocalDate.now();
        exiger(!jour.isBefore(projet.getDateDebut()) && !jour.isAfter(projet.getDateFin())
                && !s.fin().toLocalDate().isAfter(projet.getDateFin()),
                HttpStatus.CONFLICT, "Le projet n'est pas actif sur cette période");
        exiger(s.fin().isAfter(s.debut()), HttpStatus.BAD_REQUEST, "La fin doit suivre le début");
        exiger(Duration.between(s.debut(), s.fin()).toMinutes() <= eq.getDureeMaxHeures() * 60L,
                HttpStatus.BAD_REQUEST, "Durée maximale dépassée");
        exiger(!s.debut().isBefore(LocalDateTime.now().plusHours(eq.getDelaiMinPrevenanceHeures())),
                HttpStatus.BAD_REQUEST, "Délai de prévenance non respecté");

        Reservation r = new Reservation();
        r.setEquipement(eq);
        r.setProjet(projet);
        r.setDemandeur(moi);
        r.setDebut(s.debut());
        r.setFin(s.fin());
        r.setObjet(s.objet());
        verifierCreneau(r);
        reservations.save(r);
        tracer(r, moi, "CREATION", projet.getEncadrant(), "Nouvelle demande de réservation");
        return ReservationDto.de(r);
    }

    public ReservationDto validerEncadrant(Long id, String email) {
        Reservation r = trouver(id);
        exigerStatut(r, DEMANDEE);
        exiger(r.getProjet().getEncadrant().getEmail().equals(email),
                HttpStatus.FORBIDDEN, "Vous n'encadrez pas ce projet");
        verifierCreneau(r);
        r.setStatut(VALIDEE_ENCADRANT);
        tracer(r, connecte(email), "VALIDATION", r.getEquipement().getResponsable(),
                "Une réservation attend votre confirmation");
        return ReservationDto.de(r);
    }

    public ReservationDto confirmer(Long id, String email) {
        Reservation r = trouver(id);
        exigerStatut(r, VALIDEE_ENCADRANT);
        exigerResponsable(r, email);
        verifierCreneau(r);

        long consomme = reservations
                .findByProjetIdAndStatutIn(r.getProjet().getId(), List.of(CONFIRMEE, EN_COURS, TERMINEE))
                .stream()
                .mapToLong(x -> Duration.between(x.getDebut(),
                        x.getFinReelle() != null ? x.getFinReelle() : x.getFin()).toMinutes())
                .sum();
        long demande = Duration.between(r.getDebut(), r.getFin()).toMinutes();
        exiger(consomme + demande <= r.getProjet().getQuotaHeures() * 60L,
                HttpStatus.CONFLICT, "Quota du projet dépassé");

        r.setStatut(CONFIRMEE);
        tracer(r, connecte(email), "CONFIRMATION", r.getDemandeur(), "Votre réservation est confirmée");
        return ReservationDto.de(r);
    }

    public ReservationDto refuser(Long id, String motif, String email) {
        Reservation r = trouver(id);
        if (r.getStatut() == DEMANDEE) {
            exiger(r.getProjet().getEncadrant().getEmail().equals(email),
                    HttpStatus.FORBIDDEN, "Seul l'encadrant peut refuser à ce stade");
        } else {
            exigerStatut(r, VALIDEE_ENCADRANT);
            exigerResponsable(r, email);
        }
        r.setStatut(REFUSEE);
        r.setMotifRefus(motif);
        tracer(r, connecte(email), "REFUS", r.getDemandeur(), "Votre réservation est refusée");
        return ReservationDto.de(r);
    }

    public ReservationDto demarrer(Long id, String email) {
        Reservation r = trouver(id);
        exigerStatut(r, CONFIRMEE);
        exigerResponsable(r, email);
        exiger(!LocalDateTime.now().isBefore(r.getDebut()),
                HttpStatus.CONFLICT, "L'heure de début n'est pas atteinte");
        exiger(r.getEquipement().getStatut() == StatutEquipement.DISPONIBLE,
                HttpStatus.CONFLICT, "Équipement indisponible");
        r.setStatut(EN_COURS);
        tracer(r, connecte(email), "DEMARRAGE", r.getDemandeur(), "Utilisation démarrée");
        return ReservationDto.de(r);
    }

    public ReservationDto terminer(Long id, String email) {
        Reservation r = trouver(id);
        exigerStatut(r, EN_COURS);
        exigerResponsable(r, email);
        r.setStatut(TERMINEE);
        r.setFinReelle(LocalDateTime.now());
        tracer(r, connecte(email), "FIN", r.getDemandeur(), "Utilisation terminée");
        return ReservationDto.de(r);
    }

    public ReservationDto annuler(Long id, String email) {
        Reservation r = trouver(id);
        exiger(r.getDemandeur().getEmail().equals(email),
                HttpStatus.FORBIDDEN, "Ce n'est pas votre réservation");
        exiger(List.of(DEMANDEE, VALIDEE_ENCADRANT, CONFIRMEE).contains(r.getStatut())
                && LocalDateTime.now().isBefore(r.getDebut()),
                HttpStatus.CONFLICT, "Annulation impossible");
        r.setStatut(ANNULEE);
        tracer(r, r.getDemandeur(), "ANNULATION", r.getEquipement().getResponsable(),
                "Une réservation a été annulée");
        return ReservationDto.de(r);
    }

    public void annulerPourMaintenance(Long eqId, LocalDateTime debut, LocalDateTime fin, Utilisateur auteur) {
        for (Reservation r : reservations.findByEquipementIdAndStatutInAndDebutBeforeAndFinAfter(
                eqId, List.of(DEMANDEE, VALIDEE_ENCADRANT, CONFIRMEE), fin, debut)) {
            r.setStatut(ANNULEE);
            tracer(r, auteur, "ANNULATION_MAINTENANCE", r.getDemandeur(),
                    "Réservation annulée pour cause de maintenance");
        }
    }

    private void verifierCreneau(Reservation r) {
        Long eqId = r.getEquipement().getId();
        Equipement eq = em.find(Equipement.class, eqId, LockModeType.PESSIMISTIC_WRITE);
        exiger(eq.getStatut() == StatutEquipement.DISPONIBLE, HttpStatus.CONFLICT, "Équipement indisponible");
        exiger(!maintenances.existsByEquipementIdAndDateDebutBeforeAndDateFinAfter(eqId, r.getFin(), r.getDebut()),
                HttpStatus.CONFLICT, "Maintenance prévue sur ce créneau");
        exiger(reservations.compterChevauchements(eqId, BLOQUANTS, r.getDebut(), r.getFin(), r.getId()) == 0,
                HttpStatus.CONFLICT, "Créneau déjà réservé");
    }

    private void tracer(Reservation r, Utilisateur auteur, String action,
                        Utilisateur destinataire, String message) {
        JournalAction j = new JournalAction();
        j.setAuteur(auteur);
        j.setAction(action);
        j.setEntite("Reservation");
        j.setEntiteId(r.getId());
        j.setDetails("Statut : " + r.getStatut());
        journal.save(j);

        Notification n = new Notification();
        n.setDestinataire(destinataire);
        n.setMessage(message + " (n° " + r.getId() + ")");
        n.setType(action);
        notifications.save(n);
    }

    private Reservation trouver(Long id) {
        return reservations.findById(id)
                .orElseThrow(() -> erreur(HttpStatus.NOT_FOUND, "Réservation introuvable"));
    }

    private Utilisateur connecte(String email) {
        return utilisateurs.findByEmail(email).orElseThrow();
    }

    private void exigerStatut(Reservation r, StatutReservation attendu) {
        exiger(r.getStatut() == attendu, HttpStatus.CONFLICT,
                "Transition interdite depuis le statut " + r.getStatut());
    }

    private void exigerResponsable(Reservation r, String email) {
        exiger(r.getEquipement().getResponsable().getEmail().equals(email),
                HttpStatus.FORBIDDEN, "Vous n'êtes pas responsable de cet équipement");
    }

    private void exiger(boolean condition, HttpStatus statut, String message) {
        if (!condition) {
            throw erreur(statut, message);
        }
    }

    private ResponseStatusException erreur(HttpStatus statut, String message) {
        return new ResponseStatusException(statut, message);
    }
}