package ma.ecole.equipshare.equipshare_backend.repository;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import ma.ecole.equipshare.equipshare_backend.entity.Maintenance;

public interface MaintenanceRepository extends JpaRepository<Maintenance, Long> {

    List<Maintenance> findByEquipementIdOrderByDateDebut(Long equipementId);

    boolean existsByEquipementIdAndDateDebutBeforeAndDateFinAfter(
            Long equipementId, LocalDateTime fin, LocalDateTime debut);
}