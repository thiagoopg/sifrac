package br.edu.ifrs.poa.hcomplementares.service;

import br.edu.ifrs.poa.hcomplementares.entity.Aluno;
import br.edu.ifrs.poa.hcomplementares.entity.AnexoSolicitacao;
import br.edu.ifrs.poa.hcomplementares.entity.Campus;
import br.edu.ifrs.poa.hcomplementares.entity.Curso;
import br.edu.ifrs.poa.hcomplementares.entity.GrauCurso;
import br.edu.ifrs.poa.hcomplementares.entity.SolicitacaoHoraComplementar;
import br.edu.ifrs.poa.hcomplementares.entity.TipoHoraComplementar;
import br.edu.ifrs.poa.hcomplementares.entity.Usuario;
import br.edu.ifrs.poa.hcomplementares.enums.RequestStatus;
import br.edu.ifrs.poa.hcomplementares.enums.UserProfile;
import br.edu.ifrs.poa.hcomplementares.repository.AlunoRepository;
import br.edu.ifrs.poa.hcomplementares.repository.CursoRepository;
import br.edu.ifrs.poa.hcomplementares.repository.SolicitacaoRepository;
import br.edu.ifrs.poa.hcomplementares.repository.TipoHoraComplementarRepository;
import com.lowagie.text.pdf.PdfReader;
import com.lowagie.text.pdf.parser.PdfTextExtractor;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RelatorioAlunoServiceTest {

    @Mock private AlunoRepository alunoRepository;
    @Mock private SolicitacaoRepository solicitacaoRepository;
    @Mock private TipoHoraComplementarRepository tipoHoraRepository;
    @Mock private CursoRepository cursoRepository;
    @Mock private AuthenticatedUserService authenticatedUserService;

    @InjectMocks private RelatorioAlunoService relatorioAlunoService;

    private Campus criarCampus() {
        return Campus.builder()
                .id(1L)
                .nome("Campus Porto Alegre")
                .sigla("POA")
                .cidade("Porto Alegre")
                .uf("RS")
                .ativo(true)
                .build();
    }

    private Usuario criarCoordenador() {
        return Usuario.builder()
                .id(3L)
                .nome("Coordenador de Curso")
                .email("coordenador@ifrs.edu.br")
                .loginLdap("coordenador")
                .perfil(UserProfile.COORDENADOR)
                .ativo(true)
                .build();
    }

    private Curso criarCurso(Campus campus, Usuario coordenador, int cargaExigida) {
        GrauCurso grau = GrauCurso.builder().id(1L).nome("Tecnólogo").ativo(true).build();
        return Curso.builder()
                .id(1L)
                .campus(campus)
                .grau(grau)
                .nome("Tecnologia em Sistemas para Internet")
                .cargaHorariaAcExigida(cargaExigida)
                .emailCoordenacao("tsi.coordenacao@ifrs.edu.br")
                .coordenador(coordenador)
                .ativo(true)
                .build();
    }

    private Aluno criarAluno(Curso curso) {
        Usuario uAluno = Usuario.builder()
                .id(4L)
                .nome("Thiago Adriel Oliveira de Lima")
                .email("thiago@ifrs.edu.br")
                .loginLdap("thiagolima")
                .perfil(UserProfile.ALUNO)
                .ativo(true)
                .build();
        return Aluno.builder()
                .id(1L)
                .usuario(uAluno)
                .curso(curso)
                .matricula("2024101001")
                .criadoEm(LocalDateTime.of(2026, 3, 10, 9, 0))
                .build();
    }

    private String extrairTextoPdf(byte[] pdfBytes) throws IOException {
        try (PdfReader reader = new PdfReader(pdfBytes)) {
            PdfTextExtractor extractor = new PdfTextExtractor(reader);
            StringBuilder sb = new StringBuilder();
            for (int page = 1; page <= reader.getNumberOfPages(); page++) {
                sb.append(extractor.getTextFromPage(page)).append("\n");
            }
            return sb.toString();
        }
    }

    @Test
    void gerarParecerPorAlunoId_deveGerarPdfInstitucionalComHorasIntegralizadas() throws IOException {
        Campus campus = criarCampus();
        Usuario coordenador = criarCoordenador();
        Curso curso = criarCurso(campus, coordenador, 60);
        Aluno aluno = criarAluno(curso);

        TipoHoraComplementar tipoExtensao = TipoHoraComplementar.builder()
                .id(2L)
                .curso(curso)
                .nome("Curso de Extensão")
                .cargaHorariaMaxima(60)
                .ativo(true)
                .build();

        AnexoSolicitacao anexo = AnexoSolicitacao.builder()
                .id(10L)
                .nomeArquivo("certificado-spring-boot.pdf")
                .urlArquivo("/uploads/solicitacoes/1/certificado-spring-boot.pdf")
                .build();

        SolicitacaoHoraComplementar deferida = SolicitacaoHoraComplementar.builder()
                .id(101L)
                .aluno(aluno)
                .tipoHora(tipoExtensao)
                .titulo("Curso Intensivo de Spring Boot")
                .horasSolicitadas(60)
                .horasDeferidas(60)
                .status(RequestStatus.DEFERIDO)
                .justificativaCoordenador("Certificado validado conforme PPC.")
                .coordenador(coordenador)
                .dataSolicitacao(LocalDateTime.of(2026, 9, 1, 10, 0))
                .dataAvaliacao(LocalDateTime.of(2026, 9, 5, 15, 30))
                .anexos(List.of(anexo))
                .build();

        when(authenticatedUserService.getUsuarioAtual()).thenReturn(coordenador);
        when(alunoRepository.findById(1L)).thenReturn(Optional.of(aluno));
        when(cursoRepository.findAllByCoordenadorId(3L)).thenReturn(List.of(curso));
        when(solicitacaoRepository.findByAlunoIdOrderByDataSolicitacaoDescWithAnexos(1L))
                .thenReturn(List.of(deferida));
        when(tipoHoraRepository.findByCursoId(1L)).thenReturn(List.of(tipoExtensao));

        var relatorio = relatorioAlunoService.gerarParecerPorAlunoId(1L);

        assertThat(relatorio.nomeArquivo()).isEqualTo("relatorio-ac-2024101001.pdf");
        assertThat(new String(relatorio.conteudo(), 0, 5, StandardCharsets.US_ASCII)).isEqualTo("%PDF-");

        String texto = extrairTextoPdf(relatorio.conteudo());
        assertThat(texto).contains(
                "MINISTÉRIO DA EDUCAÇÃO",
                "Instituto Federal de Educação, Ciência e Tecnologia do Rio Grande do Sul",
                "Campus Porto Alegre - Porto Alegre/RS",
                "Relatório de Atividades Complementares",
                "Dados do Aluno",
                "Resumo de Horas",
                "Horas por Tipo de Atividade",
                "Atividades Deferidas",
                "Parecer",
                "Thiago Adriel Oliveira de Lima",
                "2024101001",
                "Tecnologia em Sistemas para Internet",
                "Tecnólogo",
                "Carga horária concluída (100%)",
                "Total de horas deferidas",
                "Curso Intensivo de Spring Boot",
                "certificado-spring-boot.pdf",
                "O aluno Thiago Adriel Oliveira de Lima (matrícula 2024101001) cumpriu a carga horária mínima de 60h",
                "Emitido via SIFRAC por Coordenador de Curso | Código:"
        );
        assertThat(texto).doesNotContain("\u2014", "\u2013", "\u00B7", "SÍNTESE", "QUADRO CONSOLIDADO", "Extrato oficial");
    }

    @Test
    void gerarParecerDoAlunoLogado_deveIndicarEmIntegralizacaoQuandoFaltamHoras() throws IOException {
        Campus campus = criarCampus();
        Usuario coordenador = criarCoordenador();
        Curso curso = criarCurso(campus, coordenador, 180);
        Aluno aluno = criarAluno(curso);

        TipoHoraComplementar tipoEventos = TipoHoraComplementar.builder()
                .id(1L)
                .curso(curso)
                .nome("Participação em Eventos")
                .cargaHorariaMaxima(40)
                .ativo(true)
                .build();

        SolicitacaoHoraComplementar pendente = SolicitacaoHoraComplementar.builder()
                .id(102L)
                .aluno(aluno)
                .tipoHora(tipoEventos)
                .titulo("Semana Acadêmica IFRS")
                .horasSolicitadas(20)
                .status(RequestStatus.PENDENTE)
                .dataSolicitacao(LocalDateTime.of(2026, 10, 1, 9, 0))
                .build();

        when(authenticatedUserService.getUsuarioAtual()).thenReturn(aluno.getUsuario());
        when(alunoRepository.findByUsuarioId(4L)).thenReturn(Optional.of(aluno));
        when(solicitacaoRepository.findByAlunoIdOrderByDataSolicitacaoDescWithAnexos(1L))
                .thenReturn(List.of(pendente));
        when(tipoHoraRepository.findByCursoId(1L)).thenReturn(List.of(tipoEventos));

        var relatorio = relatorioAlunoService.gerarParecerDoAlunoLogado();

        String texto = extrairTextoPdf(relatorio.conteudo());
        assertThat(texto).contains(
                "Situação: Em andamento (0% concluído - faltam 180h)",
                "Nenhuma solicitação deferida até o momento.",
                "faltando 180h para concluir."
        );
        assertThat(texto).doesNotContain("\u2014", "\u2013", "\u00B7");
    }

    @Test
    void gerarParecerPorAlunoId_deveNegarAcessoQuandoAlunoTentaEmitirDeOutroAluno() {
        Campus campus = criarCampus();
        Curso curso = criarCurso(campus, criarCoordenador(), 180);
        Aluno alunoAlvo = criarAluno(curso);

        Usuario outroAluno = Usuario.builder()
                .id(99L)
                .nome("Outro Discente")
                .loginLdap("outro")
                .perfil(UserProfile.ALUNO)
                .ativo(true)
                .build();

        when(authenticatedUserService.getUsuarioAtual()).thenReturn(outroAluno);
        when(alunoRepository.findById(1L)).thenReturn(Optional.of(alunoAlvo));

        assertThatThrownBy(() -> relatorioAlunoService.gerarParecerPorAlunoId(1L))
                .isInstanceOf(AccessDeniedException.class);
    }

    @Test
    void gerarParecerPorAlunoId_deveNegarAcessoQuandoCoordenadorNaoCoordenaCursoDoAluno() {
        Campus campus = criarCampus();
        Curso curso = criarCurso(campus, criarCoordenador(), 180);
        Aluno alunoAlvo = criarAluno(curso);

        Usuario outroCoordenador = Usuario.builder()
                .id(88L)
                .nome("Coordenador de Outro Curso")
                .loginLdap("outrocoord")
                .perfil(UserProfile.COORDENADOR)
                .ativo(true)
                .build();

        when(authenticatedUserService.getUsuarioAtual()).thenReturn(outroCoordenador);
        when(alunoRepository.findById(1L)).thenReturn(Optional.of(alunoAlvo));
        when(cursoRepository.findAllByCoordenadorId(88L)).thenReturn(List.of());

        assertThatThrownBy(() -> relatorioAlunoService.gerarParecerPorAlunoId(1L))
                .isInstanceOf(AccessDeniedException.class);
    }
}
