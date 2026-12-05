package ma.ecole.equipshare.equipshare_backend.config;

import java.time.*;
import java.util.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import ma.ecole.equipshare.equipshare_backend.entity.*;
import ma.ecole.equipshare.equipshare_backend.repository.*;
import static ma.ecole.equipshare.equipshare_backend.entity.StatutReservation.*;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UtilisateurRepository utilisateurs;
    private final LaboratoireRepository laboratoires;
    private final EquipementRepository equipements;
    private final ProjetRepository projets;
    private final MaintenanceRepository maintenances;
    private final ReservationRepository reservations;
    private final JournalActionRepository journal;
    private final NotificationRepository notifications;
    private final PasswordEncoder encoder;

    public DataInitializer(UtilisateurRepository utilisateurs, LaboratoireRepository laboratoires,
            EquipementRepository equipements, ProjetRepository projets,
            MaintenanceRepository maintenances, ReservationRepository reservations,
            JournalActionRepository journal, NotificationRepository notifications,
            PasswordEncoder encoder) {
        this.utilisateurs = utilisateurs;
        this.laboratoires = laboratoires;
        this.equipements = equipements;
        this.projets = projets;
        this.maintenances = maintenances;
        this.reservations = reservations;
        this.journal = journal;
        this.notifications = notifications;
        this.encoder = encoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (utilisateurs.count() > 0) {
            return;
        }

        utilisateur("admin", "SARA", "NAIMA", Role.ADMIN);
        Utilisateur resp = utilisateur("responsable", "Bennani", "Karim", Role.RESPONSABLE);
        Utilisateur enc1 = utilisateur("encadrant", "Tazi", "Salma", Role.ENCADRANT);
        Utilisateur enc2 = utilisateur("encadrant2", "Idrissi", "Youssef", Role.ENCADRANT);
        Utilisateur et1 = utilisateur("etudiant", "Amrani", "Hamza", Role.ETUDIANT);
        Utilisateur et2 = utilisateur("etudiant2", "Berrada", "Lina", Role.ETUDIANT);
        Utilisateur et3 = utilisateur("etudiant3", "Chraibi", "Omar", Role.ETUDIANT);
        Utilisateur et4 = utilisateur("etudiant4", "Daoudi", "Meryem", Role.ETUDIANT);

        Laboratoire fablab = laboratoire("FabLab", "Bâtiment A");
        Laboratoire iot = laboratoire("Labo IoT", "Bâtiment B");

        List<Equipement> eq = new ArrayList<>();
        eq.add(equipement("Imprimante 3D Prusa", "IMP3D-001", fablab, resp, StatutEquipement.DISPONIBLE));
        eq.add(equipement("Découpeuse laser", "LAS-001", fablab, resp, StatutEquipement.DISPONIBLE));
        eq.add(equipement("Kit IoT Raspberry", "IOT-001", iot, resp, StatutEquipement.DISPONIBLE));
        eq.add(equipement("Kit robotique", "ROB-001", iot, resp, StatutEquipement.DISPONIBLE));
        eq.add(equipement("Serveur GPU", "GPU-001", iot, resp, StatutEquipement.DISPONIBLE));
        eq.add(equipement("Oscilloscope", "OSC-001", iot, resp, StatutEquipement.DISPONIBLE));
        eq.add(equipement("Fraiseuse CNC", "CNC-001", fablab, resp, StatutEquipement.EN_MAINTENANCE));
        eq.add(equipement("Imprimante résine", "IMP3D-002", fablab, resp, StatutEquipement.HORS_SERVICE));

        List<Projet> pr = List.of(
                projet("PFA Robot", enc1, et1, et2),
                projet("Club IoT", enc2, et2, et3),
                projet("PFE Vision", enc1, et1, et4));
        Utilisateur[][] membres = {{et1, et2}, {et2, et3}, {et1, et4}};

        // 26 réservations couvrant tous les statuts
        StatutReservation[] statuts = {
                TERMINEE, TERMINEE, TERMINEE, TERMINEE, TERMINEE,
                TERMINEE, TERMINEE, TERMINEE, TERMINEE, TERMINEE,
                CONFIRMEE, CONFIRMEE, CONFIRMEE, CONFIRMEE,
                VALIDEE_ENCADRANT, VALIDEE_ENCADRANT, VALIDEE_ENCADRANT,
                DEMANDEE, DEMANDEE, DEMANDEE, DEMANDEE,
                REFUSEE, REFUSEE, ANNULEE, ANNULEE, EN_COURS};
        int[] jours = {-100, -85, -70, -60, -45, -30, -20, -12, -3, -2,
                3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 0};
        double heuresProjet3 = 0;

        for (int i = 0; i < statuts.length; i++) {
            int p = i % 3;
            Reservation r = new Reservation();
            r.setProjet(pr.get(p));
            r.setDemandeur(membres[p][(i / 3) % 2]);
            r.setEquipement(eq.get(i % 6));
            r.setStatut(statuts[i]);
            r.setObjet("Travaux " + pr.get(p).getTitre());
            if (statuts[i] == EN_COURS) {
                r.setDebut(LocalDateTime.now().minusHours(1));
                r.setFin(LocalDateTime.now().plusHours(2));
            } else {
                r.setDebut(LocalDate.now().plusDays(jours[i]).atTime(9, 0));
                r.setFin(r.getDebut().plusHours(3));
            }
            if (statuts[i] == TERMINEE) {
                r.setFinReelle(r.getFin());
            }
            if (statuts[i] == REFUSEE) {
                r.setMotifRefus("Demande incomplète");
            }
            reservations.save(r);

            if (p == 2 && (statuts[i] == TERMINEE || statuts[i] == CONFIRMEE || statuts[i] == EN_COURS)) {
                heuresProjet3 += 3;
            }
            tracer(r);
        }
        pr.get(2).setQuotaHeures((int) heuresProjet3 + 2);

        Maintenance m = new Maintenance();
        m.setEquipement(eq.get(0));
        m.setDateDebut(LocalDate.now().plusDays(20).atTime(9, 0));
        m.setDateFin(LocalDate.now().plusDays(20).atTime(12, 0));
        m.setMotif("Nettoyage de la buse");
        m.setCreePar(resp);
        maintenances.save(m);
    }

    private void tracer(Reservation r) {
        JournalAction j = new JournalAction();
        j.setAuteur(r.getDemandeur());
        j.setAction("CREATION");
        j.setEntite("Reservation");
        j.setEntiteId(r.getId());
        j.setDetails("Donnée de démonstration");
        journal.save(j);

        Utilisateur destinataire = switch (r.getStatut()) {
            case DEMANDEE -> r.getProjet().getEncadrant();
            case VALIDEE_ENCADRANT -> r.getEquipement().getResponsable();
            case CONFIRMEE -> r.getDemandeur();
            default -> null;
        };
        if (destinataire != null) {
            Notification n = new Notification();
            n.setDestinataire(destinataire);
            n.setMessage("Réservation n° " + r.getId() + " : " + r.getStatut());
            n.setType("DEMO");
            notifications.save(n);
        }
    }

    private Utilisateur utilisateur(String login, String nom, String prenom, Role role) {
        Utilisateur u = new Utilisateur();
        u.setNom(nom);
        u.setPrenom(prenom);
        u.setEmail(login + "@ecole.ma");
        u.setMotDePasse(encoder.encode("Demo1234!"));
        u.setRole(role);
        return utilisateurs.save(u);
    }

    private Laboratoire laboratoire(String nom, String localisation) {
        Laboratoire l = new Laboratoire();
        l.setNom(nom);
        l.setLocalisation(localisation);
        return laboratoires.save(l);
    }

    private Equipement equipement(String nom, String reference, Laboratoire labo,
                                  Utilisateur resp, StatutEquipement statut) {
        Equipement e = new Equipement();
        e.setNom(nom);
        e.setReference(reference);
        e.setDescription(nom);
        e.setStatut(statut);
        e.setDureeMaxHeures(8);
        e.setDelaiMinPrevenanceHeures(24);
        e.setLaboratoire(labo);
        e.setResponsable(resp);
        return equipements.save(e);
    }

    private Projet projet(String titre, Utilisateur encadrant, Utilisateur... membres) {
        Projet p = new Projet();
        p.setTitre(titre);
        p.setDescription(titre);
        p.setQuotaHeures(40);
        p.setDateDebut(LocalDate.now().minusDays(120));
        p.setDateFin(LocalDate.now().plusDays(120));
        p.setEncadrant(encadrant);
        p.getMembres().addAll(Arrays.asList(membres));
        return projets.save(p);
    }
}