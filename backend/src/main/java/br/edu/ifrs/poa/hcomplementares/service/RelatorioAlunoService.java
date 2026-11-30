package br.edu.ifrs.poa.hcomplementares.service;

import br.edu.ifrs.poa.hcomplementares.entity.Aluno;
import br.edu.ifrs.poa.hcomplementares.entity.AnexoSolicitacao;
import br.edu.ifrs.poa.hcomplementares.entity.Campus;
import br.edu.ifrs.poa.hcomplementares.entity.Curso;
import br.edu.ifrs.poa.hcomplementares.entity.SolicitacaoHoraComplementar;
import br.edu.ifrs.poa.hcomplementares.entity.TipoHoraComplementar;
import br.edu.ifrs.poa.hcomplementares.entity.Usuario;
import br.edu.ifrs.poa.hcomplementares.enums.RequestStatus;
import br.edu.ifrs.poa.hcomplementares.exception.ResourceNotFoundException;
import br.edu.ifrs.poa.hcomplementares.repository.AlunoRepository;
import br.edu.ifrs.poa.hcomplementares.repository.CursoRepository;
import br.edu.ifrs.poa.hcomplementares.repository.SolicitacaoRepository;
import br.edu.ifrs.poa.hcomplementares.repository.TipoHoraComplementarRepository;
import com.lowagie.text.Chunk;
import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.Rectangle;
import com.lowagie.text.pdf.ColumnText;
import com.lowagie.text.pdf.PdfContentByte;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPCellEvent;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfPageEventHelper;
import com.lowagie.text.pdf.PdfWriter;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class RelatorioAlunoService {

    private static final Color IFRS_GREEN_DARK = new Color(25, 81, 40);
    private static final Color IFRS_GREEN = new Color(57, 156, 60);
    private static final Color IFRS_GREEN_BG = new Color(236, 248, 238);
    private static final Color IFRS_RED = new Color(202, 30, 37);
    private static final Color AMBER_BG = new Color(254, 249, 231);
    private static final Color AMBER_TEXT = new Color(146, 64, 14);
    private static final Color GRAY_BORDER = new Color(220, 224, 229);
    private static final Color GRAY_HEADER_BG = new Color(243, 245, 247);
    private static final Color GRAY_ZEBRA_BG = new Color(250, 251, 252);
    private static final Color TEXT_DARK = new Color(31, 41, 55);
    private static final Color TEXT_MUTED = new Color(107, 114, 128);

    private static final Locale LOCALE_PT_BR = Locale.forLanguageTag("pt-BR");
    private static final DateTimeFormatter DATA_FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter DATA_HORA_FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy 'às' HH:mm");
    private static final DateTimeFormatter DATA_EXTENSO_FMT = DateTimeFormatter.ofPattern("d 'de' MMMM 'de' yyyy", LOCALE_PT_BR);

    private final AlunoRepository alunoRepository;
    private final SolicitacaoRepository solicitacaoRepository;
    private final TipoHoraComplementarRepository tipoHoraRepository;
    private final CursoRepository cursoRepository;
    private final AuthenticatedUserService authenticatedUserService;

    public record RelatorioPdfGerado(byte[] conteudo, String nomeArquivo) {}

    private record ResumoCategoria(
            String nome,
            Integer limiteMaximo,
            long qtdDeferidas,
            int horasDeferidas
    ) {}

    public RelatorioPdfGerado gerarParecerDoAlunoLogado() {
        Usuario usuarioAtual = authenticatedUserService.getUsuarioAtual();
        Aluno aluno = alunoRepository.findByUsuarioId(usuarioAtual.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Aluno", usuarioAtual.getId()));
        return montarRelatorio(aluno, usuarioAtual);
    }

    public RelatorioPdfGerado gerarParecerPorAlunoId(Long alunoId) {
        Usuario usuarioAtual = authenticatedUserService.getUsuarioAtual();
        Aluno aluno = alunoRepository.findById(alunoId)
                .orElseThrow(() -> new ResourceNotFoundException("Aluno", alunoId));

        if (!podeEmitirRelatorio(usuarioAtual, aluno)) {
            throw new AccessDeniedException("Você não possui permissão para emitir o relatório deste aluno.");
        }

        return montarRelatorio(aluno, usuarioAtual);
    }

    private boolean podeEmitirRelatorio(Usuario usuario, Aluno aluno) {
        return switch (usuario.getPerfil()) {
            case ADMINISTRADOR -> true;
            case ADMIN_CAMPUS -> usuario.getCampus() != null
                    && aluno.getCurso().getCampus().getId().equals(usuario.getCampus().getId());
            case COORDENADOR -> cursoRepository.findAllByCoordenadorId(usuario.getId()).stream()
                    .anyMatch(c -> c.getId().equals(aluno.getCurso().getId()));
            case ALUNO -> aluno.getUsuario().getId().equals(usuario.getId());
        };
    }

    private RelatorioPdfGerado montarRelatorio(Aluno aluno, Usuario emissor) {
        Curso curso = aluno.getCurso();
        Campus campus = curso.getCampus();
        List<SolicitacaoHoraComplementar> todasSolicitacoes =
                solicitacaoRepository.findByAlunoIdOrderByDataSolicitacaoDescWithAnexos(aluno.getId());

        List<SolicitacaoHoraComplementar> deferidas = todasSolicitacoes.stream()
                .filter(s -> s.getStatus() == RequestStatus.DEFERIDO)
                .sorted(Comparator.comparing(SolicitacaoHoraComplementar::getDataSolicitacao))
                .toList();

        int cargaExigida = curso.getCargaHorariaAcExigida() != null ? curso.getCargaHorariaAcExigida() : 0;
        int totalDeferidas = deferidas.stream()
                .mapToInt(s -> s.getHorasDeferidas() != null ? s.getHorasDeferidas() : 0)
                .sum();
        int totalPendentes = todasSolicitacoes.stream()
                .filter(s -> s.getStatus() == RequestStatus.PENDENTE)
                .mapToInt(s -> s.getHorasSolicitadas() != null ? s.getHorasSolicitadas() : 0)
                .sum();
        int horasFaltantes = Math.max(0, cargaExigida - totalDeferidas);
        boolean integralizado = cargaExigida > 0 && totalDeferidas >= cargaExigida;
        int percentual = cargaExigida > 0
                ? Math.min(100, (int) Math.round((totalDeferidas * 100.0) / cargaExigida))
                : 0;

        List<ResumoCategoria> categorias = consolidarCategorias(curso.getId(), deferidas);
        LocalDateTime emitidoEm = LocalDateTime.now();
        String codigoVerificacao = gerarCodigoVerificacao(aluno, totalDeferidas, emitidoEm);

        byte[] pdfBytes = renderizarPdf(
                aluno,
                curso,
                campus,
                emissor,
                deferidas,
                categorias,
                cargaExigida,
                totalDeferidas,
                totalPendentes,
                horasFaltantes,
                integralizado,
                percentual,
                emitidoEm,
                codigoVerificacao
        );

        String matriculaSanitizada = aluno.getMatricula().replaceAll("[^a-zA-Z0-9_-]", "");
        String nomeArquivo = "parecer-atividades-complementares-" + matriculaSanitizada + ".pdf";
        return new RelatorioPdfGerado(pdfBytes, nomeArquivo);
    }

    private List<ResumoCategoria> consolidarCategorias(
            Long cursoId,
            List<SolicitacaoHoraComplementar> deferidas
    ) {
        Map<Long, ResumoCategoria> mapa = new LinkedHashMap<>();

        List<TipoHoraComplementar> tiposDoCurso = tipoHoraRepository.findByCursoId(cursoId).stream()
                .sorted(Comparator.comparing(TipoHoraComplementar::getNome))
                .toList();

        for (TipoHoraComplementar tipo : tiposDoCurso) {
            if (Boolean.TRUE.equals(tipo.getAtivo())) {
                mapa.put(tipo.getId(), new ResumoCategoria(tipo.getNome(), tipo.getCargaHorariaMaxima(), 0, 0));
            }
        }

        Map<Long, List<SolicitacaoHoraComplementar>> porTipo = deferidas.stream()
                .collect(Collectors.groupingBy(s -> s.getTipoHora().getId()));

        for (var entry : porTipo.entrySet()) {
            List<SolicitacaoHoraComplementar> lista = entry.getValue();
            TipoHoraComplementar tipo = lista.get(0).getTipoHora();
            int soma = lista.stream()
                    .mapToInt(s -> s.getHorasDeferidas() != null ? s.getHorasDeferidas() : 0)
                    .sum();
            mapa.put(entry.getKey(), new ResumoCategoria(
                    tipo.getNome(),
                    tipo.getCargaHorariaMaxima(),
                    lista.size(),
                    soma
            ));
        }

        return List.copyOf(mapa.values());
    }

    private byte[] renderizarPdf(
            Aluno aluno,
            Curso curso,
            Campus campus,
            Usuario emissor,
            List<SolicitacaoHoraComplementar> deferidas,
            List<ResumoCategoria> categorias,
            int cargaExigida,
            int totalDeferidas,
            int totalPendentes,
            int horasFaltantes,
            boolean integralizado,
            int percentual,
            LocalDateTime emitidoEm,
            String codigoVerificacao
    ) {
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4, 36f, 36f, 36f, 52f);
            PdfWriter writer = PdfWriter.getInstance(document, baos);
            writer.setPageEvent(new RodapeInstitucionalEvent(emitidoEm, codigoVerificacao));

            document.addTitle("Parecer de Atividades Complementares - " + aluno.getUsuario().getNome());
            document.addAuthor("SIFRAC - IFRS");
            document.addSubject("Relatório Individual de Atividades Complementares");

            document.open();

            adicionarCabecalhoInstitucional(document, campus);
            adicionarTituloDocumento(document);
            adicionarIdentificacaoDiscente(document, aluno, curso, campus, emitidoEm);
            adicionarSinteseCargaHoraria(
                    document,
                    cargaExigida,
                    totalDeferidas,
                    totalPendentes,
                    horasFaltantes,
                    integralizado,
                    percentual
            );
            adicionarTabelaCategorias(document, categorias, totalDeferidas);
            adicionarTabelaAtividadesDeferidas(document, deferidas);
            adicionarParecerFinalEAssinatura(
                    document,
                    aluno,
                    curso,
                    campus,
                    emissor,
                    cargaExigida,
                    totalDeferidas,
                    horasFaltantes,
                    integralizado,
                    emitidoEm,
                    codigoVerificacao
            );

            // Nota de evolução futura: caso deseje mesclar os PDFs comprobatórios (AnexoSolicitacao)
            // ao final deste parecer para anexar no SIPAC, basta abrir o array gerado com PdfReader/PdfCopy.

            document.close();
            return baos.toByteArray();
        } catch (Exception e) {
            throw new IllegalStateException("Erro ao gerar relatório PDF do aluno: " + e.getMessage(), e);
        }
    }

    private void adicionarCabecalhoInstitucional(Document document, Campus campus) throws DocumentException {
        PdfPTable header = new PdfPTable(new float[]{12f, 88f});
        header.setWidthPercentage(100f);

        PdfPCell logoCell = new PdfPCell();
        logoCell.setBorder(Rectangle.NO_BORDER);
        logoCell.setFixedHeight(52f);
        logoCell.setCellEvent(new LogoInstitutoFederalCellEvent());
        header.addCell(logoCell);

        Font fMec = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8.5f, TEXT_MUTED);
        Font fIfrs = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10.5f, IFRS_GREEN_DARK);
        Font fCampus = FontFactory.getFont(FontFactory.HELVETICA, 9f, TEXT_DARK);

        Paragraph textoInst = new Paragraph();
        textoInst.setLeading(13f);
        textoInst.add(new Chunk("MINISTÉRIO DA EDUCAÇÃO\n", fMec));
        textoInst.add(new Chunk("Secretaria de Educação Profissional e Tecnológica\n", fCampus));
        textoInst.add(new Chunk("Instituto Federal de Educação, Ciência e Tecnologia do Rio Grande do Sul\n", fIfrs));
        String nomeCampus = campus.getNome().toLowerCase(LOCALE_PT_BR).startsWith("campus")
                ? campus.getNome()
                : "Campus " + campus.getNome();
        textoInst.add(new Chunk(nomeCampus + " — " + campus.getCidade() + "/" + campus.getUf(), fCampus));

        PdfPCell textCell = new PdfPCell(textoInst);
        textCell.setBorder(Rectangle.NO_BORDER);
        textCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        textCell.setPaddingLeft(6f);
        header.addCell(textCell);

        document.add(header);

        PdfPTable barra = new PdfPTable(new float[]{85f, 15f});
        barra.setWidthPercentage(100f);
        barra.setSpacingBefore(6f);
        barra.setSpacingAfter(12f);

        PdfPCell cVerde = new PdfPCell();
        cVerde.setFixedHeight(3f);
        cVerde.setBackgroundColor(IFRS_GREEN_DARK);
        cVerde.setBorder(Rectangle.NO_BORDER);
        barra.addCell(cVerde);

        PdfPCell cVermelho = new PdfPCell();
        cVermelho.setFixedHeight(3f);
        cVermelho.setBackgroundColor(IFRS_RED);
        cVermelho.setBorder(Rectangle.NO_BORDER);
        barra.addCell(cVermelho);

        document.add(barra);
    }

    private void adicionarTituloDocumento(Document document) throws DocumentException {
        Font fTitulo = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12.5f, IFRS_GREEN_DARK);
        Font fSub = FontFactory.getFont(FontFactory.HELVETICA, 8.5f, TEXT_MUTED);

        Paragraph pTitulo = new Paragraph("RELATÓRIO INDIVIDUAL E PARECER DE ATIVIDADES COMPLEMENTARES", fTitulo);
        pTitulo.setAlignment(Element.ALIGN_CENTER);
        document.add(pTitulo);

        Paragraph pSub = new Paragraph(
                "Extrato oficial consolidado emitido pelo SIFRAC para instrução e registro acadêmico",
                fSub
        );
        pSub.setAlignment(Element.ALIGN_CENTER);
        pSub.setSpacingAfter(12f);
        document.add(pSub);
    }

    private void adicionarIdentificacaoDiscente(
            Document document,
            Aluno aluno,
            Curso curso,
            Campus campus,
            LocalDateTime emitidoEm
    ) throws DocumentException {
        adicionarTituloSecao(document, "1. IDENTIFICAÇÃO DO(A) DISCENTE E VÍNCULO ACADÊMICO");

        PdfPTable grid = new PdfPTable(new float[]{22f, 36f, 18f, 24f});
        grid.setWidthPercentage(100f);
        grid.setSpacingAfter(12f);

        String coordenadorNome = curso.getCoordenador() != null
                ? curso.getCoordenador().getNome()
                : "Coordenação do Curso";
        String grauNome = curso.getGrau() != null ? curso.getGrau().getNome() : "Graduação";

        adicionarParRotuloValor(grid, "Discente:", aluno.getUsuario().getNome(), "Matrícula:", aluno.getMatricula());
        adicionarParRotuloValor(grid, "E-mail Institucional:", aluno.getUsuario().getEmail(), "Campus:", campus.getNome() + " (" + campus.getSigla() + ")");
        adicionarParRotuloValor(grid, "Curso:", curso.getNome(), "Grau:", grauNome);
        adicionarParRotuloValor(grid, "Coordenação:", coordenadorNome, "Emissão:", emitidoEm.format(DATA_HORA_FMT));

        document.add(grid);
    }

    private void adicionarSinteseCargaHoraria(
            Document document,
            int cargaExigida,
            int totalDeferidas,
            int totalPendentes,
            int horasFaltantes,
            boolean integralizado,
            int percentual
    ) throws DocumentException {
        adicionarTituloSecao(document, "2. SÍNTESE DE INTEGRALIZAÇÃO DA CARGA HORÁRIA");

        PdfPTable kpis = new PdfPTable(4);
        kpis.setWidthPercentage(100f);
        kpis.setSpacingAfter(6f);

        kpis.addCell(criarCardKpi("Carga Exigida (PPC)", cargaExigida + "h", TEXT_DARK, GRAY_HEADER_BG));
        kpis.addCell(criarCardKpi("Horas Deferidas", totalDeferidas + "h", IFRS_GREEN_DARK, IFRS_GREEN_BG));
        kpis.addCell(criarCardKpi("Em Análise (Pendentes)", totalPendentes + "h", TEXT_DARK, GRAY_HEADER_BG));
        kpis.addCell(criarCardKpi("Saldo Restante", horasFaltantes + "h", TEXT_DARK, GRAY_HEADER_BG));

        document.add(kpis);

        PdfPTable statusTable = new PdfPTable(1);
        statusTable.setWidthPercentage(100f);
        statusTable.setSpacingAfter(12f);

        String textoSituacao = integralizado
                ? "SITUAÇÃO ATUAL: CARGA HORÁRIA INTEGRALIZADA (" + percentual + "%) — APTO(A) PARA CERTIFICAÇÃO / REGISTRO NO SIPAC"
                : "SITUAÇÃO ATUAL: EM INTEGRALIZAÇÃO (" + percentual + "% CUMPRIDO) — FALTAM " + horasFaltantes + "h PARA ATINGIR O MÍNIMO DO PPC";

        Font fStatus = FontFactory.getFont(
                FontFactory.HELVETICA_BOLD,
                9f,
                integralizado ? IFRS_GREEN_DARK : AMBER_TEXT
        );

        PdfPCell banner = new PdfPCell(new Phrase(textoSituacao, fStatus));
        banner.setHorizontalAlignment(Element.ALIGN_CENTER);
        banner.setPadding(7f);
        banner.setBackgroundColor(integralizado ? IFRS_GREEN_BG : AMBER_BG);
        banner.setBorderColor(integralizado ? IFRS_GREEN : new Color(245, 158, 11));
        banner.setBorderWidth(1f);
        statusTable.addCell(banner);

        document.add(statusTable);
    }

    private void adicionarTabelaCategorias(
            Document document,
            List<ResumoCategoria> categorias,
            int totalDeferidas
    ) throws DocumentException {
        adicionarTituloSecao(document, "3. QUADRO CONSOLIDADO POR MODALIDADE / CATEGORIA");

        PdfPTable tabela = new PdfPTable(new float[]{46f, 18f, 18f, 18f});
        tabela.setWidthPercentage(100f);
        tabela.setSpacingAfter(12f);
        tabela.setHeaderRows(1);

        adicionarCabecalhoColuna(tabela, "Categoria / Modalidade", Element.ALIGN_LEFT);
        adicionarCabecalhoColuna(tabela, "Limite Máx. PPC", Element.ALIGN_CENTER);
        adicionarCabecalhoColuna(tabela, "Qtd. Deferidas", Element.ALIGN_CENTER);
        adicionarCabecalhoColuna(tabela, "Horas Aproveitadas", Element.ALIGN_RIGHT);

        if (categorias.isEmpty()) {
            PdfPCell vazio = new PdfPCell(new Phrase(
                    "Nenhuma modalidade configurada para o curso.",
                    FontFactory.getFont(FontFactory.HELVETICA_OBLIQUE, 8.5f, TEXT_MUTED)
            ));
            vazio.setColspan(4);
            vazio.setPadding(8f);
            vazio.setHorizontalAlignment(Element.ALIGN_CENTER);
            vazio.setBorderColor(GRAY_BORDER);
            tabela.addCell(vazio);
        } else {
            int idx = 0;
            for (ResumoCategoria cat : categorias) {
                Color bg = (idx++ % 2 == 1) ? GRAY_ZEBRA_BG : Color.WHITE;
                String limite = cat.limiteMaximo() != null ? cat.limiteMaximo() + "h" : "Livre";
                adicionarCelulaDado(tabela, cat.nome(), Element.ALIGN_LEFT, bg, false);
                adicionarCelulaDado(tabela, limite, Element.ALIGN_CENTER, bg, false);
                adicionarCelulaDado(tabela, String.valueOf(cat.qtdDeferidas()), Element.ALIGN_CENTER, bg, false);
                adicionarCelulaDado(tabela, cat.horasDeferidas() + "h", Element.ALIGN_RIGHT, bg, cat.horasDeferidas() > 0);
            }

            Font fTotal = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8.5f, IFRS_GREEN_DARK);
            PdfPCell lblTotal = new PdfPCell(new Phrase("TOTAL DE HORAS VALIDADAS", fTotal));
            lblTotal.setColspan(3);
            lblTotal.setPadding(6f);
            lblTotal.setBackgroundColor(IFRS_GREEN_BG);
            lblTotal.setBorderColor(GRAY_BORDER);
            tabela.addCell(lblTotal);

            PdfPCell valTotal = new PdfPCell(new Phrase(totalDeferidas + "h", fTotal));
            valTotal.setHorizontalAlignment(Element.ALIGN_RIGHT);
            valTotal.setPadding(6f);
            valTotal.setBackgroundColor(IFRS_GREEN_BG);
            valTotal.setBorderColor(GRAY_BORDER);
            tabela.addCell(valTotal);
        }

        document.add(tabela);
    }

    private void adicionarTabelaAtividadesDeferidas(
            Document document,
            List<SolicitacaoHoraComplementar> deferidas
    ) throws DocumentException {
        adicionarTituloSecao(document, "4. RELAÇÃO DETALHADA DAS ATIVIDADES DEFERIDAS");

        PdfPTable tabela = new PdfPTable(new float[]{10f, 36f, 20f, 12f, 10f, 12f});
        tabela.setWidthPercentage(100f);
        tabela.setSpacingAfter(14f);
        tabela.setHeaderRows(1);

        adicionarCabecalhoColuna(tabela, "Prot.", Element.ALIGN_CENTER);
        adicionarCabecalhoColuna(tabela, "Atividade / Comprovante / Parecer", Element.ALIGN_LEFT);
        adicionarCabecalhoColuna(tabela, "Categoria", Element.ALIGN_LEFT);
        adicionarCabecalhoColuna(tabela, "Avaliação", Element.ALIGN_CENTER);
        adicionarCabecalhoColuna(tabela, "Solic.", Element.ALIGN_RIGHT);
        adicionarCabecalhoColuna(tabela, "Defer.", Element.ALIGN_RIGHT);

        if (deferidas.isEmpty()) {
            PdfPCell vazio = new PdfPCell(new Phrase(
                    "Nenhuma solicitação de atividade complementar consta como DEFERIDA até a presente data.",
                    FontFactory.getFont(FontFactory.HELVETICA_OBLIQUE, 8.5f, TEXT_MUTED)
            ));
            vazio.setColspan(6);
            vazio.setPadding(10f);
            vazio.setHorizontalAlignment(Element.ALIGN_CENTER);
            vazio.setBorderColor(GRAY_BORDER);
            tabela.addCell(vazio);
        } else {
            Font fRegular = FontFactory.getFont(FontFactory.HELVETICA, 8.5f, TEXT_DARK);
            Font fBold = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8.5f, TEXT_DARK);
            Font fDetalhe = FontFactory.getFont(FontFactory.HELVETICA_OBLIQUE, 7.5f, TEXT_MUTED);

            int idx = 0;
            for (SolicitacaoHoraComplementar s : deferidas) {
                Color bg = (idx++ % 2 == 1) ? GRAY_ZEBRA_BG : Color.WHITE;

                adicionarCelulaDado(tabela, "#" + s.getId(), Element.ALIGN_CENTER, bg, false);

                Paragraph desc = new Paragraph();
                desc.setLeading(11f);
                String titulo = (s.getTitulo() != null && !s.getTitulo().isBlank())
                        ? s.getTitulo()
                        : s.getTipoHora().getNome();
                desc.add(new Chunk(titulo, fBold));

                if (s.getAnexos() != null && !s.getAnexos().isEmpty()) {
                    String nomesAnexos = s.getAnexos().stream()
                            .map(AnexoSolicitacao::getNomeArquivo)
                            .collect(Collectors.joining(", "));
                    desc.add(new Chunk("\nComprovante(s): " + nomesAnexos, fDetalhe));
                }
                if (s.getJustificativaCoordenador() != null && !s.getJustificativaCoordenador().isBlank()) {
                    desc.add(new Chunk("\nObs. Coordenação: " + s.getJustificativaCoordenador(), fDetalhe));
                }
                if (s.getCoordenador() != null) {
                    desc.add(new Chunk("\nAvaliado por: " + s.getCoordenador().getNome(), fDetalhe));
                }

                PdfPCell cDesc = new PdfPCell(desc);
                cDesc.setPadding(5.5f);
                cDesc.setBackgroundColor(bg);
                cDesc.setBorderColor(GRAY_BORDER);
                tabela.addCell(cDesc);

                adicionarCelulaDado(tabela, s.getTipoHora().getNome(), Element.ALIGN_LEFT, bg, false);

                String dataAval = s.getDataAvaliacao() != null
                        ? s.getDataAvaliacao().format(DATA_FMT)
                        : s.getDataSolicitacao().format(DATA_FMT);
                adicionarCelulaDado(tabela, dataAval, Element.ALIGN_CENTER, bg, false);

                PdfPCell cSolic = new PdfPCell(new Phrase((s.getHorasSolicitadas() != null ? s.getHorasSolicitadas() : 0) + "h", fRegular));
                cSolic.setHorizontalAlignment(Element.ALIGN_RIGHT);
                cSolic.setPadding(5.5f);
                cSolic.setBackgroundColor(bg);
                cSolic.setBorderColor(GRAY_BORDER);
                tabela.addCell(cSolic);

                adicionarCelulaDado(
                        tabela,
                        (s.getHorasDeferidas() != null ? s.getHorasDeferidas() : 0) + "h",
                        Element.ALIGN_RIGHT,
                        bg,
                        true
                );
            }
        }

        document.add(tabela);
    }

    private void adicionarParecerFinalEAssinatura(
            Document document,
            Aluno aluno,
            Curso curso,
            Campus campus,
            Usuario emissor,
            int cargaExigida,
            int totalDeferidas,
            int horasFaltantes,
            boolean integralizado,
            LocalDateTime emitidoEm,
            String codigoVerificacao
    ) throws DocumentException {
        adicionarTituloSecao(document, "5. PARECER ACADÊMICO E AUTENTICAÇÃO");

        Font fTexto = FontFactory.getFont(FontFactory.HELVETICA, 9f, TEXT_DARK);
        String textoParecer;
        if (integralizado) {
            textoParecer = String.format(
                    "Declara-se, para fins de instrução processual junto ao SIPAC e demais registros acadêmicos do " +
                    "Instituto Federal de Educação, Ciência e Tecnologia do Rio Grande do Sul (%s), que o(a) discente %s " +
                    "(matrícula %s) cumpriu integralmente a carga horária mínima de %dh exigida no Projeto Pedagógico do " +
                    "Curso de %s, contabilizando %dh de Atividades Complementares devidamente analisadas e deferidas.",
                    campus.getNome(),
                    aluno.getUsuario().getNome(),
                    aluno.getMatricula(),
                    cargaExigida,
                    curso.getNome(),
                    totalDeferidas
            );
        } else {
            textoParecer = String.format(
                    "Declara-se, para fins de acompanhamento acadêmico junto ao Instituto Federal de Educação, Ciência e " +
                    "Tecnologia do Rio Grande do Sul (%s), que o(a) discente %s (matrícula %s) contabiliza até a presente " +
                    "data %dh deferidas de um total de %dh exigidas no Projeto Pedagógico do Curso de %s, restando %dh " +
                    "para a integralização completa do componente de Atividades Complementares.",
                    campus.getNome(),
                    aluno.getUsuario().getNome(),
                    aluno.getMatricula(),
                    totalDeferidas,
                    cargaExigida,
                    curso.getNome(),
                    horasFaltantes
            );
        }

        Paragraph pParecer = new Paragraph(textoParecer, fTexto);
        pParecer.setAlignment(Element.ALIGN_JUSTIFIED);
        pParecer.setLeading(13.5f);
        pParecer.setSpacingAfter(14f);
        document.add(pParecer);

        String localData = campus.getCidade() + "/" + campus.getUf() + ", " + emitidoEm.format(DATA_EXTENSO_FMT) + ".";
        Paragraph pData = new Paragraph(localData, FontFactory.getFont(FontFactory.HELVETICA, 9f, TEXT_DARK));
        pData.setAlignment(Element.ALIGN_RIGHT);
        pData.setSpacingAfter(26f);
        document.add(pData);

        String coordenadorNome = curso.getCoordenador() != null
                ? curso.getCoordenador().getNome()
                : "Coordenação do Curso";

        PdfPTable assinaturaTable = new PdfPTable(new float[]{18f, 64f, 18f});
        assinaturaTable.setWidthPercentage(100f);
        assinaturaTable.setKeepTogether(true);

        PdfPCell leftPad = new PdfPCell();
        leftPad.setBorder(Rectangle.NO_BORDER);
        assinaturaTable.addCell(leftPad);

        Paragraph blocoAssinatura = new Paragraph();
        blocoAssinatura.setAlignment(Element.ALIGN_CENTER);
        blocoAssinatura.setLeading(12f);
        blocoAssinatura.add(new Chunk(coordenadorNome + "\n", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9f, TEXT_DARK)));
        blocoAssinatura.add(new Chunk("Coordenação do Curso de " + curso.getNome() + "\n", FontFactory.getFont(FontFactory.HELVETICA, 8f, TEXT_MUTED)));
        blocoAssinatura.add(new Chunk(
                "Emitido via SIFRAC por " + emissor.getNome() + " | Código: " + codigoVerificacao,
                FontFactory.getFont(FontFactory.HELVETICA, 7.5f, TEXT_MUTED)
        ));

        PdfPCell signCell = new PdfPCell(blocoAssinatura);
        signCell.setBorder(Rectangle.TOP);
        signCell.setBorderColor(TEXT_DARK);
        signCell.setBorderWidth(0.8f);
        signCell.setHorizontalAlignment(Element.ALIGN_CENTER);
        signCell.setPaddingTop(6f);
        assinaturaTable.addCell(signCell);

        PdfPCell rightPad = new PdfPCell();
        rightPad.setBorder(Rectangle.NO_BORDER);
        assinaturaTable.addCell(rightPad);

        document.add(assinaturaTable);
    }

    private void adicionarTituloSecao(Document document, String titulo) throws DocumentException {
        Font fSecao = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9.5f, IFRS_GREEN_DARK);
        Paragraph p = new Paragraph(titulo, fSecao);
        p.setSpacingBefore(2f);
        p.setSpacingAfter(5f);
        document.add(p);
    }

    private void adicionarParRotuloValor(
            PdfPTable grid,
            String rotulo1,
            String valor1,
            String rotulo2,
            String valor2
    ) {
        Font fRotulo = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8f, TEXT_MUTED);
        Font fValor = FontFactory.getFont(FontFactory.HELVETICA, 8.5f, TEXT_DARK);

        PdfPCell l1 = new PdfPCell(new Phrase(rotulo1, fRotulo));
        l1.setBackgroundColor(GRAY_HEADER_BG);
        l1.setBorderColor(GRAY_BORDER);
        l1.setPadding(5f);
        grid.addCell(l1);

        PdfPCell v1 = new PdfPCell(new Phrase(valor1 != null ? valor1 : "—", fValor));
        v1.setBorderColor(GRAY_BORDER);
        v1.setPadding(5f);
        grid.addCell(v1);

        PdfPCell l2 = new PdfPCell(new Phrase(rotulo2, fRotulo));
        l2.setBackgroundColor(GRAY_HEADER_BG);
        l2.setBorderColor(GRAY_BORDER);
        l2.setPadding(5f);
        grid.addCell(l2);

        PdfPCell v2 = new PdfPCell(new Phrase(valor2 != null ? valor2 : "—", fValor));
        v2.setBorderColor(GRAY_BORDER);
        v2.setPadding(5f);
        grid.addCell(v2);
    }

    private PdfPCell criarCardKpi(String rotulo, String valor, Color corValor, Color corFundo) {
        Paragraph p = new Paragraph();
        p.setAlignment(Element.ALIGN_CENTER);
        p.setLeading(13f);
        p.add(new Chunk(rotulo + "\n", FontFactory.getFont(FontFactory.HELVETICA, 7.5f, TEXT_MUTED)));
        p.add(new Chunk(valor, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12f, corValor)));

        PdfPCell cell = new PdfPCell(p);
        cell.setHorizontalAlignment(Element.ALIGN_CENTER);
        cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        cell.setBackgroundColor(corFundo);
        cell.setBorderColor(GRAY_BORDER);
        cell.setPadding(7f);
        return cell;
    }

    private void adicionarCabecalhoColuna(PdfPTable tabela, String texto, int alinhamento) {
        Font f = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8f, Color.WHITE);
        PdfPCell cell = new PdfPCell(new Phrase(texto, f));
        cell.setBackgroundColor(IFRS_GREEN_DARK);
        cell.setBorderColor(IFRS_GREEN_DARK);
        cell.setHorizontalAlignment(alinhamento);
        cell.setPadding(6f);
        tabela.addCell(cell);
    }

    private void adicionarCelulaDado(PdfPTable tabela, String texto, int alinhamento, Color bg, boolean negrito) {
        Font f = negrito
                ? FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8.5f, IFRS_GREEN_DARK)
                : FontFactory.getFont(FontFactory.HELVETICA, 8.5f, TEXT_DARK);
        PdfPCell cell = new PdfPCell(new Phrase(texto != null ? texto : "—", f));
        cell.setHorizontalAlignment(alinhamento);
        cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        cell.setBackgroundColor(bg);
        cell.setBorderColor(GRAY_BORDER);
        cell.setPadding(5.5f);
        tabela.addCell(cell);
    }

    private String gerarCodigoVerificacao(Aluno aluno, int horasDeferidas, LocalDateTime emitidoEm) {
        try {
            String base = aluno.getId() + ":" + aluno.getMatricula() + ":" + horasDeferidas + ":"
                    + emitidoEm.format(DateTimeFormatter.ofPattern("yyyyMMddHHmm"));
            byte[] hash = MessageDigest.getInstance("SHA-256").digest(base.getBytes(StandardCharsets.UTF_8));
            String hex = HexFormat.of().withUpperCase().formatHex(hash);
            return hex.substring(0, 4) + "-" + hex.substring(4, 8) + "-" + hex.substring(8, 12);
        } catch (Exception e) {
            return "SIFRAC-" + aluno.getId();
        }
    }

    /**
     * Desenha o símbolo oficial dos Institutos Federais (grade 3x4: círculo vermelho + 9 blocos verdes).
     */
    private static class LogoInstitutoFederalCellEvent implements PdfPCellEvent {
        private static final int[][] BLOCOS_VERDES = {
                {0, 1}, {0, 2},
                {1, 0}, {1, 1},
                {2, 0}, {2, 1}, {2, 2},
                {3, 0}, {3, 1}
        };

        @Override
        public void cellLayout(PdfPCell cell, Rectangle position, PdfContentByte[] canvases) {
            PdfContentByte cb = canvases[PdfPTable.TEXTCANVAS];
            cb.saveState();

            float size = 9f;
            float gap = 2.6f;
            float gridW = 3 * size + 2 * gap;
            float gridH = 4 * size + 3 * gap;

            float startX = position.getLeft() + (position.getWidth() - gridW) / 2f;
            float topY = position.getTop() - (position.getHeight() - gridH) / 2f;

            // Círculo vermelho (linha 0, coluna 0)
            float cx = startX + size / 2f;
            float cy = topY - size / 2f;
            cb.setColorFill(IFRS_RED);
            cb.circle(cx, cy, size / 2f);
            cb.fill();

            // 9 blocos verdes com cantos suavizados
            cb.setColorFill(IFRS_GREEN);
            for (int[] rc : BLOCOS_VERDES) {
                int row = rc[0];
                int col = rc[1];
                float x = startX + col * (size + gap);
                float y = topY - (row + 1) * size - row * gap;
                cb.roundRectangle(x, y, size, size, 1.8f);
                cb.fill();
            }

            cb.restoreState();
        }
    }

    private static class RodapeInstitucionalEvent extends PdfPageEventHelper {
        private final String textoEsquerda;

        RodapeInstitucionalEvent(LocalDateTime emitidoEm, String codigoVerificacao) {
            this.textoEsquerda = "SIFRAC — IFRS | Emitido em " + emitidoEm.format(DATA_HORA_FMT)
                    + " | Autenticidade: " + codigoVerificacao;
        }

        @Override
        public void onEndPage(PdfWriter writer, Document document) {
            PdfContentByte cb = writer.getDirectContent();
            cb.saveState();
            cb.setColorStroke(GRAY_BORDER);
            cb.setLineWidth(0.6f);
            cb.moveTo(document.left(), document.bottom() - 10f);
            cb.lineTo(document.right(), document.bottom() - 10f);
            cb.stroke();
            cb.restoreState();

            Font fRodape = FontFactory.getFont(FontFactory.HELVETICA, 7.5f, TEXT_MUTED);
            ColumnText.showTextAligned(
                    cb,
                    Element.ALIGN_LEFT,
                    new Phrase(textoEsquerda, fRodape),
                    document.left(),
                    document.bottom() - 22f,
                    0f
            );
            ColumnText.showTextAligned(
                    cb,
                    Element.ALIGN_RIGHT,
                    new Phrase("Página " + writer.getPageNumber(), fRodape),
                    document.right(),
                    document.bottom() - 22f,
                    0f
            );
        }
    }
}
