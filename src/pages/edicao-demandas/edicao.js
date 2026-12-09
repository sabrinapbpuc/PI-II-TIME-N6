
document.addEventListener("DOMContentLoaded", async () => {

    const API = "";

    const parametros = new URLSearchParams(window.location.search);
    const id = parametros.get("id");

    const formEdicao = document.getElementById("form-edicao");
    const campoTitulo = document.getElementById("edit-titulo");
    const campoStatus = document.getElementById("edit-status");
    const campoCategoria = document.getElementById("edit-categoria");
    const campoResponsavel = document.getElementById("edit-responsavel");
    const campoPrioridade = document.getElementById("edit-prioridade");
    const campoProjeto = document.getElementById("edit-projeto");
    const campoPrazo = document.getElementById("edit-prazo");
    const campoDescricao = document.getElementById("edit-descricao");
    const avisoFeriado = document.getElementById("aviso-feriado");
    const botaoSalvar = document.getElementById("btn-salvar");

    // Verifica se o ID foi informado na URL.
    if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
        alert("ID da demanda inválido.");
        window.location.href = "../listagem/listagem.html";
        return;
    }

    // Faz requisições e verifica possíveis erros.
    async function requisicao(url, opcoes = {}) {
        const resposta = await fetch(`${API}${url}`, {
            ...opcoes,
            credentials: "same-origin"
        });

        const texto = await resposta.text();

        let dados = {};

        if (texto) {
            try {
                dados = JSON.parse(texto);
            } catch {
                throw new Error("O servidor retornou uma resposta inválida.");
            }
        }

        if (!resposta.ok) {
            throw new Error(
                dados.mensagem || `Erro na requisição (${resposta.status}).`
            );
        }

        return dados;
    }

    // Preenche um select com as opções recebidas da API.
    function preencherSelect(select, itens, valorId, textoNome, mensagem) {
        select.innerHTML = "";

        const opcaoInicial = document.createElement("option");
        opcaoInicial.value = "";
        opcaoInicial.textContent = mensagem;
        select.appendChild(opcaoInicial);

        itens.forEach(item => {
            const opcao = document.createElement("option");

            opcao.value = item[valorId];
            opcao.textContent = item[textoNome];

            select.appendChild(opcao);
        });
    }

    // Seleciona o valor correspondente no select.
    function selecionarOpcao(select, valor) {
        if (valor === null || valor === undefined) {
            select.value = "";
            return;
        }

        select.value = String(valor);
    }

    // Carrega projetos, responsáveis e categorias.
    async function carregarOpcoesSelects() {

        const [projetos, categorias] = await Promise.all([
            requisicao("/projetos"),
            requisicao("/categorias")
        ]);

        preencherSelect(
            campoProjeto,
            projetos,
            "id",
            "nome",
            "Selecione o projeto"
        );

        preencherSelect(
            campoCategoria,
            categorias,
            "id",
            "nome",
            "Selecione o tipo"
        );

        // A consulta de usuários pode ser bloqueada para membros da equipe.
        try {
            const usuarios = await requisicao("/usuarios");

            preencherSelect(
                campoResponsavel,
                usuarios,
                "id_usuario",
                "nome",
                "Selecione o responsável"
            );
        } catch (erro) {
            console.warn("Não foi possível carregar os responsáveis:", erro);

            campoResponsavel.innerHTML =
                '<option value="">Não disponível para seu cargo</option>';
        }
    }

    // Consulta se a data escolhida é feriado nacional.
    async function verificarFeriado(dataISO) {

        if (!dataISO) return false;

        const [ano, mes, dia] = dataISO.split("-");
        const dataBrasileira = `${dia}-${mes}-${ano}`;

        const resultado = await requisicao(
            `/feriados/${dataBrasileira}`
        );

        if (resultado.feriado) {
            avisoFeriado.textContent =
                `Atenção: ${resultado.nome} é feriado nacional.`;

            avisoFeriado.hidden = false;
            return true;
        }

        avisoFeriado.textContent = "";
        avisoFeriado.hidden = true;

        return false;
    }

    // Busca a demanda e preenche os campos.
    async function carregarDemanda() {

        try {

            botaoSalvar.disabled = true;
            botaoSalvar.textContent = "Carregando...";

            // Primeiro carrega as opções dos selects.
            await carregarOpcoesSelects();

            // Depois busca os dados da demanda.
            const demanda = await requisicao(`/demandas/${id}`);

            console.log("Demanda carregada:", demanda);

            // Preenche os campos de texto.
            campoTitulo.value = demanda.titulo || "";
            campoDescricao.value = demanda.descricao || "";

            // Preenche os selects.
            selecionarOpcao(campoStatus, demanda.status);
            selecionarOpcao(campoPrioridade, demanda.prioridade);
            selecionarOpcao(campoCategoria, demanda.categoria_id);
            selecionarOpcao(campoResponsavel, demanda.responsavel_id);
            selecionarOpcao(campoProjeto, demanda.projeto_id);

            // Preenche o prazo no formato esperado pelo input date.
            campoPrazo.value = demanda.prazo_final
                ? String(demanda.prazo_final).substring(0, 10)
                : "";

            botaoSalvar.disabled = false;
            botaoSalvar.textContent = "Salvar alterações";

        } catch (erro) {

            console.error("Erro ao carregar a demanda:", erro);

            alert(
                erro.message ||
                "Não foi possível carregar os dados da demanda."
            );

            botaoSalvar.disabled = true;
            botaoSalvar.textContent = "Não foi possível carregar";
        }
    }

    // Salva as alterações da demanda.
    formEdicao.addEventListener("submit", async (evento) => {

        evento.preventDefault();

        try {

            if (!campoTitulo.value.trim()) {
                alert("Informe o nome da demanda.");
                campoTitulo.focus();
                return;
            }

            if (!campoCategoria.value) {
                alert("Selecione o tipo da demanda.");
                campoCategoria.focus();
                return;
            }

            if (!campoProjeto.value) {
                alert("Selecione o projeto.");
                campoProjeto.focus();
                return;
            }

            const dadosAtualizados = {
                titulo: campoTitulo.value.trim(),
                descricao: campoDescricao.value.trim(),
                status: campoStatus.value,
                prioridade: campoPrioridade.value,
                categoria_id: Number(campoCategoria.value),
                responsavel_id: campoResponsavel.value
                    ? Number(campoResponsavel.value)
                    : null,
                projeto_id: Number(campoProjeto.value),
                prazo_final: campoPrazo.value || null
            };

            botaoSalvar.disabled = true;
            botaoSalvar.textContent = "Salvando...";

            await requisicao(`/demandas/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(dadosAtualizados)
            });

            alert("Alterações salvas com sucesso!");

            window.location.href = `../detalhes/detalhes.html?id=${id}`;

        } catch (erro) {

            console.error("Erro ao salvar demanda:", erro);

            alert(
                erro.message ||
                "Não foi possível atualizar a demanda."
            );

            botaoSalvar.disabled = false;
            botaoSalvar.textContent = "Salvar alterações";
        }
    });

    // Inicia o carregamento.
    await carregarDemanda();

});