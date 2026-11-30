-- =====================================================
-- V8: Ajusta nomenclatura do grau para Tecnólogo e
--     remove nome pessoal do coordenador padrão
-- =====================================================

UPDATE grau_curso
SET nome = 'Tecnólogo',
    descricao = 'Curso Superior de Tecnologia'
WHERE nome = 'Tecnológico';

UPDATE usuario
SET nome = 'Coordenador de Curso',
    email = 'coordenador@ifrs.edu.br',
    login_ldap = 'coordenador'
WHERE login_ldap = 'marceloschmitt';
