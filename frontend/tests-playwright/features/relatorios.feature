# language: pt

@relatorios
Funcionalidade: Emissão de relatório PDF de atividades complementares

  Como usuário autorizado do SIFRAC
  Quero emitir o relatório de atividades complementares em PDF
  Para consultar ou comprovar a situação das horas complementares

  Regra: O Aluno pode emitir seu próprio relatório em PDF

    Cenário: Aluno emite seu relatório PDF pelo Dashboard
      Dado que estou autenticado como "Aluno"
      Quando emito meu relatório em PDF pelo Dashboard
      Então o arquivo PDF deve ser baixado com conteúdo institucional válido
      E o texto do PDF deve identificar a emissão pelo "Thiago Adriel Oliveira de Lima"

    Cenário: Aluno emite seu relatório PDF pela tela de Solicitações
      Dado que estou autenticado como "Aluno"
      Quando emito meu relatório em PDF pela tela de Solicitações
      Então o arquivo PDF deve ser baixado com conteúdo institucional válido

  Regra: Coordenador e Administrador podem emitir o relatório PDF de alunos

    Cenário: Coordenador emite o relatório PDF de um aluno pelas Solicitações
      Dado que estou autenticado como "Coordenador"
      Quando emito o relatório PDF de um aluno pela tela de Solicitações
      Então o arquivo PDF deve ser baixado com conteúdo institucional válido
      E o texto do PDF deve identificar a emissão pelo "Coordenador de Curso"

    Cenário: Administrador emite o relatório PDF pela listagem de Alunos
      Dado que estou autenticado como "Administrador"
      Quando emito o relatório PDF de um aluno pela tela de Alunos
      Então o arquivo PDF deve ser baixado com conteúdo institucional válido
      E o texto do PDF deve identificar a emissão pelo "Administrador do Sistema"
