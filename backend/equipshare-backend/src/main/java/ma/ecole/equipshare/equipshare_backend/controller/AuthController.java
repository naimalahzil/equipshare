package ma.ecole.equipshare.equipshare_backend.controller;

import java.util.Map;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.*;
import ma.ecole.equipshare.equipshare_backend.entity.Utilisateur;
import ma.ecole.equipshare.equipshare_backend.repository.UtilisateurRepository;
import ma.ecole.equipshare.equipshare_backend.security.JwtService;

@RestController
@RequestMapping("/auth")
public class AuthController {

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String motDePasse) {}
    public record LoginResponse(String token) {}
    public record Profil(Long id, String nom, String prenom, String email, String role) {}

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UtilisateurRepository repository;

    public AuthController(AuthenticationManager authenticationManager, JwtService jwtService,
                          UtilisateurRepository repository) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.repository = repository;
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.motDePasse()));
        return new LoginResponse(jwtService.generer(request.email()));
    }

    @GetMapping("/me")
    public Profil me(Authentication authentication) {
        Utilisateur u = repository.findByEmail(authentication.getName()).orElseThrow();
        return new Profil(u.getId(), u.getNom(), u.getPrenom(), u.getEmail(), u.getRole().name());
    }

    @ExceptionHandler(AuthenticationException.class)
    @ResponseStatus(HttpStatus.UNAUTHORIZED)
    public Map<String, String> echecConnexion() {
        return Map.of("message", "Email ou mot de passe incorrect");
    }
}