package ma.ecole.equipshare.equipshare_backend.controller;

import java.util.List;
import org.springframework.web.bind.annotation.*;
import ma.ecole.equipshare.equipshare_backend.entity.Laboratoire;
import ma.ecole.equipshare.equipshare_backend.repository.LaboratoireRepository;

@RestController
@RequestMapping("/laboratoires")
public class LaboratoireController {

    private final LaboratoireRepository repository;

    public LaboratoireController(LaboratoireRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Laboratoire> lister() {
        return repository.findAll();
    }
}