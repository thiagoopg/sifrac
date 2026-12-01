-- =====================================================
-- V9: Corrige acentuacao dos seeds e cria auditoria inicial
-- =====================================================

UPDATE solicitacao_hora_complementar
SET titulo = 'Curso de Extensão em Desenvolvimento Web',
    justificativa_coordenador = 'Atividade compatível com o projeto pedagógico do curso.'
WHERE id = 1;

UPDATE solicitacao_hora_complementar
SET titulo = 'Participação no Workshop de Tecnologia'
WHERE id = 2;

UPDATE tipo_hora_complementar
SET descricao = 'Publicações científicas e artigos em eventos ou periódicos'
WHERE descricao = 'Publicações científicas e artigos en eventos ou periódicos';

UPDATE tipo_hora_complementar
SET descricao = 'Atividades de extensão comunitária e projetos sociais'
WHERE descricao = 'Atividades de extension comunitária e projetos sociais';

INSERT INTO request_audit (solicitacao_id, usuario_id, acao, status_anterior, status_novo, descricao, criado_em)
SELECT 1, 4, 'CRIACAO', NULL, 'PENDENTE', 'Solicitação criada pelo aluno.', CURRENT_TIMESTAMP
WHERE EXISTS (SELECT 1 FROM solicitacao_hora_complementar WHERE id = 1)
  AND NOT EXISTS (SELECT 1 FROM request_audit WHERE solicitacao_id = 1 AND acao = 'CRIACAO');

INSERT INTO request_audit (solicitacao_id, usuario_id, acao, status_anterior, status_novo, descricao, criado_em)
SELECT 1, 3, 'AVALIACAO', 'PENDENTE', 'DEFERIDO', 'Atividade compatível com o projeto pedagógico do curso.', CURRENT_TIMESTAMP
WHERE EXISTS (SELECT 1 FROM solicitacao_hora_complementar WHERE id = 1)
  AND NOT EXISTS (SELECT 1 FROM request_audit WHERE solicitacao_id = 1 AND acao = 'AVALIACAO');

INSERT INTO request_audit (solicitacao_id, usuario_id, acao, status_anterior, status_novo, descricao, criado_em)
SELECT 2, 4, 'CRIACAO', NULL, 'PENDENTE', 'Solicitação criada pelo aluno.', CURRENT_TIMESTAMP
WHERE EXISTS (SELECT 1 FROM solicitacao_hora_complementar WHERE id = 2)
  AND NOT EXISTS (SELECT 1 FROM request_audit WHERE solicitacao_id = 2 AND acao = 'CRIACAO');
