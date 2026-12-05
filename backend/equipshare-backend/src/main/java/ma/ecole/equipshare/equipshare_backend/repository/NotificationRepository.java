package ma.ecole.equipshare.equipshare_backend.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import ma.ecole.equipshare.equipshare_backend.entity.Notification;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByDestinataireEmailOrderByDateCreationDesc(String email);
}