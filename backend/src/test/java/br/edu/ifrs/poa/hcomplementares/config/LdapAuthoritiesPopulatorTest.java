package br.edu.ifrs.poa.hcomplementares.config;

import br.edu.ifrs.poa.hcomplementares.entity.Usuario;
import br.edu.ifrs.poa.hcomplementares.enums.UserProfile;
import br.edu.ifrs.poa.hcomplementares.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.ldap.core.DirContextOperations;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.core.GrantedAuthority;

import java.util.Collection;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class LdapAuthoritiesPopulatorTest {

    @Mock private UsuarioRepository usuarioRepository;

    @InjectMocks private LdapAuthoritiesPopulator populator;

    @Test
    void getGrantedAuthorities_devePreservarPerfilCoordenadorMesmoQuandoDnPadraoPeople() {
        DirContextOperations ctx = mock(DirContextOperations.class);
        when(ctx.getNameInNamespace()).thenReturn("uid=marceloschmitt,ou=people,dc=example,dc=com");

        Usuario coord = Usuario.builder()
                .id(3L)
                .nome("Marcelo Schmitt")
                .loginLdap("marceloschmitt")
                .perfil(UserProfile.COORDENADOR)
                .ativo(true)
                .build();
        when(usuarioRepository.findByLoginLdap("marceloschmitt")).thenReturn(Optional.of(coord));

        Collection<? extends GrantedAuthority> authorities =
                populator.getGrantedAuthorities(ctx, "marceloschmitt");

        assertThat(authorities).extracting(GrantedAuthority::getAuthority)
                .containsExactly("ROLE_COORDENADOR");
        assertThat(coord.getPerfil()).isEqualTo(UserProfile.COORDENADOR);
        verify(usuarioRepository, never()).save(coord);
    }

    @Test
    void getGrantedAuthorities_deveBloquearUsuarioInativo() {
        DirContextOperations ctx = mock(DirContextOperations.class);
        when(ctx.getNameInNamespace()).thenReturn("uid=inativo,ou=people,dc=example,dc=com");

        Usuario inativo = Usuario.builder()
                .id(9L)
                .nome("Inativo")
                .loginLdap("inativo")
                .perfil(UserProfile.ALUNO)
                .ativo(false)
                .build();
        when(usuarioRepository.findByLoginLdap("inativo")).thenReturn(Optional.of(inativo));

        assertThatThrownBy(() -> populator.getGrantedAuthorities(ctx, "inativo"))
                .isInstanceOf(DisabledException.class);
    }
}
