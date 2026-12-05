package ma.ecole.equipshare.equipshare_backend.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import ma.ecole.equipshare.equipshare_backend.entity.*;
import ma.ecole.equipshare.equipshare_backend.repository.*;

@ExtendWith(MockitoExtension.class)
class ReservationServiceTest {

    @Mock ReservationRepository reservations;
    @Mock EquipementRepository equipements;
    @Mock ProjetRepository projets;
    @Mock UtilisateurRepository utilisateurs;
    @Mock MaintenanceRepository maintenances;
    @Mock JournalActionRepository journal;
    @Mock NotificationRepository notifications;
    @Mock EntityManager em;

    @InjectMocks ReservationService service;

    Reservation r;
    Equipement equipement;
    Utilisateur responsable;

    @BeforeEach
    void preparer() {
        Utilisateur encadrant = new Utilisateur();
        encadrant.setEmail("enc@ecole.ma");
        responsable = new Utilisateur();
        responsable.setEmail("resp@ecole.ma");

        equipement = new Equipement();
        equipement.setId(1L);
        equipement.setResponsable(responsable);

        Projet projet = new Projet();
        projet.setId(1L);
        projet.setQuotaHeures(10);
        projet.setEncadrant(encadrant);

        r = new Reservation();
        r.setId(5L);
        r.setEquipement(equipement);
        r.setProjet(projet);
        r.setDemandeur(new Utilisateur());
        r.setDebut(LocalDateTime.now().plusDays(3));
        r.setFin(r.getDebut().plusHours(3));

        when(reservations.findById(5L)).thenReturn(Optional.of(r));
    }

    @Test
    void confirmerUneDemandeNonValideeEstInterdit() {
        verifierCode(409, () -> service.confirmer(5L, "resp@ecole.ma"));
        assertEquals(StatutReservation.DEMANDEE, r.getStatut());
    }

    @Test
    void unAutreEncadrantNePeutPasValider() {
        verifierCode(403, () -> service.validerEncadrant(5L, "autre@ecole.ma"));
    }

    @Test
    void validationRefuseeSiCreneauPris() {
        simulerEquipement();
        when(reservations.compterChevauchements(any(), any(), any(), any(), any())).thenReturn(1L);

        verifierCode(409, () -> service.validerEncadrant(5L, "enc@ecole.ma"));
    }

    @Test
    void confirmationRefuseeSiQuotaDepasse() {
        r.setStatut(StatutReservation.VALIDEE_ENCADRANT);
        simulerEquipement();
        Reservation passee = new Reservation();
        passee.setDebut(LocalDateTime.now().minusDays(2));
        passee.setFin(passee.getDebut().plusHours(9));
        when(reservations.findByProjetIdAndStatutIn(any(), any())).thenReturn(List.of(passee));

        verifierCode(409, () -> service.confirmer(5L, "resp@ecole.ma"));
    }

    @Test
    void confirmationAccepteeSiQuotaSuffisant() {
        r.setStatut(StatutReservation.VALIDEE_ENCADRANT);
        simulerEquipement();
        when(utilisateurs.findByEmail("resp@ecole.ma")).thenReturn(Optional.of(responsable));

        service.confirmer(5L, "resp@ecole.ma");

        assertEquals(StatutReservation.CONFIRMEE, r.getStatut());
    }

    private void simulerEquipement() {
        when(em.find(Equipement.class, 1L, LockModeType.PESSIMISTIC_WRITE)).thenReturn(equipement);
    }

    private void verifierCode(int code, Runnable action) {
        ResponseStatusException e = assertThrows(ResponseStatusException.class, action::run);
        assertEquals(code, e.getStatusCode().value());
    }
}