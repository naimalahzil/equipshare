package ma.ecole.equipshare.equipshare_backend.repository;

import java.util.List;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import ma.ecole.equipshare.equipshare_backend.entity.Projet;

public interface ProjetRepository extends JpaRepository<Projet, Long> {

    @Query("""
        select distinct p from Projet p left join p.membres m
        where p.encadrant.email = :email or m.email = :email
        """)
    List<Projet> mesProjets(@Param("email") String email);
}