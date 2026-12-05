package ma.ecole.equipshare.equipshare_backend.service;

import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import ma.ecole.equipshare.equipshare_backend.dto.*;
import ma.ecole.equipshare.equipshare_backend.entity.Utilisateur;
import ma.ecole.equipshare.equipshare_backend.repository.UtilisateurRepository;

@Service
@Transactional
public class UtilisateurService {

    private final UtilisateurRepository repository;
    private final PasswordEncoder encoder;

    public UtilisateurService(UtilisateurRepository repository, PasswordEncoder encoder) {
        this.repository = repository;
        this.encoder = encoder;
    }

    public PageReponse<UtilisateurDto> lister(String q, Pageable pageable) {
        var page = repository
                .findByNomContainingIgnoreCaseOrPrenomContainingIgnoreCaseOrEmailContainingIgnoreCase(q, q, q, pageable)
                .map(UtilisateurDto::de);
        return PageReponse.de(page);
    }

    public UtilisateurDto creer(CreationUtilisateur d) {
        verifierEmailLibre(d.email());
        Utilisateur u = new Utilisateur();
        u.setNom(d.nom());
        u.setPrenom(d.prenom());
        u.setEmail(d.email());
        u.setMotDePasse(encoder.encode(d.motDePasse()));
        u.setRole(d.role());
        return UtilisateurDto.de(repository.save(u));
    }

    public UtilisateurDto modifier(Long id, ModificationUtilisateur d) {
        Utilisateur u = trouver(id);
        if (!u.getEmail().equalsIgnoreCase(d.email())) {
            verifierEmailLibre(d.email());
        }
        u.setNom(d.nom());
        u.setPrenom(d.prenom());
        u.setEmail(d.email());
        u.setRole(d.role());
        return UtilisateurDto.de(u);
    }

    public UtilisateurDto changerActivation(Long id, boolean actif, String emailConnecte) {
        Utilisateur u = trouver(id);
        if (!actif && u.getEmail().equals(emailConnecte)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Vous ne pouvez pas désactiver votre propre compte");
        }
        u.setActif(actif);
        return UtilisateurDto.de(u);
    }

    private Utilisateur trouver(Long id) {
        return repository.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
    }

    private void verifierEmailLibre(String email) {
        if (repository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cet email est déjà utilisé");
        }
    }
}