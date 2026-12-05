package ma.ecole.equipshare.equipshare_backend.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import ma.ecole.equipshare.equipshare_backend.entity.Role;
import ma.ecole.equipshare.equipshare_backend.entity.Utilisateur;
import ma.ecole.equipshare.equipshare_backend.repository.UtilisateurRepository;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UtilisateurRepository repository;
    private final PasswordEncoder encoder;

    public DataInitializer(UtilisateurRepository repository, PasswordEncoder encoder) {
        this.repository = repository;
        this.encoder = encoder;
    }

    @Override
    public void run(String... args) {
        for (Role role : Role.values()) {
            String email = role.name().toLowerCase() + "@ecole.ma";
            if (!repository.existsByEmail(email)) {
                Utilisateur u = new Utilisateur();
                u.setNom("Demo");
                u.setPrenom(role.name());
                u.setEmail(email);
                u.setMotDePasse(encoder.encode("Demo1234!"));
                u.setRole(role);
                repository.save(u);
            }
        }
    }
}