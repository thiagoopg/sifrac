// Generated from: tests-playwright\features\solicitacoes.feature
import { test } from "playwright-bdd";

test.describe('Gerenciamento de solicitações de horas complementares', () => {

  test.describe('Usuários autorizados podem consultar solicitações', () => {

    test('Administrador visualiza as solicitações', { tag: ['@solicitacoes'] }, async ({ Given, When, Then, page }) => { 
      await Given('que estou autenticado como "Administrador"', null, { page }); 
      await When('acesso as Solicitações', null, { page }); 
      await Then('devo visualizar as solicitações cadastradas', null, { page }); 
    });

    test('Administrador de Campus visualiza as solicitações', { tag: ['@solicitacoes'] }, async ({ Given, When, Then, page }) => { 
      await Given('que estou autenticado como "Administrador de Campus"', null, { page }); 
      await When('acesso as Solicitações', null, { page }); 
      await Then('devo visualizar as solicitações disponíveis', null, { page }); 
    });

    test('Coordenador visualiza as solicitações', { tag: ['@solicitacoes'] }, async ({ Given, When, Then, page }) => { 
      await Given('que estou autenticado como "Coordenador"', null, { page }); 
      await When('acesso as Solicitações', null, { page }); 
      await Then('devo visualizar as solicitações disponíveis', null, { page }); 
    });

    test('Aluno visualiza somente suas solicitações', { tag: ['@solicitacoes'] }, async ({ Given, When, Then, And, page }) => { 
      await Given('que estou autenticado como "Aluno"', null, { page }); 
      await And('existem solicitações de diferentes alunos'); 
      await When('acesso as Solicitações', null, { page }); 
      await Then('devo visualizar somente minhas solicitações', null, { page }); 
    });

  });

  test.describe('O usuário pode filtrar solicitações', () => {

    test('Usuário filtra solicitações por status', { tag: ['@solicitacoes'] }, async ({ Given, When, Then, And, page }) => { 
      await Given('que estou autenticado no sistema', null, { page }); 
      await And('existem solicitações com diferentes status'); 
      await When('filtro as solicitações por status', null, { page }); 
      await Then('devo visualizar somente as solicitações correspondentes ao status selecionado', null, { page }); 
    });

    test('Usuário filtra solicitações por período', { tag: ['@solicitacoes'] }, async ({ Given, When, Then, And, page }) => { 
      await Given('que estou autenticado no sistema', null, { page }); 
      await And('existem solicitações cadastradas em diferentes períodos'); 
      await When('filtro as solicitações por período', null, { page }); 
      await Then('devo visualizar somente as solicitações correspondentes ao período selecionado', null, { page }); 
    });

    test('Administrador filtra solicitações por campus em cascata', { tag: ['@solicitacoes'] }, async ({ Given, When, Then, And, page }) => { 
      await Given('que estou autenticado como "Administrador"', null, { page }); 
      await When('filtro as solicitações pelo campus "CAX"', null, { page }); 
      await Then('o filtro de cursos das solicitações deve listar apenas cursos do campus "CAX"', null, { page }); 
      await And('não devo visualizar solicitações de outros campi como "POA"', null, { page }); 
    });

    test('Administrador filtra solicitações por campus, curso e termo de busca', { tag: ['@solicitacoes'] }, async ({ Given, When, Then, page }) => { 
      await Given('que estou autenticado como "Administrador"', null, { page }); 
      await When('filtro as solicitações pelo campus "POA", curso "Sistemas para Internet" e busco por "Thiago"', null, { page }); 
      await Then('devo visualizar apenas solicitações do curso "Sistemas para Internet" no campus "POA" contendo "Thiago"', null, { page }); 
    });

  });

  test.describe('O Aluno pode cadastrar uma solicitação', () => {

    test('Aluno cadastra uma solicitação', { tag: ['@solicitacoes'] }, async ({ Given, When, Then, And, page }) => { 
      await Given('que estou autenticado como "Aluno"', null, { page }); 
      await When('cadastro uma solicitação de horas complementares', null, { page }); 
      await Then('a solicitação deve ser cadastrada com sucesso', null, { page }); 
      await And('a solicitação deve ficar com status Pendente', null, { page }); 
    });

    test('Aluno visualiza a descrição da regra ao selecionar o tipo de hora na solicitação', { tag: ['@solicitacoes'] }, async ({ Given, When, Then, page }) => { 
      await Given('que estou autenticado como "Aluno"', null, { page }); 
      await When('abro o formulário de nova solicitação e seleciono o tipo "Monitoria"', null, { page }); 
      await Then('devo visualizar as orientações do tipo de hora selecionado no formulário', null, { page }); 
    });

    test('Aluno deve informar os dados obrigatórios da solicitação', { tag: ['@solicitacoes'] }, async ({ Given, When, Then, And, page }) => { 
      await Given('que estou autenticado como "Aluno"', null, { page }); 
      await When('tento cadastrar uma solicitação sem informar os dados obrigatórios', null, { page }); 
      await Then('a solicitação não deve ser cadastrada', null, { page }); 
      await And('devo visualizar as mensagens de validação', null, { page }); 
    });

  });

  test.describe('O Aluno pode consultar os dados da sua solicitação', () => {

    test('Aluno visualiza os detalhes de uma solicitação', { tag: ['@solicitacoes'] }, async ({ Given, When, Then, And, page }) => { 
      await Given('que estou autenticado como "Aluno"', null, { page }); 
      await And('existe uma solicitação cadastrada pelo aluno'); 
      await When('acesso os detalhes da solicitação', null, { page }); 
      await Then('devo visualizar os dados da solicitação', null, { page }); 
    });

    test('Aluno visualiza o status da solicitação', { tag: ['@solicitacoes'] }, async ({ Given, When, Then, And, page }) => { 
      await Given('que estou autenticado como "Aluno"', null, { page }); 
      await And('existe uma solicitação cadastrada pelo aluno'); 
      await When('acesso os detalhes da solicitação', null, { page }); 
      await Then('devo visualizar o status da solicitação', null, { page }); 
    });

  });

  test.describe('Apenas o Coordenador pode avaliar solicitações', () => {

    test('Coordenador avalia uma solicitação pendente', { tag: ['@solicitacoes'] }, async ({ Given, When, Then, And, page, request }) => { 
      await Given('que estou autenticado como "Coordenador"', null, { page }); 
      await And('existe uma solicitação pendente', null, { request }); 
      await When('avalio a solicitação', null, { page }); 
      await Then('a solicitação deve ter seu status atualizado', null, { page }); 
    });

    test('Coordenador pode deferir uma solicitação', { tag: ['@solicitacoes'] }, async ({ Given, When, Then, And, page, request }) => { 
      await Given('que estou autenticado como "Coordenador"', null, { page }); 
      await And('existe uma solicitação pendente', null, { request }); 
      await When('defiro a solicitação', null, { page }); 
      await Then('a solicitação deve ficar com status Deferido', null, { page }); 
    });

    test('Coordenador pode indeferir uma solicitação', { tag: ['@solicitacoes'] }, async ({ Given, When, Then, And, page, request }) => { 
      await Given('que estou autenticado como "Coordenador"', null, { page }); 
      await And('existe uma solicitação pendente', null, { request }); 
      await When('indefiro a solicitação', null, { page }); 
      await Then('a solicitação deve ficar com status Indeferido', null, { page }); 
    });

  });

  test.describe('Usuários que não são Coordenadores não podem avaliar solicitações', () => {

    test('Administrador não pode avaliar uma solicitação', { tag: ['@solicitacoes'] }, async ({ Given, When, Then, And, page, request }) => { 
      await Given('que estou autenticado como "Administrador"', null, { page }); 
      await And('existe uma solicitação pendente', null, { request }); 
      await When('acesso os detalhes da solicitação', null, { page }); 
      await Then('não devo visualizar a opção de avaliação', null, { page }); 
    });

    test('Aluno não pode avaliar uma solicitação', { tag: ['@solicitacoes'] }, async ({ Given, When, Then, And, page, request }) => { 
      await Given('que estou autenticado como "Aluno"', null, { page }); 
      await And('existe uma solicitação pendente', null, { request }); 
      await When('acesso os detalhes da solicitação', null, { page }); 
      await Then('não devo visualizar a opção de avaliação', null, { page }); 
    });

  });

  test.describe('O usuário pode consultar o histórico da solicitação', () => {

    test('Aluno consulta o histórico de uma solicitação', { tag: ['@solicitacoes'] }, async ({ Given, When, Then, And, page }) => { 
      await Given('que estou autenticado como "Aluno"', null, { page }); 
      await And('existe uma solicitação cadastrada pelo aluno'); 
      await When('acesso o histórico da solicitação', null, { page }); 
      await Then('devo visualizar o histórico de alterações da solicitação', null, { page }); 
    });

    test('Coordenador consulta o histórico de uma solicitação', { tag: ['@solicitacoes'] }, async ({ Given, When, Then, And, page }) => { 
      await Given('que estou autenticado como "Coordenador"', null, { page }); 
      await And('existe uma solicitação cadastrada'); 
      await When('acesso o histórico da solicitação', null, { page }); 
      await Then('devo visualizar o histórico de alterações da solicitação', null, { page }); 
    });

  });

});

// == technical section ==

test.use({
  $test: [({}, use) => use(test), { scope: 'test', box: true }],
  $uri: [({}, use) => use('tests-playwright\\features\\solicitacoes.feature'), { scope: 'test', box: true }],
  $bddFileData: [({}, use) => use(bddFileData), { scope: "test", box: true }],
});

const bddFileData = [ // bdd-data-start
  {"pwTestLine":8,"pickleLine":13,"tags":["@solicitacoes"],"steps":[{"pwStepLine":9,"gherkinStepLine":14,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Administrador\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Administrador\"","children":[{"start":28,"value":"Administrador","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":10,"gherkinStepLine":15,"keywordType":"Action","textWithKeyword":"Quando acesso as Solicitações","stepMatchArguments":[]},{"pwStepLine":11,"gherkinStepLine":16,"keywordType":"Outcome","textWithKeyword":"Então devo visualizar as solicitações cadastradas","stepMatchArguments":[]}]},
  {"pwTestLine":14,"pickleLine":18,"tags":["@solicitacoes"],"steps":[{"pwStepLine":15,"gherkinStepLine":19,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Administrador de Campus\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Administrador de Campus\"","children":[{"start":28,"value":"Administrador de Campus","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":16,"gherkinStepLine":20,"keywordType":"Action","textWithKeyword":"Quando acesso as Solicitações","stepMatchArguments":[]},{"pwStepLine":17,"gherkinStepLine":21,"keywordType":"Outcome","textWithKeyword":"Então devo visualizar as solicitações disponíveis","stepMatchArguments":[]}]},
  {"pwTestLine":20,"pickleLine":23,"tags":["@solicitacoes"],"steps":[{"pwStepLine":21,"gherkinStepLine":24,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Coordenador\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Coordenador\"","children":[{"start":28,"value":"Coordenador","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":22,"gherkinStepLine":25,"keywordType":"Action","textWithKeyword":"Quando acesso as Solicitações","stepMatchArguments":[]},{"pwStepLine":23,"gherkinStepLine":26,"keywordType":"Outcome","textWithKeyword":"Então devo visualizar as solicitações disponíveis","stepMatchArguments":[]}]},
  {"pwTestLine":26,"pickleLine":28,"tags":["@solicitacoes"],"steps":[{"pwStepLine":27,"gherkinStepLine":29,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Aluno\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Aluno\"","children":[{"start":28,"value":"Aluno","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":28,"gherkinStepLine":30,"keywordType":"Context","textWithKeyword":"E existem solicitações de diferentes alunos","stepMatchArguments":[]},{"pwStepLine":29,"gherkinStepLine":31,"keywordType":"Action","textWithKeyword":"Quando acesso as Solicitações","stepMatchArguments":[]},{"pwStepLine":30,"gherkinStepLine":32,"keywordType":"Outcome","textWithKeyword":"Então devo visualizar somente minhas solicitações","stepMatchArguments":[]}]},
  {"pwTestLine":37,"pickleLine":37,"tags":["@solicitacoes"],"steps":[{"pwStepLine":38,"gherkinStepLine":38,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado no sistema","stepMatchArguments":[]},{"pwStepLine":39,"gherkinStepLine":39,"keywordType":"Context","textWithKeyword":"E existem solicitações com diferentes status","stepMatchArguments":[]},{"pwStepLine":40,"gherkinStepLine":40,"keywordType":"Action","textWithKeyword":"Quando filtro as solicitações por status","stepMatchArguments":[]},{"pwStepLine":41,"gherkinStepLine":41,"keywordType":"Outcome","textWithKeyword":"Então devo visualizar somente as solicitações correspondentes ao status selecionado","stepMatchArguments":[]}]},
  {"pwTestLine":44,"pickleLine":43,"tags":["@solicitacoes"],"steps":[{"pwStepLine":45,"gherkinStepLine":44,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado no sistema","stepMatchArguments":[]},{"pwStepLine":46,"gherkinStepLine":45,"keywordType":"Context","textWithKeyword":"E existem solicitações cadastradas em diferentes períodos","stepMatchArguments":[]},{"pwStepLine":47,"gherkinStepLine":46,"keywordType":"Action","textWithKeyword":"Quando filtro as solicitações por período","stepMatchArguments":[]},{"pwStepLine":48,"gherkinStepLine":47,"keywordType":"Outcome","textWithKeyword":"Então devo visualizar somente as solicitações correspondentes ao período selecionado","stepMatchArguments":[]}]},
  {"pwTestLine":51,"pickleLine":49,"tags":["@solicitacoes"],"steps":[{"pwStepLine":52,"gherkinStepLine":50,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Administrador\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Administrador\"","children":[{"start":28,"value":"Administrador","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":53,"gherkinStepLine":51,"keywordType":"Action","textWithKeyword":"Quando filtro as solicitações pelo campus \"CAX\"","stepMatchArguments":[{"group":{"start":35,"value":"\"CAX\"","children":[{"start":36,"value":"CAX","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":54,"gherkinStepLine":52,"keywordType":"Outcome","textWithKeyword":"Então o filtro de cursos das solicitações deve listar apenas cursos do campus \"CAX\"","stepMatchArguments":[{"group":{"start":72,"value":"\"CAX\"","children":[{"start":73,"value":"CAX","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":55,"gherkinStepLine":53,"keywordType":"Outcome","textWithKeyword":"E não devo visualizar solicitações de outros campi como \"POA\"","stepMatchArguments":[{"group":{"start":54,"value":"\"POA\"","children":[{"start":55,"value":"POA","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]}]},
  {"pwTestLine":58,"pickleLine":55,"tags":["@solicitacoes"],"steps":[{"pwStepLine":59,"gherkinStepLine":56,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Administrador\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Administrador\"","children":[{"start":28,"value":"Administrador","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":60,"gherkinStepLine":57,"keywordType":"Action","textWithKeyword":"Quando filtro as solicitações pelo campus \"POA\", curso \"Sistemas para Internet\" e busco por \"Thiago\"","stepMatchArguments":[{"group":{"start":35,"value":"\"POA\"","children":[{"start":36,"value":"POA","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"},{"group":{"start":48,"value":"\"Sistemas para Internet\"","children":[{"start":49,"value":"Sistemas para Internet","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"},{"group":{"start":85,"value":"\"Thiago\"","children":[{"start":86,"value":"Thiago","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":61,"gherkinStepLine":58,"keywordType":"Outcome","textWithKeyword":"Então devo visualizar apenas solicitações do curso \"Sistemas para Internet\" no campus \"POA\" contendo \"Thiago\"","stepMatchArguments":[{"group":{"start":45,"value":"\"Sistemas para Internet\"","children":[{"start":46,"value":"Sistemas para Internet","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"},{"group":{"start":80,"value":"\"POA\"","children":[{"start":81,"value":"POA","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"},{"group":{"start":95,"value":"\"Thiago\"","children":[{"start":96,"value":"Thiago","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]}]},
  {"pwTestLine":68,"pickleLine":63,"tags":["@solicitacoes"],"steps":[{"pwStepLine":69,"gherkinStepLine":64,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Aluno\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Aluno\"","children":[{"start":28,"value":"Aluno","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":70,"gherkinStepLine":65,"keywordType":"Action","textWithKeyword":"Quando cadastro uma solicitação de horas complementares","stepMatchArguments":[]},{"pwStepLine":71,"gherkinStepLine":66,"keywordType":"Outcome","textWithKeyword":"Então a solicitação deve ser cadastrada com sucesso","stepMatchArguments":[]},{"pwStepLine":72,"gherkinStepLine":67,"keywordType":"Outcome","textWithKeyword":"E a solicitação deve ficar com status Pendente","stepMatchArguments":[]}]},
  {"pwTestLine":75,"pickleLine":69,"tags":["@solicitacoes"],"steps":[{"pwStepLine":76,"gherkinStepLine":70,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Aluno\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Aluno\"","children":[{"start":28,"value":"Aluno","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":77,"gherkinStepLine":71,"keywordType":"Action","textWithKeyword":"Quando abro o formulário de nova solicitação e seleciono o tipo \"Monitoria\"","stepMatchArguments":[{"group":{"start":57,"value":"\"Monitoria\"","children":[{"start":58,"value":"Monitoria","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":78,"gherkinStepLine":72,"keywordType":"Outcome","textWithKeyword":"Então devo visualizar as orientações do tipo de hora selecionado no formulário","stepMatchArguments":[]}]},
  {"pwTestLine":81,"pickleLine":74,"tags":["@solicitacoes"],"steps":[{"pwStepLine":82,"gherkinStepLine":75,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Aluno\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Aluno\"","children":[{"start":28,"value":"Aluno","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":83,"gherkinStepLine":76,"keywordType":"Action","textWithKeyword":"Quando tento cadastrar uma solicitação sem informar os dados obrigatórios","stepMatchArguments":[]},{"pwStepLine":84,"gherkinStepLine":77,"keywordType":"Outcome","textWithKeyword":"Então a solicitação não deve ser cadastrada","stepMatchArguments":[]},{"pwStepLine":85,"gherkinStepLine":78,"keywordType":"Outcome","textWithKeyword":"E devo visualizar as mensagens de validação","stepMatchArguments":[]}]},
  {"pwTestLine":92,"pickleLine":83,"tags":["@solicitacoes"],"steps":[{"pwStepLine":93,"gherkinStepLine":84,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Aluno\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Aluno\"","children":[{"start":28,"value":"Aluno","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":94,"gherkinStepLine":85,"keywordType":"Context","textWithKeyword":"E existe uma solicitação cadastrada pelo aluno","stepMatchArguments":[]},{"pwStepLine":95,"gherkinStepLine":86,"keywordType":"Action","textWithKeyword":"Quando acesso os detalhes da solicitação","stepMatchArguments":[]},{"pwStepLine":96,"gherkinStepLine":87,"keywordType":"Outcome","textWithKeyword":"Então devo visualizar os dados da solicitação","stepMatchArguments":[]}]},
  {"pwTestLine":99,"pickleLine":89,"tags":["@solicitacoes"],"steps":[{"pwStepLine":100,"gherkinStepLine":90,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Aluno\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Aluno\"","children":[{"start":28,"value":"Aluno","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":101,"gherkinStepLine":91,"keywordType":"Context","textWithKeyword":"E existe uma solicitação cadastrada pelo aluno","stepMatchArguments":[]},{"pwStepLine":102,"gherkinStepLine":92,"keywordType":"Action","textWithKeyword":"Quando acesso os detalhes da solicitação","stepMatchArguments":[]},{"pwStepLine":103,"gherkinStepLine":93,"keywordType":"Outcome","textWithKeyword":"Então devo visualizar o status da solicitação","stepMatchArguments":[]}]},
  {"pwTestLine":110,"pickleLine":98,"tags":["@solicitacoes"],"steps":[{"pwStepLine":111,"gherkinStepLine":99,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Coordenador\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Coordenador\"","children":[{"start":28,"value":"Coordenador","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":112,"gherkinStepLine":100,"keywordType":"Context","textWithKeyword":"E existe uma solicitação pendente","stepMatchArguments":[]},{"pwStepLine":113,"gherkinStepLine":101,"keywordType":"Action","textWithKeyword":"Quando avalio a solicitação","stepMatchArguments":[]},{"pwStepLine":114,"gherkinStepLine":102,"keywordType":"Outcome","textWithKeyword":"Então a solicitação deve ter seu status atualizado","stepMatchArguments":[]}]},
  {"pwTestLine":117,"pickleLine":104,"tags":["@solicitacoes"],"steps":[{"pwStepLine":118,"gherkinStepLine":105,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Coordenador\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Coordenador\"","children":[{"start":28,"value":"Coordenador","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":119,"gherkinStepLine":106,"keywordType":"Context","textWithKeyword":"E existe uma solicitação pendente","stepMatchArguments":[]},{"pwStepLine":120,"gherkinStepLine":107,"keywordType":"Action","textWithKeyword":"Quando defiro a solicitação","stepMatchArguments":[]},{"pwStepLine":121,"gherkinStepLine":108,"keywordType":"Outcome","textWithKeyword":"Então a solicitação deve ficar com status Deferido","stepMatchArguments":[]}]},
  {"pwTestLine":124,"pickleLine":110,"tags":["@solicitacoes"],"steps":[{"pwStepLine":125,"gherkinStepLine":111,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Coordenador\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Coordenador\"","children":[{"start":28,"value":"Coordenador","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":126,"gherkinStepLine":112,"keywordType":"Context","textWithKeyword":"E existe uma solicitação pendente","stepMatchArguments":[]},{"pwStepLine":127,"gherkinStepLine":113,"keywordType":"Action","textWithKeyword":"Quando indefiro a solicitação","stepMatchArguments":[]},{"pwStepLine":128,"gherkinStepLine":114,"keywordType":"Outcome","textWithKeyword":"Então a solicitação deve ficar com status Indeferido","stepMatchArguments":[]}]},
  {"pwTestLine":135,"pickleLine":119,"tags":["@solicitacoes"],"steps":[{"pwStepLine":136,"gherkinStepLine":120,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Administrador\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Administrador\"","children":[{"start":28,"value":"Administrador","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":137,"gherkinStepLine":121,"keywordType":"Context","textWithKeyword":"E existe uma solicitação pendente","stepMatchArguments":[]},{"pwStepLine":138,"gherkinStepLine":122,"keywordType":"Action","textWithKeyword":"Quando acesso os detalhes da solicitação","stepMatchArguments":[]},{"pwStepLine":139,"gherkinStepLine":123,"keywordType":"Outcome","textWithKeyword":"Então não devo visualizar a opção de avaliação","stepMatchArguments":[]}]},
  {"pwTestLine":142,"pickleLine":125,"tags":["@solicitacoes"],"steps":[{"pwStepLine":143,"gherkinStepLine":126,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Aluno\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Aluno\"","children":[{"start":28,"value":"Aluno","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":144,"gherkinStepLine":127,"keywordType":"Context","textWithKeyword":"E existe uma solicitação pendente","stepMatchArguments":[]},{"pwStepLine":145,"gherkinStepLine":128,"keywordType":"Action","textWithKeyword":"Quando acesso os detalhes da solicitação","stepMatchArguments":[]},{"pwStepLine":146,"gherkinStepLine":129,"keywordType":"Outcome","textWithKeyword":"Então não devo visualizar a opção de avaliação","stepMatchArguments":[]}]},
  {"pwTestLine":153,"pickleLine":134,"tags":["@solicitacoes"],"steps":[{"pwStepLine":154,"gherkinStepLine":135,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Aluno\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Aluno\"","children":[{"start":28,"value":"Aluno","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":155,"gherkinStepLine":136,"keywordType":"Context","textWithKeyword":"E existe uma solicitação cadastrada pelo aluno","stepMatchArguments":[]},{"pwStepLine":156,"gherkinStepLine":137,"keywordType":"Action","textWithKeyword":"Quando acesso o histórico da solicitação","stepMatchArguments":[]},{"pwStepLine":157,"gherkinStepLine":138,"keywordType":"Outcome","textWithKeyword":"Então devo visualizar o histórico de alterações da solicitação","stepMatchArguments":[]}]},
  {"pwTestLine":160,"pickleLine":140,"tags":["@solicitacoes"],"steps":[{"pwStepLine":161,"gherkinStepLine":141,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Coordenador\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Coordenador\"","children":[{"start":28,"value":"Coordenador","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":162,"gherkinStepLine":142,"keywordType":"Context","textWithKeyword":"E existe uma solicitação cadastrada","stepMatchArguments":[]},{"pwStepLine":163,"gherkinStepLine":143,"keywordType":"Action","textWithKeyword":"Quando acesso o histórico da solicitação","stepMatchArguments":[]},{"pwStepLine":164,"gherkinStepLine":144,"keywordType":"Outcome","textWithKeyword":"Então devo visualizar o histórico de alterações da solicitação","stepMatchArguments":[]}]},
]; // bdd-data-end