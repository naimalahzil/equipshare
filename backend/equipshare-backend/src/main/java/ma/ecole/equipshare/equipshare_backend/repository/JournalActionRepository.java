package ma.ecole.equipshare.equipshare_backend.repository;

import java.time.LocalDateTime;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import ma.ecole.equipshare.equipshare_backend.entity.JournalAction;

public interface JournalActionRepository extends JpaRepository<JournalAction, Long> {

    @Query("""
        select j from JournalAction j
        where lower(j.auteur.email) like lower(concat('%', :auteur, '%'))
          and (:action = '' or j.action = :action)
          and (:du is null or j.dateAction >= :du)
          and (:au is null or j.dateAction <= :au)
        """)
    Page<JournalAction> rechercher(@Param("auteur") String auteur, @Param("action") String action,
                                   @Param("du") LocalDateTime du, @Param("au") LocalDateTime au,
                                   Pageable pageable);
}