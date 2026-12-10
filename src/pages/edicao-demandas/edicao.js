/*
 * Arquivo: edicao.js
 * Autor: Gabriela Natsumi
 * Descrição: Carrega os dados da demanda para edição, valida prazos/feriados e envia atualizações ao backend.
 */

function obterDataHojeISO() {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");
    return `${ano}-${mes}-${dia}`;
}

document.addEventListener("DOMContentLoaded", async () => {
    const API = "http://localhost:3000";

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

    if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
        console.error("ID da demanda inválido na URL.");
        window.location.href = "../listagem/listagem.html";
        return;
    }

    if (campoPrazo) {
        campoPrazo.min = obterDataHojeISO();
    }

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
            throw new Error(dados.mensagem || `Erro na requisição (${resposta.status}).`);
        }

        return dados;
    }

    function preencherSelect(select, itens, valorChaves, textoChave, mensagemInicial) {
        if (!select) return;
        select.innerHTML = "";

        const opcaoInicial = document.createElement("option");
        opcaoInicial.value = "";
        opcaoInicial.textContent = mensagemInicial;
        select.appendChild(opcaoInicial);

        (itens || []).forEach((item) => {
            const opcao = document.createElement("option");
            const idEncontrado = valorChaves.map((chave) => item[chave]).find((v) => v !== undefined && v !== null);
            opcao.value = idEncontrado ?? "";
            opcao.textContent = item[textoChave] ?? item[textoChave.toUpperCase()] ?? "";
            select.appendChild(opcao);
        });
    }

    function selecionarOpcao(select, valor) {
        if (!select) return;
        if (valor === null || valor === undefined) {
            select.value = "";
            return;
        }
        select.value = String(valor);
    }

    function exibirAvisoPrazo(mensagem) {
        if (!avisoFeriado) return;
        avisoFeriado.textContent = mensagem;
        avisoFeriado.hidden = !mensagem;
        if (campoPrazo) {
            campoPrazo.style.borderColor = mensagem ? "#ff4d4d" : "";
        }
    }

    async function verificarFeriado(dataISO) {
        const [ano, mes, dia] = dataISO.split("-");
        const dataBrasileira = `${dia}-${mes}-${ano}`;
        const resultado = await requisicao(`/feriados/${dataBrasileira}`);

        return Boolean(resultado.feriado)
            ? `Atenção: ${resultado.nome || "este dia"} é feriado. Escolha outra data.`
            : "";
    }

    async function validarPrazo(dataISO) {
        exibirAvisoPrazo("");
        if (!dataISO) return true;

        const hojeISO = obterDataHojeISO();
        if (dataISO < hojeISO) {
            exibirAvisoPrazo("O prazo não pode ser anterior à data de hoje.");
            return false;
        }

        try {
            const mensagemFeriado = await verificarFeriado(dataISO);
            if (mensagemFeriado) {
                exibirAvisoPrazo(mensagemFeriado);
                return false;
            }
            return true;
        } catch (erro) {
            console.error("Erro ao consultar feriado:", erro);
            exibirAvisoPrazo("Não foi possível verificar se a data é feriado. Tente novamente.");
            return false;
        }
    }

    if (campoPrazo) {
        campoPrazo.addEventListener("change", async () => {
            await validarPrazo(campoPrazo.value);
        });
    }

    async function carregarOpcoesSelects() {
        const [projetos, categorias] = await Promise.all([
            requisicao("/projetos"),
            requisicao("/categorias")
        ]);

        preencherSelect(campoProjeto, projetos, ["id", "id_projeto"], "nome", "Selecione o projeto");
        preencherSelect(campoCategoria, categorias, ["id", "id_categoria"], "nome", "Selecione o tipo");

        try {
            const usuarios = await requisicao("/usuarios");
            preencherSelect(
                campoResponsavel,
                usuarios,
                ["id_usuario", "id"],
                "nome",
                "Selecione o responsável"
            );
        } catch (erro) {
            console.warn("Não foi possível carregar os responsáveis:", erro);
            if (campoResponsavel) {
                campoResponsavel.innerHTML = `<option value="">Não disponível para seu cargo</option>`;
            }
        }
    }

    async function carregarDemanda() {
        try {
            if (botaoSalvar) {
                botaoSalvar.disabled = true;
                botaoSalvar.textContent = "Carregando...";
            }

            await carregarOpcoesSelects();
            const demanda = await requisicao(`/demandas/${id}`);

            if (campoTitulo) campoTitulo.value = demanda.titulo || "";
            if (campoDescricao) campoDescricao.value = demanda.descricao || "";

            selecionarOpcao(campoStatus, demanda.status);
            selecionarOpcao(campoPrioridade, demanda.prioridade);
            selecionarOpcao(campoCategoria, demanda.categoria_id);
            selecionarOpcao(campoResponsavel, demanda.responsavel_id);
            selecionarOpcao(campoProjeto, demanda.projeto_id);

            if (campoPrazo && demanda.prazo_final) {
                const textoData = String(demanda.prazo_final);
                campoPrazo.value = textoData.includes("T")
                    ? textoData.split("T")[0]
                    : textoData.substring(0, 10);
            }

            if (botaoSalvar) {
                botaoSalvar.disabled = false;
                botaoSalvar.textContent = "Salvar alterações";
            }
        } catch (erro) {
            console.error("Erro ao carregar a demanda:", erro);
            exibirAvisoPrazo(erro.message || "Não foi possível carregar os dados da demanda.");
            if (botaoSalvar) {
                botaoSalvar.disabled = true;
                botaoSalvar.textContent = "Não foi possível carregar";
            }
        }
    }

    if (!formEdicao) return;

    formEdicao.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        if (!campoTitulo?.value.trim()) {
            campoTitulo?.focus();
            exibirAvisoPrazo("Informe o nome da demanda.");
            return;
        }

        if (!campoCategoria?.value) {
            campoCategoria?.focus();
            exibirAvisoPrazo("Selecione o tipo da demanda.");
            return;
        }

        if (!campoProjeto?.value) {
            campoProjeto?.focus();
            exibirAvisoPrazo("Selecione o projeto.");
            return;
        }

        const prazoSelecionado = campoPrazo?.value || "";
        const prazoValido = await validarPrazo(prazoSelecionado);
        if (!prazoValido) return;

        const dadosAtualizados = {
            titulo: campoTitulo.value.trim(),
            descricao: campoDescricao?.value.trim() || "",
            status: campoStatus?.value || "Aberta",
            prioridade: campoPrioridade?.value || "Baixa",
            categoria_id: Number(campoCategoria.value),
            responsavel_id: campoResponsavel?.value ? Number(campoResponsavel.value) : null,
            projeto_id: Number(campoProjeto.value),
            prazo_final: prazoSelecionado || null
        };

        try {
            if (botaoSalvar) {
                botaoSalvar.disabled = true;
                botaoSalvar.textContent = "Salvando...";
            }

            await requisicao(`/demandas/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(dadosAtualizados)
            });

            window.location.href = `../detalhes/detalhes.html?id=${id}`;
        } catch (erro) {
            console.error("Erro ao salvar demanda:", erro);
            exibirAvisoPrazo(erro.message || "Não foi possível atualizar a demanda.");
            if (botaoSalvar) {
                botaoSalvar.disabled = false;
                botaoSalvar.textContent = "Salvar alterações";
            }
        }
    });

    await carregarDemanda();
});