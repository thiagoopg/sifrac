package br.edu.ifrs.poa.hcomplementares.config;

import com.unboundid.ldap.listener.InMemoryDirectoryServer;
import com.unboundid.ldap.listener.InMemoryDirectoryServerConfig;
import com.unboundid.ldap.listener.InMemoryListenerConfig;
import com.unboundid.ldif.LDIFReader;
import jakarta.annotation.PreDestroy;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;

import java.io.InputStream;
import java.net.InetAddress;

/**
 * Servidor LDAP em memória (UnboundID) para ambiente de demonstração em nuvem (Render/Railway),
 * permitindo autenticar os usuários do seed via protocolo LDAP real em um único container.
 */
@Slf4j
@Configuration
@ConditionalOnProperty(name = "app.ldap.embedded.enabled", havingValue = "true")
public class EmbeddedLdapDemoConfig {

    private InMemoryDirectoryServer directoryServer;

    @Bean
    public InMemoryDirectoryServer embeddedLdapServer(
            @Value("${app.ldap.embedded.port:3890}") int port,
            @Value("${ldap.base-dn:dc=example,dc=com}") String baseDn,
            @Value("${ldap.manager-dn:uid=admin,ou=people,dc=example,dc=com}") String managerDn,
            @Value("${ldap.manager-password:senha123}") String managerPassword
    ) throws Exception {
        InMemoryDirectoryServerConfig config = new InMemoryDirectoryServerConfig(baseDn);
        config.setSchema(null);
        config.addAdditionalBindCredentials(managerDn, managerPassword);
        config.setListenerConfigs(
                InMemoryListenerConfig.createLDAPConfig(
                        "embedded-ldap",
                        InetAddress.getLoopbackAddress(),
                        port,
                        null
                )
        );

        InMemoryDirectoryServer server = new InMemoryDirectoryServer(config);
        ClassPathResource ldifResource = new ClassPathResource("ldap/demo-users.ldif");
        try (InputStream is = ldifResource.getInputStream();
             LDIFReader reader = new LDIFReader(is)) {
            server.importFromLDIF(true, reader);
        }

        server.startListening();
        this.directoryServer = server;
        log.info("[LDAP-DEMO] Servidor LDAP embutido iniciado em 127.0.0.1:{} (baseDn={})",
                server.getListenPort(), baseDn);
        return server;
    }

    @PreDestroy
    public void stop() {
        if (this.directoryServer != null) {
            this.directoryServer.shutDown(true);
        }
    }
}
