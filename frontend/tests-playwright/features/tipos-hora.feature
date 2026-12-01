# language: pt

@tipos-hora
Funcionalidade: Gerenciamento de tipos de hora

  Como usuário autorizado
  Quero gerenciar e consultar os tipos de hora
  Para disponibilizar e acompanhar as opções de horas complementares


  Regra: O Administrador pode gerenciar os tipos de hora

    Cenário: Administrador visualiza os tipos de hora cadastrados
      Dado que estou autenticado como "Administrador"
      Quando acesso a administração de "Tipos de Hora"
      Então devo visualizar os tipos de hora cadastrados

    Cenário: Administrador cadastra um novo tipo de hora
      Dado que estou autenticado como "Administrador"
      Quando cadastro um novo tipo de hora
      Então o tipo de hora deve ser cadastrado com sucesso
      E devo visualizar o tipo de hora cadastrado

    Cenário: Administrador edita um tipo de hora
      Dado que estou autenticado como "Administrador"
      E existe um tipo de hora cadastrado
      Quando edito o tipo de hora
      Então as alterações do tipo de hora devem ser salvas

    Cenário: Administrador exclui um tipo de hora
      Dado que estou autenticado como "Administrador"
      E existe um tipo de hora cadastrado
      Quando excluo o tipo de hora
      Então o tipo de hora não deve mais ser exibido na listagem

    Cenário: Administrador filtra tipos de hora por campus em cascata
      Dado que estou autenticado como "Administrador"
      Quando filtro os tipos de hora pelo campus "CAX"
      Então o filtro de cursos de tipos de hora deve listar apenas cursos do campus "CAX"
      E devo visualizar apenas tipos de hora vinculados ao campus "CAX"

    Cenário: Administrador filtra tipos de hora por curso e termo de busca
      Dado que estou autenticado como "Administrador"
      Quando filtro os tipos de hora pelo curso "Sistemas para Internet" e busco por "Monitoria"
      Então devo visualizar apenas tipos de hora do curso "Sistemas para Internet" contendo "Monitoria"


  Regra: O Administrador de Campus pode gerenciar os tipos de hora do seu campus

    Cenário: Administrador de Campus visualiza os tipos de hora do seu campus
      Dado que estou autenticado como "Administrador de Campus"
      Quando acesso a administração de "Tipos de Hora"
      Então devo visualizar os tipos de hora do meu campus

    Cenário: Administrador de Campus cadastra um tipo de hora
      Dado que estou autenticado como "Administrador de Campus"
      Quando cadastro um tipo de hora para o meu campus
      Então o tipo de hora deve ser cadastrado com sucesso

    Cenário: Administrador de Campus edita um tipo de hora do seu campus
      Dado que estou autenticado como "Administrador de Campus"
      E existe um tipo de hora vinculado ao meu campus
      Quando edito o tipo de hora
      Então as alterações do tipo de hora devem ser salvas

    Cenário: Administrador de Campus exclui um tipo de hora do seu campus
      Dado que estou autenticado como "Administrador de Campus"
      E existe um tipo de hora vinculado ao meu campus
      Quando excluo o tipo de hora
      Então o tipo de hora não deve mais ser exibido na listagem


  Regra: O Aluno pode consultar os tipos de hora do seu curso sem permissão de edição

    Cenário: Aluno consulta os tipos de hora do curso em modo somente leitura
      Dado que estou autenticado como "Aluno"
      Quando consulto os tipos de hora disponíveis para meu curso
      Então devo visualizar os tipos de hora em modo somente leitura

    Cenário: Usuário visualiza a descrição completa ao passar o cursor sobre o tipo de hora
      Dado que estou autenticado como "Aluno"
      Quando passo o cursor sobre a descrição de um tipo de hora
      Então devo visualizar o balão com a descrição completa do tipo de hora


  Regra: O cadastro de tipo de hora deve validar os dados obrigatórios

    Cenário: Usuário tenta cadastrar tipo de hora sem informar os dados obrigatórios
      Dado que estou autenticado como "Administrador"
      Quando tento cadastrar um tipo de hora sem informar os dados obrigatórios
      Então o cadastro não deve ser realizado
      E devo visualizar as mensagens de validação
