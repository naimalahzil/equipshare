package ma.ecole.equipshare.equipshare_backend.repository;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import ma.ecole.equipshare.equipshare_backend.entity.*;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    @Query("""
        select count(r) from Reservation r
        where r.equipement.id = :eqId and r.statut in :statuts
          and r.debut < :fin and r.fin > :debut
          and (:excluId is null or r.id <> :excluId)
        """)
    long compterChevauchements(@Param("eqId") Long eqId,
                               @Param("statuts") List<StatutReservation> statuts,
                               @Param("debut") LocalDateTime debut,
                               @Param("fin") LocalDateTime fin,
                               @Param("excluId") Long excluId);

    List<Reservation> findByProjetIdAndStatutIn(Long projetId, List<StatutReservation> statuts);

    List<Reservation> findByEquipementIdAndStatutInAndDebutBeforeAndFinAfter(
            Long equipementId, List<StatutReservation> statuts, LocalDateTime fin, LocalDateTime debut);

    @EntityGraph(attributePaths = {"equipement", "demandeur", "projet"})
    @Query("""
        select r from Reservation r
        where (:tout = true or r.demandeur.email = :email
               or r.projet.encadrant.email = :email
               or r.equipement.responsable.email = :email)
          and (lower(r.objet) like lower(concat('%', :q, '%'))
               or lower(r.equipement.nom) like lower(concat('%', :q, '%')))
          and (:statut is null or r.statut = :statut)
          and (:eqId is null or r.equipement.id = :eqId)
          and (:du is null or r.fin >= :du)
          and (:au is null or r.debut <= :au)
        """)
    Page<Reservation> rechercher(@Param("tout") boolean tout, @Param("email") String email,
                                 @Param("q") String q, @Param("statut") StatutReservation statut,
                                 @Param("eqId") Long eqId, @Param("du") LocalDateTime du,
                                 @Param("au") LocalDateTime au, Pageable pageable);
}