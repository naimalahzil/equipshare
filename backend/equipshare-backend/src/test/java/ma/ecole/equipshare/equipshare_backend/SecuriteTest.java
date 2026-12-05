package ma.ecole.equipshare.equipshare_backend;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class SecuriteTest {

    @Autowired MockMvc mvc;

    @Test
    void sansJetonRetourne401() throws Exception {
        mvc.perform(get("/equipements")).andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "ETUDIANT")
    void etudiantNePeutPasListerLesComptes() throws Exception {
        mvc.perform(get("/utilisateurs")).andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "ETUDIANT")
    void etudiantNePeutPasLireLeJournal() throws Exception {
        mvc.perform(get("/journal")).andExpect(status().isForbidden());
    }
}