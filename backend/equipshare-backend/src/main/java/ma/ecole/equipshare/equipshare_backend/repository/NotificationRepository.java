package ma.ecole.equipshare.equipshare_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import ma.ecole.equipshare.equipshare_backend.entity.Notification;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
}