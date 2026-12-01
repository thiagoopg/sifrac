package br.edu.ifrs.poa.hcomplementares;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;

import java.net.CookieManager;
import java.net.ProxySelector;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("cloud")
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:cloud_e2e_test;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE",
        "app.ldap.embedded.port=23890",
        "ldap.url=ldap://127.0.0.1:23890"
})
class CloudProfileIntegrationTest {

    @LocalServerPort
    private int port;

    private String baseUrl() {
        return "http://127.0.0.1:" + port;
    }

    @Test
    void cloudProfile_deveSubirHealthCheckAutenticarViaLdapEGerarPdf() throws Exception {
        HttpClient client = HttpClient.newBuilder()
                .proxy(ProxySelector.of(null))
                .connectTimeout(Duration.ofSeconds(5))
                .cookieHandler(new CookieManager())
                .build();

        // 1. Healthcheck do Render (/actuator/health) deve estar UP sem exigir login
        HttpResponse<String> health = client.send(
                HttpRequest.newBuilder(URI.create(baseUrl() + "/actuator/health")).GET().build(),
                HttpResponse.BodyHandlers.ofString()
        );
        assertThat(health.statusCode()).isEqualTo(200);
        assertThat(health.body()).contains("\"status\":\"UP\"");

        // 2. Login do Coordenador via LDAP embutido
        String formCoord = "username=" + URLEncoder.encode("coordenador", StandardCharsets.UTF_8)
                + "&password=" + URLEncoder.encode("senha123", StandardCharsets.UTF_8);
        HttpResponse<String> loginCoord = client.send(
                HttpRequest.newBuilder(URI.create(baseUrl() + "/api/v1/login"))
                        .header("Content-Type", "application/x-www-form-urlencoded")
                        .POST(HttpRequest.BodyPublishers.ofString(formCoord))
                        .build(),
                HttpResponse.BodyHandlers.ofString()
        );
        assertThat(loginCoord.statusCode()).isEqualTo(200);

        // 3. Confirma que /usuarios/me retorna perfil COORDENADOR preservado
        HttpResponse<String> meCoord = client.send(
                HttpRequest.newBuilder(URI.create(baseUrl() + "/api/v1/usuarios/me")).GET().build(),
                HttpResponse.BodyHandlers.ofString()
        );
        assertThat(meCoord.statusCode()).isEqualTo(200);
        assertThat(meCoord.body()).contains("\"perfil\":\"COORDENADOR\"");

        // 4. Verifica acentuacao e auditoria inicial das solicitacoes de seed (V9)
        HttpResponse<String> solSeed = client.send(
                HttpRequest.newBuilder(URI.create(baseUrl() + "/api/v1/solicitacoes/1")).GET().build(),
                HttpResponse.BodyHandlers.ofString()
        );
        assertThat(solSeed.statusCode()).isEqualTo(200);
        assertThat(solSeed.body()).contains("Curso de Extensão em Desenvolvimento Web");

        HttpResponse<String> auditSeed = client.send(
                HttpRequest.newBuilder(URI.create(baseUrl() + "/api/v1/solicitacoes/1/audit")).GET().build(),
                HttpResponse.BodyHandlers.ofString()
        );
        assertThat(auditSeed.statusCode()).isEqualTo(200);
        assertThat(auditSeed.body()).contains("CRIACAO", "AVALIACAO");

        // 5. Emite o PDF institucional do aluno 1
        HttpResponse<byte[]> pdfCoord = client.send(
                HttpRequest.newBuilder(URI.create(baseUrl() + "/api/v1/relatorios/alunos/1/pdf")).GET().build(),
                HttpResponse.BodyHandlers.ofByteArray()
        );
        assertThat(pdfCoord.statusCode()).isEqualTo(200);
        assertThat(pdfCoord.headers().firstValue("content-type")).hasValueSatisfying(ct -> assertThat(ct).contains("application/pdf"));
        assertThat(new String(pdfCoord.body(), 0, 5, StandardCharsets.US_ASCII)).isEqualTo("%PDF-");

        // 5. Login do Aluno e emissão do próprio parecer (/relatorios/meu/pdf)
        HttpClient alunoClient = HttpClient.newBuilder()
                .proxy(ProxySelector.of(null))
                .connectTimeout(Duration.ofSeconds(5))
                .cookieHandler(new CookieManager())
                .build();
        String formAluno = "username=thiagolima&password=senha123";
        HttpResponse<String> loginAluno = alunoClient.send(
                HttpRequest.newBuilder(URI.create(baseUrl() + "/api/v1/login"))
                        .header("Content-Type", "application/x-www-form-urlencoded")
                        .POST(HttpRequest.BodyPublishers.ofString(formAluno))
                        .build(),
                HttpResponse.BodyHandlers.ofString()
        );
        assertThat(loginAluno.statusCode()).isEqualTo(200);

        HttpResponse<byte[]> pdfAluno = alunoClient.send(
                HttpRequest.newBuilder(URI.create(baseUrl() + "/api/v1/relatorios/meu/pdf")).GET().build(),
                HttpResponse.BodyHandlers.ofByteArray()
        );
        assertThat(pdfAluno.statusCode()).isEqualTo(200);
        assertThat(new String(pdfAluno.body(), 0, 5, StandardCharsets.US_ASCII)).isEqualTo("%PDF-");
    }
}
