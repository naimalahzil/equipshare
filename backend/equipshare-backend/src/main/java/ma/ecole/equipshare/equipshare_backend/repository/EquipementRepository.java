package ma.ecole.equipshare.equipshare_backend.repository;

import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import ma.ecole.equipshare.equipshare_backend.entity.*;

public interface EquipementRepository extends JpaRepository<Equipement, Long> {

    boolean existsByReference(String reference);

    @EntityGraph(attributePaths = {"laboratoire", "responsable"})
    @Query("""
        select e from Equipement e
        where (lower(e.nom) like lower(concat('%', :q, '%'))
               or lower(e.reference) like lower(concat('%', :q, '%')))
          and (:statut is null or e.statut = :statut)
          and (:laboId is null or e.laboratoire.id = :laboId)
        """)
    Page<Equipement> rechercher(@Param("q") String q,
                                @Param("statut") StatutEquipement statut,
                                @Param("laboId") Long laboId,
                                Pageable pageable);
}