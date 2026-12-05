package ma.ecole.equipshare.equipshare_backend.dto;

import java.util.List;
import org.springframework.data.domain.Page;

public record PageReponse<T>(List<T> contenu, int page, int size, long total, int totalPages) {
    public static <T> PageReponse<T> de(Page<T> p) {
        return new PageReponse<>(p.getContent(), p.getNumber(), p.getSize(),
                p.getTotalElements(), p.getTotalPages());
    }
}