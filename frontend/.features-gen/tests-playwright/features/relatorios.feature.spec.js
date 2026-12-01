// Generated from: tests-playwright\features\relatorios.feature
import { test } from "playwright-bdd";

test.describe('Emissão de relatório PDF de atividades complementares', () => {

  test.describe('O Aluno pode emitir seu próprio relatório em PDF', () => {

    test('Aluno emite seu relatório PDF pelo Dashboard', { tag: ['@relatorios'] }, async ({ Given, When, Then, And, page }) => { 
      await Given('que estou autenticado como "Aluno"', null, { page }); 
      await When('emito meu relatório em PDF pelo Dashboard', null, { page }); 
      await Then('o arquivo PDF deve ser baixado com conteúdo institucional válido', null, { page }); 
      await And('o texto do PDF deve identificar a emissão pelo "Thiago Adriel Oliveira de Lima"', null, { page }); 
    });

    test('Aluno emite seu relatório PDF pela tela de Solicitações', { tag: ['@relatorios'] }, async ({ Given, When, Then, page }) => { 
      await Given('que estou autenticado como "Aluno"', null, { page }); 
      await When('emito meu relatório em PDF pela tela de Solicitações', null, { page }); 
      await Then('o arquivo PDF deve ser baixado com conteúdo institucional válido', null, { page }); 
    });

  });

  test.describe('Coordenador e Administrador podem emitir o relatório PDF de alunos', () => {

    test('Coordenador emite o relatório PDF de um aluno pelas Solicitações', { tag: ['@relatorios'] }, async ({ Given, When, Then, And, page }) => { 
      await Given('que estou autenticado como "Coordenador"', null, { page }); 
      await When('emito o relatório PDF de um aluno pela tela de Solicitações', null, { page }); 
      await Then('o arquivo PDF deve ser baixado com conteúdo institucional válido', null, { page }); 
      await And('o texto do PDF deve identificar a emissão pelo "Coordenador de Curso"', null, { page }); 
    });

    test('Administrador emite o relatório PDF pela listagem de Alunos', { tag: ['@relatorios'] }, async ({ Given, When, Then, And, page }) => { 
      await Given('que estou autenticado como "Administrador"', null, { page }); 
      await When('emito o relatório PDF de um aluno pela tela de Alunos', null, { page }); 
      await Then('o arquivo PDF deve ser baixado com conteúdo institucional válido', null, { page }); 
      await And('o texto do PDF deve identificar a emissão pelo "Administrador do Sistema"', null, { page }); 
    });

  });

});

// == technical section ==

test.use({
  $test: [({}, use) => use(test), { scope: 'test', box: true }],
  $uri: [({}, use) => use('tests-playwright\\features\\relatorios.feature'), { scope: 'test', box: true }],
  $bddFileData: [({}, use) => use(bddFileData), { scope: "test", box: true }],
});

const bddFileData = [ // bdd-data-start
  {"pwTestLine":8,"pickleLine":12,"tags":["@relatorios"],"steps":[{"pwStepLine":9,"gherkinStepLine":13,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Aluno\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Aluno\"","children":[{"start":28,"value":"Aluno","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":10,"gherkinStepLine":14,"keywordType":"Action","textWithKeyword":"Quando emito meu relatório em PDF pelo Dashboard","stepMatchArguments":[]},{"pwStepLine":11,"gherkinStepLine":15,"keywordType":"Outcome","textWithKeyword":"Então o arquivo PDF deve ser baixado com conteúdo institucional válido","stepMatchArguments":[]},{"pwStepLine":12,"gherkinStepLine":16,"keywordType":"Outcome","textWithKeyword":"E o texto do PDF deve identificar a emissão pelo \"Thiago Adriel Oliveira de Lima\"","stepMatchArguments":[{"group":{"start":47,"value":"\"Thiago Adriel Oliveira de Lima\"","children":[{"start":48,"value":"Thiago Adriel Oliveira de Lima","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]}]},
  {"pwTestLine":15,"pickleLine":18,"tags":["@relatorios"],"steps":[{"pwStepLine":16,"gherkinStepLine":19,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Aluno\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Aluno\"","children":[{"start":28,"value":"Aluno","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":17,"gherkinStepLine":20,"keywordType":"Action","textWithKeyword":"Quando emito meu relatório em PDF pela tela de Solicitações","stepMatchArguments":[]},{"pwStepLine":18,"gherkinStepLine":21,"keywordType":"Outcome","textWithKeyword":"Então o arquivo PDF deve ser baixado com conteúdo institucional válido","stepMatchArguments":[]}]},
  {"pwTestLine":25,"pickleLine":25,"tags":["@relatorios"],"steps":[{"pwStepLine":26,"gherkinStepLine":26,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Coordenador\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Coordenador\"","children":[{"start":28,"value":"Coordenador","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":27,"gherkinStepLine":27,"keywordType":"Action","textWithKeyword":"Quando emito o relatório PDF de um aluno pela tela de Solicitações","stepMatchArguments":[]},{"pwStepLine":28,"gherkinStepLine":28,"keywordType":"Outcome","textWithKeyword":"Então o arquivo PDF deve ser baixado com conteúdo institucional válido","stepMatchArguments":[]},{"pwStepLine":29,"gherkinStepLine":29,"keywordType":"Outcome","textWithKeyword":"E o texto do PDF deve identificar a emissão pelo \"Coordenador de Curso\"","stepMatchArguments":[{"group":{"start":47,"value":"\"Coordenador de Curso\"","children":[{"start":48,"value":"Coordenador de Curso","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]}]},
  {"pwTestLine":32,"pickleLine":31,"tags":["@relatorios"],"steps":[{"pwStepLine":33,"gherkinStepLine":32,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Administrador\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Administrador\"","children":[{"start":28,"value":"Administrador","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":34,"gherkinStepLine":33,"keywordType":"Action","textWithKeyword":"Quando emito o relatório PDF de um aluno pela tela de Alunos","stepMatchArguments":[]},{"pwStepLine":35,"gherkinStepLine":34,"keywordType":"Outcome","textWithKeyword":"Então o arquivo PDF deve ser baixado com conteúdo institucional válido","stepMatchArguments":[]},{"pwStepLine":36,"gherkinStepLine":35,"keywordType":"Outcome","textWithKeyword":"E o texto do PDF deve identificar a emissão pelo \"Administrador do Sistema\"","stepMatchArguments":[{"group":{"start":47,"value":"\"Administrador do Sistema\"","children":[{"start":48,"value":"Administrador do Sistema","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]}]},
]; // bdd-data-end