
/*
 * Arquivo: listagem.js
 * Autor: Natã Ribeiro Carvalho
 * Descrição: Javascript do Listagem de demandas
 */


document.addEventListener("DOMContentLoaded", async () => {
    const busca = document.querySelector("#busca_id");
    const status = document.querySelector("#status_id");
    const prioridade = document.querySelector("#prioridade_id");
    const responsavel = document.querySelector("#responsavel_id");
    const tipo = document.querySelector("#tipo_id");
    const mensagem = document.querySelector("#mensagem-listagem");
    const tbody = document.querySelector("tbody");

    // Recupera o projeto selecionado anteriormente.
    const projetoId = localStorage.getItem("projetoSelecionado");

    if (!projetoId) {
        window.location.href = "../projetos/projetos.html";
        return;
    }

    // Esconde o botão "+ Nova Demanda" para Membro da Equipe.
    async function aplicarPermissoesListagem() {
        const linkNovaDemanda = document.querySelector("#linkNovaDemanda");
        if (!linkNovaDemanda) return;

        let cargo = "";

        try {
            const respSessao = await fetch("http://localhost:3000/sessao", {
                credentials: "include"
            });

            if (respSessao.ok) {
                const usuarioSessao = await respSessao.json();
                cargo = usuarioSessao?.cargo || "";
            }
        } catch {
            // Se falhar ao consultar /sessao, tenta ler do localStorage como fallback.
            const salvo = JSON.parse(localStorage.getItem("usuarioLogado") || "null");
            cargo = salvo?.cargo || "";
        }

        if (cargo === "Membro da Equipe") {
            linkNovaDemanda.style.display = "none";
        } else if (cargo) {
            linkNovaDemanda.style.display = "inline-block"; // faz aparecer para Admin e Líder
        }
    }
    await aplicarPermissoesListagem();
    // Armazena as demandas recebidas do servidor.
    let demandas = [];

    function normalizar(texto) {
        return String(texto ?? "")
            .trim()
            .toLocaleLowerCase("pt-BR")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");
    }

    // Converte os valores dos filtros para os valores da API.
    const statusAPI = {
        aberta: "Aberta",
        em_andamento: "Em andamento",
        em_revisao: "Em revisão",
        concluida: "Concluída"
    };

    const tipoAPI = {
        tarefa: "Tarefa",
        defeito: "Defeito",
        melhoria: "Melhoria",
        documento: "Documentação"
    };

    const prioridadeAPI = {
        baixa: "Baixa",
        media: "Média",
        alta: "Alta",
        critica: "Crítica"
    };

    // Adiciona os responsáveis recebidos do servidor.
    function preencherResponsaveis() {
        const usuarios = [
            ...new Set(
                demandas
                    .map(demanda => demanda.responsavel)
                    .filter(Boolean)
            )
        ];

        usuarios.forEach(usuario => {
            const opcao = document.createElement("option");
            opcao.value = usuario;
            opcao.textContent = usuario;
            responsavel.appendChild(opcao);
        });
    }

    // Monta a tabela usando os dados da API.
    function montarTabela() {
        tbody.innerHTML = "";

        demandas.forEach(demanda => {
            const linha = document.createElement("tr");

            linha.dataset.descricao = demanda.descricao || "";
            linha.dataset.titulo = demanda.titulo || "";
            linha.dataset.tipo = demanda.tipoDemanda || "";
            linha.dataset.prioridade = demanda.prioridade || "";
            linha.dataset.status = demanda.status || "";
            linha.dataset.responsavel = demanda.responsavel || "";

            // Abre os detalhes da demanda selecionada.
            linha.addEventListener("click", () => {
                window.location.href =
                    `../detalhes/detalhes.html?id=${demanda.id}`;
            });

            const colunaTitulo = document.createElement("td");
            colunaTitulo.textContent = demanda.titulo;

            const colunaTipo = document.createElement("td");
            colunaTipo.className = "txt-mutado";
            colunaTipo.textContent = demanda.tipoDemanda;

            const colunaPrioridade = document.createElement("td");
            const badge = document.createElement("span");

            badge.className =
                `badge ${normalizar(demanda.prioridade).replace(" ", "-")}`;

            badge.textContent = demanda.prioridade;
            colunaPrioridade.appendChild(badge);

            const colunaStatus = document.createElement("td");
            colunaStatus.className = "txt-mutado";
            colunaStatus.textContent = demanda.status;

            const colunaResponsavel = document.createElement("td");
            colunaResponsavel.className = "txt-mutado";
            colunaResponsavel.textContent =
                demanda.responsavel || "Não Atribuído";

            linha.append(
                colunaTitulo,
                colunaTipo,
                colunaPrioridade,
                colunaStatus,
                colunaResponsavel
            );

            tbody.appendChild(linha);
        });
    }

    // Aplica os filtros nas linhas montadas.
    function filtrarDemandas() {
        const termo = normalizar(busca.value);
        const linhas = tbody.querySelectorAll("tr");
        let quantidade = 0;

        linhas.forEach(linha => {
            const texto = normalizar(
                linha.dataset.titulo + " " + linha.dataset.descricao
            );

            const correspondeBusca = texto.includes(termo);

            const correspondeStatus =
                !status.value ||
                normalizar(linha.dataset.status) ===
                normalizar(statusAPI[status.value]);

            const correspondePrioridade =
                !prioridade.value ||
                normalizar(linha.dataset.prioridade) ===
                normalizar(prioridadeAPI[prioridade.value]);

            const correspondeTipo =
                !tipo.value ||
                normalizar(linha.dataset.tipo) ===
                normalizar(tipoAPI[tipo.value]);

            const correspondeResponsavel =
                !responsavel.value ||
                (responsavel.value === "sem_responsavel"
                    ? !linha.dataset.responsavel
                    : normalizar(linha.dataset.responsavel) ===
                    normalizar(responsavel.value));

            const mostrar =
                correspondeBusca &&
                correspondeStatus &&
                correspondePrioridade &&
                correspondeTipo &&
                correspondeResponsavel;

            linha.hidden = !mostrar;

            if (mostrar) {
                quantidade++;
            }
        });

        mensagem.textContent = quantidade > 0
            ? `${quantidade} demanda(s) encontrada(s).`
            : "Nenhuma demanda encontrada. Tente outros filtros.";
    }

    // Busca somente as demandas do projeto selecionado.
    try {
        const resposta = await fetch(`http://localhost:3000/demandas?projetoId=${encodeURIComponent(projetoId)}`, { credentials: "include" });

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar as demandas.");
        }

        demandas = await resposta.json();

        preencherResponsaveis();
        montarTabela();
        filtrarDemandas();

    } catch (erro) {
        console.error("Erro:", erro);

        mensagem.textContent =
            "Não foi possível carregar as demandas. Verifique se o servidor está funcionando.";
    }

    // Eventos dos filtros.
    busca.addEventListener("input", filtrarDemandas);

    [status, prioridade, responsavel, tipo].forEach(filtro => {
        filtro.addEventListener("change", filtrarDemandas);
    });

    // Menu lateral.
    const menuBtn = document.querySelector(".menu-hamburguer");
    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("menu-overlay");

    function toggleMenu() {
        menuBtn.classList.toggle("active");
        sidebar.classList.toggle("open");
        overlay.classList.toggle("active");
    }

    if (menuBtn && sidebar && overlay) {
        menuBtn.addEventListener("click", toggleMenu);
        overlay.addEventListener("click", toggleMenu);
    }
});
