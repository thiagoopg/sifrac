package br.edu.ifrs.poa.hcomplementares.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Encaminha as rotas da SPA Vue 3 para o index.html quando o frontend
 * está empacotado junto ao backend (deploy unificado em nuvem).
 */
@Controller
public class SpaForwardController {

    @GetMapping({
            "/login",
            "/dashboard",
            "/campus",
            "/cursos",
            "/alunos",
            "/solicitacoes",
            "/solicitacoes/{id}/audit",
            "/tipos-hora",
            "/usuarios",
            "/admin-campus"
    })
    public String forwardSpaRoutes() {
        return "forward:/index.html";
    }
}
