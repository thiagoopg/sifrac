// Generated from: tests-playwright\features\tipos-hora.feature
import { test } from "playwright-bdd";

test.describe('Gerenciamento de tipos de hora', () => {

  test.describe('O Administrador pode gerenciar os tipos de hora', () => {

    test('Administrador visualiza os tipos de hora cadastrados', { tag: ['@tipos-hora'] }, async ({ Given, When, Then, page }) => { 
      await Given('que estou autenticado como "Administrador"', null, { page }); 
      await When('acesso a administração de "Tipos de Hora"', null, { page }); 
      await Then('devo visualizar os tipos de hora cadastrados', null, { page }); 
    });

    test('Administrador cadastra um novo tipo de hora', { tag: ['@tipos-hora'] }, async ({ Given, When, Then, And, page }) => { 
      await Given('que estou autenticado como "Administrador"', null, { page }); 
      await When('cadastro um novo tipo de hora', null, { page }); 
      await Then('o tipo de hora deve ser cadastrado com sucesso', null, { page }); 
      await And('devo visualizar o tipo de hora cadastrado', null, { page }); 
    });

    test('Administrador edita um tipo de hora', { tag: ['@tipos-hora'] }, async ({ Given, When, Then, And, page }) => { 
      await Given('que estou autenticado como "Administrador"', null, { page }); 
      await And('existe um tipo de hora cadastrado'); 
      await When('edito o tipo de hora', null, { page }); 
      await Then('as alterações do tipo de hora devem ser salvas', null, { page }); 
    });

    test('Administrador exclui um tipo de hora', { tag: ['@tipos-hora'] }, async ({ Given, When, Then, And, page }) => { 
      await Given('que estou autenticado como "Administrador"', null, { page }); 
      await And('existe um tipo de hora cadastrado'); 
      await When('excluo o tipo de hora', null, { page }); 
      await Then('o tipo de hora não deve mais ser exibido na listagem', null, { page }); 
    });

    test('Administrador filtra tipos de hora por campus em cascata', { tag: ['@tipos-hora'] }, async ({ Given, When, Then, And, page }) => { 
      await Given('que estou autenticado como "Administrador"', null, { page }); 
      await When('filtro os tipos de hora pelo campus "CAX"', null, { page }); 
      await Then('o filtro de cursos de tipos de hora deve listar apenas cursos do campus "CAX"', null, { page }); 
      await And('devo visualizar apenas tipos de hora vinculados ao campus "CAX"', null, { page }); 
    });

    test('Administrador filtra tipos de hora por curso e termo de busca', { tag: ['@tipos-hora'] }, async ({ Given, When, Then, page }) => { 
      await Given('que estou autenticado como "Administrador"', null, { page }); 
      await When('filtro os tipos de hora pelo curso "Sistemas para Internet" e busco por "Monitoria"', null, { page }); 
      await Then('devo visualizar apenas tipos de hora do curso "Sistemas para Internet" contendo "Monitoria"', null, { page }); 
    });

  });

  test.describe('O Administrador de Campus pode gerenciar os tipos de hora do seu campus', () => {

    test('Administrador de Campus visualiza os tipos de hora do seu campus', { tag: ['@tipos-hora'] }, async ({ Given, When, Then, page }) => { 
      await Given('que estou autenticado como "Administrador de Campus"', null, { page }); 
      await When('acesso a administração de "Tipos de Hora"', null, { page }); 
      await Then('devo visualizar os tipos de hora do meu campus', null, { page }); 
    });

    test('Administrador de Campus cadastra um tipo de hora', { tag: ['@tipos-hora'] }, async ({ Given, When, Then, page }) => { 
      await Given('que estou autenticado como "Administrador de Campus"', null, { page }); 
      await When('cadastro um tipo de hora para o meu campus', null, { page }); 
      await Then('o tipo de hora deve ser cadastrado com sucesso', null, { page }); 
    });

    test('Administrador de Campus edita um tipo de hora do seu campus', { tag: ['@tipos-hora'] }, async ({ Given, When, Then, And, page }) => { 
      await Given('que estou autenticado como "Administrador de Campus"', null, { page }); 
      await And('existe um tipo de hora vinculado ao meu campus'); 
      await When('edito o tipo de hora', null, { page }); 
      await Then('as alterações do tipo de hora devem ser salvas', null, { page }); 
    });

    test('Administrador de Campus exclui um tipo de hora do seu campus', { tag: ['@tipos-hora'] }, async ({ Given, When, Then, And, page }) => { 
      await Given('que estou autenticado como "Administrador de Campus"', null, { page }); 
      await And('existe um tipo de hora vinculado ao meu campus'); 
      await When('excluo o tipo de hora', null, { page }); 
      await Then('o tipo de hora não deve mais ser exibido na listagem', null, { page }); 
    });

  });

  test.describe('O Aluno pode consultar os tipos de hora do seu curso sem permissão de edição', () => {

    test('Aluno consulta os tipos de hora do curso em modo somente leitura', { tag: ['@tipos-hora'] }, async ({ Given, When, Then, page }) => { 
      await Given('que estou autenticado como "Aluno"', null, { page }); 
      await When('consulto os tipos de hora disponíveis para meu curso', null, { page }); 
      await Then('devo visualizar os tipos de hora em modo somente leitura', null, { page }); 
    });

    test('Usuário visualiza a descrição completa ao passar o cursor sobre o tipo de hora', { tag: ['@tipos-hora'] }, async ({ Given, When, Then, page }) => { 
      await Given('que estou autenticado como "Aluno"', null, { page }); 
      await When('passo o cursor sobre a descrição de um tipo de hora', null, { page }); 
      await Then('devo visualizar o balão com a descrição completa do tipo de hora', null, { page }); 
    });

  });

  test.describe('O cadastro de tipo de hora deve validar os dados obrigatórios', () => {

    test('Usuário tenta cadastrar tipo de hora sem informar os dados obrigatórios', { tag: ['@tipos-hora'] }, async ({ Given, When, Then, And, page }) => { 
      await Given('que estou autenticado como "Administrador"', null, { page }); 
      await When('tento cadastrar um tipo de hora sem informar os dados obrigatórios', null, { page }); 
      await Then('o cadastro não deve ser realizado', null, { page }); 
      await And('devo visualizar as mensagens de validação', null, { page }); 
    });

  });

});

// == technical section ==

test.use({
  $test: [({}, use) => use(test), { scope: 'test', box: true }],
  $uri: [({}, use) => use('tests-playwright\\features\\tipos-hora.feature'), { scope: 'test', box: true }],
  $bddFileData: [({}, use) => use(bddFileData), { scope: "test", box: true }],
});

const bddFileData = [ // bdd-data-start
  {"pwTestLine":8,"pickleLine":13,"tags":["@tipos-hora"],"steps":[{"pwStepLine":9,"gherkinStepLine":14,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Administrador\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Administrador\"","children":[{"start":28,"value":"Administrador","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":10,"gherkinStepLine":15,"keywordType":"Action","textWithKeyword":"Quando acesso a administração de \"Tipos de Hora\"","stepMatchArguments":[{"group":{"start":26,"value":"\"Tipos de Hora\"","children":[{"start":27,"value":"Tipos de Hora","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":11,"gherkinStepLine":16,"keywordType":"Outcome","textWithKeyword":"Então devo visualizar os tipos de hora cadastrados","stepMatchArguments":[]}]},
  {"pwTestLine":14,"pickleLine":18,"tags":["@tipos-hora"],"steps":[{"pwStepLine":15,"gherkinStepLine":19,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Administrador\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Administrador\"","children":[{"start":28,"value":"Administrador","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":16,"gherkinStepLine":20,"keywordType":"Action","textWithKeyword":"Quando cadastro um novo tipo de hora","stepMatchArguments":[]},{"pwStepLine":17,"gherkinStepLine":21,"keywordType":"Outcome","textWithKeyword":"Então o tipo de hora deve ser cadastrado com sucesso","stepMatchArguments":[]},{"pwStepLine":18,"gherkinStepLine":22,"keywordType":"Outcome","textWithKeyword":"E devo visualizar o tipo de hora cadastrado","stepMatchArguments":[]}]},
  {"pwTestLine":21,"pickleLine":24,"tags":["@tipos-hora"],"steps":[{"pwStepLine":22,"gherkinStepLine":25,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Administrador\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Administrador\"","children":[{"start":28,"value":"Administrador","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":23,"gherkinStepLine":26,"keywordType":"Context","textWithKeyword":"E existe um tipo de hora cadastrado","stepMatchArguments":[]},{"pwStepLine":24,"gherkinStepLine":27,"keywordType":"Action","textWithKeyword":"Quando edito o tipo de hora","stepMatchArguments":[]},{"pwStepLine":25,"gherkinStepLine":28,"keywordType":"Outcome","textWithKeyword":"Então as alterações do tipo de hora devem ser salvas","stepMatchArguments":[]}]},
  {"pwTestLine":28,"pickleLine":30,"tags":["@tipos-hora"],"steps":[{"pwStepLine":29,"gherkinStepLine":31,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Administrador\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Administrador\"","children":[{"start":28,"value":"Administrador","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":30,"gherkinStepLine":32,"keywordType":"Context","textWithKeyword":"E existe um tipo de hora cadastrado","stepMatchArguments":[]},{"pwStepLine":31,"gherkinStepLine":33,"keywordType":"Action","textWithKeyword":"Quando excluo o tipo de hora","stepMatchArguments":[]},{"pwStepLine":32,"gherkinStepLine":34,"keywordType":"Outcome","textWithKeyword":"Então o tipo de hora não deve mais ser exibido na listagem","stepMatchArguments":[]}]},
  {"pwTestLine":35,"pickleLine":36,"tags":["@tipos-hora"],"steps":[{"pwStepLine":36,"gherkinStepLine":37,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Administrador\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Administrador\"","children":[{"start":28,"value":"Administrador","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":37,"gherkinStepLine":38,"keywordType":"Action","textWithKeyword":"Quando filtro os tipos de hora pelo campus \"CAX\"","stepMatchArguments":[{"group":{"start":36,"value":"\"CAX\"","children":[{"start":37,"value":"CAX","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":38,"gherkinStepLine":39,"keywordType":"Outcome","textWithKeyword":"Então o filtro de cursos de tipos de hora deve listar apenas cursos do campus \"CAX\"","stepMatchArguments":[{"group":{"start":72,"value":"\"CAX\"","children":[{"start":73,"value":"CAX","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":39,"gherkinStepLine":40,"keywordType":"Outcome","textWithKeyword":"E devo visualizar apenas tipos de hora vinculados ao campus \"CAX\"","stepMatchArguments":[{"group":{"start":58,"value":"\"CAX\"","children":[{"start":59,"value":"CAX","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]}]},
  {"pwTestLine":42,"pickleLine":42,"tags":["@tipos-hora"],"steps":[{"pwStepLine":43,"gherkinStepLine":43,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Administrador\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Administrador\"","children":[{"start":28,"value":"Administrador","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":44,"gherkinStepLine":44,"keywordType":"Action","textWithKeyword":"Quando filtro os tipos de hora pelo curso \"Sistemas para Internet\" e busco por \"Monitoria\"","stepMatchArguments":[{"group":{"start":35,"value":"\"Sistemas para Internet\"","children":[{"start":36,"value":"Sistemas para Internet","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"},{"group":{"start":72,"value":"\"Monitoria\"","children":[{"start":73,"value":"Monitoria","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":45,"gherkinStepLine":45,"keywordType":"Outcome","textWithKeyword":"Então devo visualizar apenas tipos de hora do curso \"Sistemas para Internet\" contendo \"Monitoria\"","stepMatchArguments":[{"group":{"start":46,"value":"\"Sistemas para Internet\"","children":[{"start":47,"value":"Sistemas para Internet","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"},{"group":{"start":80,"value":"\"Monitoria\"","children":[{"start":81,"value":"Monitoria","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]}]},
  {"pwTestLine":52,"pickleLine":50,"tags":["@tipos-hora"],"steps":[{"pwStepLine":53,"gherkinStepLine":51,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Administrador de Campus\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Administrador de Campus\"","children":[{"start":28,"value":"Administrador de Campus","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":54,"gherkinStepLine":52,"keywordType":"Action","textWithKeyword":"Quando acesso a administração de \"Tipos de Hora\"","stepMatchArguments":[{"group":{"start":26,"value":"\"Tipos de Hora\"","children":[{"start":27,"value":"Tipos de Hora","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":55,"gherkinStepLine":53,"keywordType":"Outcome","textWithKeyword":"Então devo visualizar os tipos de hora do meu campus","stepMatchArguments":[]}]},
  {"pwTestLine":58,"pickleLine":55,"tags":["@tipos-hora"],"steps":[{"pwStepLine":59,"gherkinStepLine":56,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Administrador de Campus\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Administrador de Campus\"","children":[{"start":28,"value":"Administrador de Campus","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":60,"gherkinStepLine":57,"keywordType":"Action","textWithKeyword":"Quando cadastro um tipo de hora para o meu campus","stepMatchArguments":[]},{"pwStepLine":61,"gherkinStepLine":58,"keywordType":"Outcome","textWithKeyword":"Então o tipo de hora deve ser cadastrado com sucesso","stepMatchArguments":[]}]},
  {"pwTestLine":64,"pickleLine":60,"tags":["@tipos-hora"],"steps":[{"pwStepLine":65,"gherkinStepLine":61,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Administrador de Campus\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Administrador de Campus\"","children":[{"start":28,"value":"Administrador de Campus","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":66,"gherkinStepLine":62,"keywordType":"Context","textWithKeyword":"E existe um tipo de hora vinculado ao meu campus","stepMatchArguments":[]},{"pwStepLine":67,"gherkinStepLine":63,"keywordType":"Action","textWithKeyword":"Quando edito o tipo de hora","stepMatchArguments":[]},{"pwStepLine":68,"gherkinStepLine":64,"keywordType":"Outcome","textWithKeyword":"Então as alterações do tipo de hora devem ser salvas","stepMatchArguments":[]}]},
  {"pwTestLine":71,"pickleLine":66,"tags":["@tipos-hora"],"steps":[{"pwStepLine":72,"gherkinStepLine":67,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Administrador de Campus\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Administrador de Campus\"","children":[{"start":28,"value":"Administrador de Campus","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":73,"gherkinStepLine":68,"keywordType":"Context","textWithKeyword":"E existe um tipo de hora vinculado ao meu campus","stepMatchArguments":[]},{"pwStepLine":74,"gherkinStepLine":69,"keywordType":"Action","textWithKeyword":"Quando excluo o tipo de hora","stepMatchArguments":[]},{"pwStepLine":75,"gherkinStepLine":70,"keywordType":"Outcome","textWithKeyword":"Então o tipo de hora não deve mais ser exibido na listagem","stepMatchArguments":[]}]},
  {"pwTestLine":82,"pickleLine":75,"tags":["@tipos-hora"],"steps":[{"pwStepLine":83,"gherkinStepLine":76,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Aluno\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Aluno\"","children":[{"start":28,"value":"Aluno","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":84,"gherkinStepLine":77,"keywordType":"Action","textWithKeyword":"Quando consulto os tipos de hora disponíveis para meu curso","stepMatchArguments":[]},{"pwStepLine":85,"gherkinStepLine":78,"keywordType":"Outcome","textWithKeyword":"Então devo visualizar os tipos de hora em modo somente leitura","stepMatchArguments":[]}]},
  {"pwTestLine":88,"pickleLine":80,"tags":["@tipos-hora"],"steps":[{"pwStepLine":89,"gherkinStepLine":81,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Aluno\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Aluno\"","children":[{"start":28,"value":"Aluno","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":90,"gherkinStepLine":82,"keywordType":"Action","textWithKeyword":"Quando passo o cursor sobre a descrição de um tipo de hora","stepMatchArguments":[]},{"pwStepLine":91,"gherkinStepLine":83,"keywordType":"Outcome","textWithKeyword":"Então devo visualizar o balão com a descrição completa do tipo de hora","stepMatchArguments":[]}]},
  {"pwTestLine":98,"pickleLine":88,"tags":["@tipos-hora"],"steps":[{"pwStepLine":99,"gherkinStepLine":89,"keywordType":"Context","textWithKeyword":"Dado que estou autenticado como \"Administrador\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Administrador\"","children":[{"start":28,"value":"Administrador","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":100,"gherkinStepLine":90,"keywordType":"Action","textWithKeyword":"Quando tento cadastrar um tipo de hora sem informar os dados obrigatórios","stepMatchArguments":[]},{"pwStepLine":101,"gherkinStepLine":91,"keywordType":"Outcome","textWithKeyword":"Então o cadastro não deve ser realizado","stepMatchArguments":[]},{"pwStepLine":102,"gherkinStepLine":92,"keywordType":"Outcome","textWithKeyword":"E devo visualizar as mensagens de validação","stepMatchArguments":[]}]},
]; // bdd-data-end