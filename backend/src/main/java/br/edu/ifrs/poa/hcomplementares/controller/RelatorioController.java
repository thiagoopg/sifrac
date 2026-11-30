package br.edu.ifrs.poa.hcomplementares.controller;

import br.edu.ifrs.poa.hcomplementares.service.RelatorioAlunoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;

@Tag(name = "Relatórios", description = "Emissão de relatórios e pareceres oficiais em PDF")
@RestController
@RequestMapping("/api/v1/relatorios")
@RequiredArgsConstructor
public class RelatorioController {

    private final RelatorioAlunoService relatorioAlunoService;

    @Operation(
            summary = "Emitir parecer individual de atividades complementares (por aluno)",
            description = "Gera o PDF institucional com cabeçalho do IFRS, síntese de carga horária e atividades deferidas do aluno"
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "PDF gerado com sucesso"),
            @ApiResponse(responseCode = "403", description = "Usuário sem permissão para acessar este aluno"),
            @ApiResponse(responseCode = "404", description = "Aluno não encontrado")
    })
    @PreAuthorize("hasAnyRole('ADMINISTRADOR', 'ADMIN_CAMPUS', 'COORDENADOR', 'ALUNO')")
    @GetMapping(value = "/alunos/{alunoId}/pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<byte[]> gerarParecerPorAluno(@PathVariable Long alunoId) {
        var relatorio = relatorioAlunoService.gerarParecerPorAlunoId(alunoId);
        return buildPdfResponse(relatorio);
    }

    @Operation(
            summary = "Emitir meu parecer individual de atividades complementares",
            description = "Gera o PDF institucional do próprio aluno autenticado"
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "PDF gerado com sucesso"),
            @ApiResponse(responseCode = "403", description = "Apenas discentes possuem vínculo direto de aluno"),
            @ApiResponse(responseCode = "404", description = "Cadastro de aluno não encontrado")
    })
    @PreAuthorize("hasRole('ALUNO')")
    @GetMapping(value = "/meu/pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<byte[]> gerarMeuParecer() {
        var relatorio = relatorioAlunoService.gerarParecerDoAlunoLogado();
        return buildPdfResponse(relatorio);
    }

    private ResponseEntity<byte[]> buildPdfResponse(RelatorioAlunoService.RelatorioPdfGerado relatorio) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDisposition(
                ContentDisposition.attachment()
                        .filename(relatorio.nomeArquivo(), StandardCharsets.UTF_8)
                        .build()
        );
        headers.setContentLength(relatorio.conteudo().length);
        return ResponseEntity.ok()
                .headers(headers)
                .body(relatorio.conteudo());
    }
}
