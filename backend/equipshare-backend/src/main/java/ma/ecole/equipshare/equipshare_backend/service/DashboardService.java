package ma.ecole.equipshare.equipshare_backend.service;

import java.time.*;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ma.ecole.equipshare.equipshare_backend.entity.*;
import ma.ecole.equipshare.equipshare_backend.repository.*;
import static ma.ecole.equipshare.equipshare_backend.entity.StatutReservation.*;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    public record Point(String libelle, double valeur, Double quota) {}
    public record Stats(String role, Map<String, Object> indicateurs, List<Point> graphique) {}

    private final ReservationRepository reservations;
    private final EquipementRepository equipements;
    private final ProjetRepository projets;
    private final UtilisateurRepository utilisateurs;

    public DashboardService(ReservationRepository reservations, EquipementRepository equipements,
                            ProjetRepository projets, UtilisateurRepository utilisateurs) {
        this.reservations = reservations;
        this.equipements = equipements;
        this.projets = projets;
        this.utilisateurs = utilisateurs;
    }

    public Stats stats(String email) {
        Role role = utilisateurs.findByEmail(email).orElseThrow().getRole();
        List<Reservation> toutes = reservations.findAll();
        Map<String, Object> ind = new LinkedHashMap<>();
        List<Point> graphique;
        YearMonth mois = YearMonth.now();

        switch (role) {
            case ETUDIANT -> {
                List<Reservation> miennes = toutes.stream()
                        .filter(r -> r.getDemandeur().getEmail().equals(email)).toList();
                ind.put("reservationsAVenir", miennes.stream()
                        .filter(r -> r.getStatut() == CONFIRMEE
                                && r.getDebut().isAfter(LocalDateTime.now())).count());
                ind.put("enAttente", miennes.stream()
                        .filter(r -> r.getStatut() == DEMANDEE
                                || r.getStatut() == VALIDEE_ENCADRANT).count());
                ind.put("heuresCeMois", miennes.stream()
                        .filter(r -> r.getStatut() == TERMINEE
                                && YearMonth.from(r.getDebut()).equals(mois))
                        .mapToDouble(this::heures).sum());
                graphique = miennes.stream().filter(r -> r.getStatut() == TERMINEE)
                        .collect(Collectors.groupingBy(r -> YearMonth.from(r.getDebut()).toString(),
                                TreeMap::new, Collectors.summingDouble(this::heures)))
                        .entrySet().stream()
                        .map(e -> new Point(e.getKey(), e.getValue(), null)).toList();
            }
            case ENCADRANT -> {
                List<Projet> mesProjets = projets.findAll().stream()
                        .filter(p -> p.getEncadrant().getEmail().equals(email)).toList();
                List<Reservation> miennes = toutes.stream()
                        .filter(r -> r.getProjet().getEncadrant().getEmail().equals(email)).toList();
                graphique = mesProjets.stream()
                        .map(p -> new Point(p.getTitre(), consomme(p, miennes),
                                (double) p.getQuotaHeures())).toList();
                Map<String, Double> restant = new LinkedHashMap<>();
                mesProjets.forEach(p -> restant.put(p.getTitre(),
                        p.getQuotaHeures() - consomme(p, miennes)));
                ind.put("demandesAValider", miennes.stream()
                        .filter(r -> r.getStatut() == DEMANDEE).count());
                ind.put("quotaRestantParProjet", restant);
                ind.put("reservationsDuMois", miennes.stream()
                        .filter(r -> YearMonth.from(r.getDebut()).equals(mois)).count());
            }
            case RESPONSABLE -> {
                List<Equipement> miens = equipements.findAll().stream()
                        .filter(e -> e.getResponsable().getEmail().equals(email)).toList();
                graphique = occupation(email);
                ind.put("demandesAConfirmer", toutes.stream()
                        .filter(r -> r.getStatut() == VALIDEE_ENCADRANT
                                && r.getEquipement().getResponsable().getEmail().equals(email)).count());
                ind.put("tauxOccupation", graphique.stream()
                        .mapToDouble(Point::valeur).average().orElse(0));
                ind.put("equipementsEnMaintenance", miens.stream()
                        .filter(e -> e.getStatut() == StatutEquipement.EN_MAINTENANCE).count());
            }
            default -> {
                ind.put("utilisateursActifs", utilisateurs.findAll().stream()
                        .filter(Utilisateur::isActif).count());
                ind.put("reservationsTotales", toutes.size());
                ind.put("equipements", equipements.count());
                graphique = Arrays.stream(StatutReservation.values())
                        .map(s -> new Point(s.name(),
                                toutes.stream().filter(r -> r.getStatut() == s).count(), null))
                        .toList();
            }
        }
        return new Stats(role.name(), ind, graphique);
    }

    // Taux du mois en cours, sur une base de 8 h d'ouverture par jour
    public List<Point> occupation(String email) {
        boolean tout = utilisateurs.findByEmail(email).orElseThrow().getRole() == Role.ADMIN;
        YearMonth mois = YearMonth.now();
        double capacite = mois.lengthOfMonth() * 8.0;
        List<Reservation> toutes = reservations.findAll();
        return equipements.findAll().stream()
                .filter(e -> tout || e.getResponsable().getEmail().equals(email))
                .map(e -> new Point(e.getNom(), 100 * toutes.stream()
                        .filter(r -> r.getEquipement().getId().equals(e.getId()))
                        .filter(this::compte)
                        .filter(r -> YearMonth.from(r.getDebut()).equals(mois))
                        .mapToDouble(this::heures).sum() / capacite, null))
                .toList();
    }

    public List<Point> heuresParProjet() {
        List<Reservation> toutes = reservations.findAll();
        return projets.findAll().stream()
                .map(p -> new Point(p.getTitre(), consomme(p, toutes), (double) p.getQuotaHeures()))
                .toList();
    }

    private double consomme(Projet p, List<Reservation> liste) {
        return liste.stream()
                .filter(r -> r.getProjet().getId().equals(p.getId()))
                .filter(this::compte)
                .mapToDouble(this::heures).sum();
    }

    private boolean compte(Reservation r) {
        return r.getStatut() == CONFIRMEE || r.getStatut() == EN_COURS || r.getStatut() == TERMINEE;
    }

    private double heures(Reservation r) {
        LocalDateTime fin = r.getFinReelle() != null ? r.getFinReelle() : r.getFin();
        return Duration.between(r.getDebut(), fin).toMinutes() / 60.0;
    }
}