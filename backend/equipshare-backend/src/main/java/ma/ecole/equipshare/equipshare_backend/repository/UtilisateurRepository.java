package ma.ecole.equipshare.equipshare_backend.repository;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import ma.ecole.equipshare.equipshare_backend.entity.Role;
import ma.ecole.equipshare.equipshare_backend.entity.Utilisateur;
import java.util.List;


public interface UtilisateurRepository extends JpaRepository<Utilisateur, Long> {
    Optional<Utilisateur> findByEmail(String email);
    boolean existsByEmail(String email);
    Page<Utilisateur> findByNomContainingIgnoreCaseOrPrenomContainingIgnoreCaseOrEmailContainingIgnoreCase(
            String nom, String prenom, String email, Pageable pageable);
    List<Utilisateur> findByRoleAndActifTrue(Role role);
}