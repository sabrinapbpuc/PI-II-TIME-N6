/*
 Arquivo: database.sql
 Autor:   Natã Ribeiro Carvalho
 Descrição: .
 */

-- =========================================
-- 1. USUARIO
-- =========================================

CREATE TABLE USUARIO (
    id_usuario NUMBER(10) PRIMARY KEY
        CHECK (id_usuario > 0),

    nome VARCHAR2(255) NOT NULL,
    email VARCHAR2(255) NOT NULL UNIQUE,
    senha_hash VARCHAR2(255) NOT NULL,

    cargo VARCHAR2(30) DEFAULT 'Membro da Equipe' NOT NULL
        CHECK (cargo IN (
            'Administrador',
            'Líder de Projeto',
            'Membro da Equipe'
        ))
);


-- =========================================
-- 2. PROJETO
-- =========================================

CREATE TABLE PROJETO (
    id_projeto NUMBER(10) PRIMARY KEY
        CHECK (id_projeto > 0),

    nome VARCHAR2(255) NOT NULL,
    descricao VARCHAR2(500),
    data_criacao DATE DEFAULT SYSDATE NOT NULL
);


-- =========================================
-- 3. USUARIO_PROJETO
-- =========================================

CREATE TABLE USUARIO_PROJETO (
    projeto_id NUMBER(10) NOT NULL,
    usuario_id NUMBER(10) NOT NULL,
    data_entrada DATE DEFAULT SYSDATE,

    CONSTRAINT pk_usuario_projeto
        PRIMARY KEY (projeto_id, usuario_id),

    CONSTRAINT fk_up_projeto
        FOREIGN KEY (projeto_id)
        REFERENCES PROJETO(id_projeto),

    CONSTRAINT fk_up_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES USUARIO(id_usuario)
);


-- =========================================
-- 4. CATEGORIA
-- =========================================

CREATE TABLE CATEGORIA (
    id_categoria NUMBER(10) PRIMARY KEY
        CHECK (id_categoria > 0),

    nome VARCHAR2(30) NOT NULL UNIQUE
        CHECK (nome IN (
            'Tarefa',
            'Defeito',
            'Melhoria',
            'Documentação'
        ))
);


-- =========================================
-- 5. DEMANDA
-- =========================================

CREATE TABLE DEMANDA (
    id_demanda NUMBER(10) PRIMARY KEY
        CHECK (id_demanda > 0),

    titulo VARCHAR2(255) NOT NULL,
    descricao VARCHAR2(500),

    status VARCHAR2(20) DEFAULT 'Aberta' NOT NULL
        CHECK (status IN (
            'Aberta',
            'Em Andamento',
            'Em Revisão',
            'Concluída',
            'Cancelada'
        )),

    prioridade VARCHAR2(20) DEFAULT 'Baixa' NOT NULL
        CHECK (prioridade IN (
            'Baixa',
            'Média',
            'Alta',
            'Crítica'
        )),

    data_criacao DATE DEFAULT SYSDATE NOT NULL,
    prazo_final DATE NOT NULL,
    data_atualizacao DATE DEFAULT SYSDATE NOT NULL,

    projeto_id NUMBER(10) NOT NULL,
    criador_id NUMBER(10) NOT NULL,
    responsavel_id NUMBER(10),
    categoria_id NUMBER(10) NOT NULL,

    CONSTRAINT fk_demanda_projeto
        FOREIGN KEY (projeto_id)
        REFERENCES PROJETO(id_projeto),

    CONSTRAINT fk_demanda_criador
        FOREIGN KEY (criador_id)
        REFERENCES USUARIO(id_usuario),

    CONSTRAINT fk_demanda_responsavel
        FOREIGN KEY (responsavel_id)
        REFERENCES USUARIO(id_usuario),

    CONSTRAINT fk_demanda_categoria
        FOREIGN KEY (categoria_id)
        REFERENCES CATEGORIA(id_categoria)
);


-- =========================================
-- 6. COMENTARIO
-- =========================================

CREATE TABLE COMENTARIO (
    id_comentario NUMBER(10) PRIMARY KEY
        CHECK (id_comentario > 0),

    conteudo VARCHAR2(500) NOT NULL,
    data_comentario TIMESTAMP DEFAULT SYSTIMESTAMP NOT NULL,

    usuario_id NUMBER(10) NOT NULL,
    demanda_id NUMBER(10) NOT NULL,

    CONSTRAINT fk_comentario_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES USUARIO(id_usuario),

    CONSTRAINT fk_comentario_demanda
        FOREIGN KEY (demanda_id)
        REFERENCES DEMANDA(id_demanda)
);


-- =========================================
-- 7. HISTORICO
-- =========================================

CREATE TABLE HISTORICO (
    id_historico NUMBER(10) PRIMARY KEY
        CHECK (id_historico > 0),

    campo_alterado VARCHAR2(255) NOT NULL,
    valor_anterior VARCHAR2(255),
    valor_novo VARCHAR2(255),

    data_alteracao TIMESTAMP DEFAULT SYSTIMESTAMP NOT NULL,

    usuario_id NUMBER(10) NOT NULL,
    demanda_id NUMBER(10) NOT NULL,

    CONSTRAINT fk_historico_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES USUARIO(id_usuario),

    CONSTRAINT fk_historico_demanda
        FOREIGN KEY (demanda_id)
        REFERENCES DEMANDA(id_demanda)
);


-- =========================================
-- USUARIOS
-- =========================================

INSERT INTO USUARIO (id_usuario, nome, email, senha_hash, cargo)
VALUES (1, 'Ana Silva', 'ana@demonstracao.com', '$2b$12$zJ.wER67Gq1Lhz.GUJuIqOq6bootbLBUUNVR0dvRymjsfX1No97gC', 'Administrador');

INSERT INTO USUARIO (id_usuario, nome, email, senha_hash, cargo)
VALUES (2, 'Carlos Mendes', 'carlos@demonstracao.com', '$2b$12$agD6bB4wJu7sbDfTJa8P3.jpEEWyXbFLLZ49zMf7fsyhF.iUIjVE.', 'Líder de Projeto');

INSERT INTO USUARIO (id_usuario, nome, email, senha_hash, cargo)
VALUES (3, 'Mariana Costa', 'mariana@demonstracao.com', '$2b$12$mrQQw3EwETvHsh22UD0kOuBY8RsUTqq1C1VxINsTfih1yEJjMYWV.', 'Membro da Equipe');

INSERT INTO USUARIO (id_usuario, nome, email, senha_hash, cargo)
VALUES (4, 'Pedro Oliveira', 'pedro@demonstracao.com', '$2b$12$zdWWemxOOl6LxDFDd8vet.pO9dl73TnhpqFnlBQVvQthKWYK5t2KK', 'Membro da Equipe');

-- =========================================
-- PROJETOS
-- =========================================

INSERT INTO PROJETO (id_projeto, nome, descricao)
VALUES (1, 'Projeto Farm+', 'Sistema de gestão e acompanhamento de demandas do projeto Farm+.');

INSERT INTO PROJETO (id_projeto, nome, descricao)
VALUES (2, 'Projeto CEP', 'Sistema relacionado à consulta e gerenciamento de informações de CEP.');

INSERT INTO PROJETO (id_projeto, nome, descricao)
VALUES (3, 'Projeto Lojas Cem', 'Sistema de acompanhamento de demandas do projeto Lojas Cem.');


-- =========================================
-- USUARIO_PROJETO
-- =========================================

-- Projeto Farm+
INSERT INTO USUARIO_PROJETO (projeto_id, usuario_id) VALUES (1, 1);
INSERT INTO USUARIO_PROJETO (projeto_id, usuario_id) VALUES (1, 2);
INSERT INTO USUARIO_PROJETO (projeto_id, usuario_id) VALUES (1, 3);

-- Projeto CEP
INSERT INTO USUARIO_PROJETO (projeto_id, usuario_id) VALUES (2, 1);
INSERT INTO USUARIO_PROJETO (projeto_id, usuario_id) VALUES (2, 2);
INSERT INTO USUARIO_PROJETO (projeto_id, usuario_id) VALUES (2, 4);

-- Projeto Lojas Cem
INSERT INTO USUARIO_PROJETO (projeto_id, usuario_id) VALUES (3, 1);
INSERT INTO USUARIO_PROJETO (projeto_id, usuario_id) VALUES (3, 2);
INSERT INTO USUARIO_PROJETO (projeto_id, usuario_id) VALUES (3, 3);
INSERT INTO USUARIO_PROJETO (projeto_id, usuario_id) VALUES (3, 4);


-- =========================================
-- CATEGORIAS
-- =========================================

INSERT INTO CATEGORIA (id_categoria, nome) VALUES (1, 'Tarefa');
INSERT INTO CATEGORIA (id_categoria, nome) VALUES (2, 'Defeito');
INSERT INTO CATEGORIA (id_categoria, nome) VALUES (3, 'Melhoria');
INSERT INTO CATEGORIA (id_categoria, nome) VALUES (4, 'Documentação');


-- =========================================
-- DEMANDAS
-- =========================================

INSERT INTO DEMANDA (
    id_demanda, titulo, descricao, status, prioridade,
    prazo_final, projeto_id, criador_id, responsavel_id, categoria_id
) VALUES (
    1, 'Desenvolver tela de login',
    'Criar interface de autenticação dos usuários.',
    'Concluída', 'Alta',
    TO_DATE('2026-12-15', 'YYYY-MM-DD'),
    1, 1, 3, 1
);

INSERT INTO DEMANDA (
    id_demanda, titulo, descricao, status, prioridade,
    prazo_final, projeto_id, criador_id, responsavel_id, categoria_id
) VALUES (
    2, 'Corrigir erro na consulta de produtos',
    'Corrigir falha apresentada durante a consulta de produtos.',
    'Em Andamento', 'Crítica',
    TO_DATE('2026-12-20', 'YYYY-MM-DD'),
    1, 2, 3, 2
);

INSERT INTO DEMANDA (
    id_demanda, titulo, descricao, status, prioridade,
    prazo_final, projeto_id, criador_id, responsavel_id, categoria_id
) VALUES (
    3, 'Adicionar filtro de pesquisa',
    'Implementar filtros para facilitar a localização de registros.',
    'Em Revisão', 'Média',
    TO_DATE('2026-12-22', 'YYYY-MM-DD'),
    1, 2, 3, 3
);

INSERT INTO DEMANDA (
    id_demanda, titulo, descricao, status, prioridade,
    prazo_final, projeto_id, criador_id, responsavel_id, categoria_id
) VALUES (
    4, 'Implementar consulta de CEP',
    'Integrar a consulta de CEP com serviço externo.',
    'Aberta', 'Alta',
    TO_DATE('2026-12-28', 'YYYY-MM-DD'),
    2, 1, 4, 1
);

INSERT INTO DEMANDA (
    id_demanda, titulo, descricao, status, prioridade,
    prazo_final, projeto_id, criador_id, responsavel_id, categoria_id
) VALUES (
    5, 'Corrigir preenchimento automático',
    'Investigar falhas no preenchimento dos campos de endereço.',
    'Cancelada', 'Baixa',
    TO_DATE('2026-12-18', 'YYYY-MM-DD'),
    2, 2, 4, 2
);

INSERT INTO DEMANDA (
    id_demanda, titulo, descricao, status, prioridade,
    prazo_final, projeto_id, criador_id, responsavel_id, categoria_id
) VALUES (
    6, 'Documentar endpoints da API',
    'Registrar os endpoints disponíveis e seus parâmetros.',
    'Aberta', 'Média',
    TO_DATE('2027-01-10', 'YYYY-MM-DD'),
    2, 2, NULL, 4
);

INSERT INTO DEMANDA (
    id_demanda, titulo, descricao, status, prioridade,
    prazo_final, projeto_id, criador_id, responsavel_id, categoria_id
) VALUES (
    7, 'Criar painel de indicadores',
    'Desenvolver painel com indicadores de desempenho.',
    'Em Andamento', 'Alta',
    TO_DATE('2027-01-05', 'YYYY-MM-DD'),
    3, 1, 3, 1
);

INSERT INTO DEMANDA (
    id_demanda, titulo, descricao, status, prioridade,
    prazo_final, projeto_id, criador_id, responsavel_id, categoria_id
) VALUES (
    8, 'Melhorar desempenho da listagem',
    'Otimizar o carregamento e a consulta das demandas.',
    'Aberta', 'Crítica',
    TO_DATE('2027-01-12', 'YYYY-MM-DD'),
    3, 2, 4, 3
);

INSERT INTO DEMANDA (
    id_demanda, titulo, descricao, status, prioridade,
    prazo_final, projeto_id, criador_id, responsavel_id, categoria_id
) VALUES (
    9, 'Criar documentação do sistema',
    'Descrever as funcionalidades e instruções de utilização.',
    'Em Revisão', 'Baixa',
    TO_DATE('2027-01-15', 'YYYY-MM-DD'),
    3, 2, 4, 4
);

-- =========================================
-- COMENTARIOS
-- =========================================

INSERT INTO COMENTARIO (id_comentario, conteudo, usuario_id, demanda_id)
VALUES (1, 'A interface foi desenvolvida e está pronta para validação.', 3, 1);

INSERT INTO COMENTARIO (id_comentario, conteudo, usuario_id, demanda_id)
VALUES (2, 'Identifiquei o problema durante os testes da consulta.', 3, 2);

INSERT INTO COMENTARIO (id_comentario, conteudo, usuario_id, demanda_id)
VALUES (3, 'Os filtros foram implementados. Aguardando aprovação.', 3, 3);

INSERT INTO COMENTARIO (id_comentario, conteudo, usuario_id, demanda_id)
VALUES (4, 'A integração com o serviço externo está em desenvolvimento.', 4, 4);

INSERT INTO COMENTARIO (id_comentario, conteudo, usuario_id, demanda_id)
VALUES (5, 'O painel inicial já apresenta os indicadores principais.', 3, 7);

INSERT INTO COMENTARIO (id_comentario, conteudo, usuario_id, demanda_id)
VALUES (6, 'Precisamos avaliar o tempo de resposta da listagem.', 4, 8);


-- =========================================
-- HISTORICO
-- =========================================

INSERT INTO HISTORICO (
    id_historico, campo_alterado, valor_anterior,
    valor_novo, usuario_id, demanda_id
) VALUES (
    1, 'status', 'Aberta', 'Em Andamento', 3, 2
);

INSERT INTO HISTORICO (
    id_historico, campo_alterado, valor_anterior,
    valor_novo, usuario_id, demanda_id
) VALUES (
    2, 'prioridade', 'Média', 'Crítica', 2, 2
);

INSERT INTO HISTORICO (
    id_historico, campo_alterado, valor_anterior,
    valor_novo, usuario_id, demanda_id
) VALUES (
    3, 'status', 'Em Andamento', 'Em Revisão', 2, 3
);

INSERT INTO HISTORICO (
    id_historico, campo_alterado, valor_anterior,
    valor_novo, usuario_id, demanda_id
) VALUES (
    4, 'status', 'Aberta', 'Em Andamento', 4, 5
);

INSERT INTO HISTORICO (
    id_historico, campo_alterado, valor_anterior,
    valor_novo, usuario_id, demanda_id
) VALUES (
    5, 'status', 'Em Andamento', 'Cancelada', 2, 5
);

INSERT INTO HISTORICO (
    id_historico, campo_alterado, valor_anterior,
    valor_novo, usuario_id, demanda_id
) VALUES (
    6, 'status', 'Aberta', 'Em Andamento', 3, 7
);

COMMIT;
