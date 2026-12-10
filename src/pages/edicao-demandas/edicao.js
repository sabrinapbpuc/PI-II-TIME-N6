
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
    // Função auxiliar segura para selecionar o valor no select
    function selecionarOpcao(idElemento, valorDesejado) {
        const select = document.getElementById(idElemento);
        if (!select) return;
        for (let option of select.options) {
    const campoPrazo = document.getElementById("edit-prazo");
    const avisoFeriado = document.getElementById("aviso-feriado");
    const formEdicao = document.getElementById("form-edicao");

    function selecionarOpcao(idElemento, valorDesejado) {
        const select = document.getElementById(idElemento);
        if (!select) return;

        for (const option of select.options) {
            if (option.value == valorDesejado) {
                select.value = option.value;
                break;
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
    try {
        // 1. PRIMEIRO: Carrega as opções dos selects do banco
        await carregarOpcoesSelects();

        // 2. SEGUNDO: Faz o fetch para buscar os dados da demanda atual
        const respostaDemanda = await fetch(`http://localhost:3000/demandas/${id}`);
        if (!respostaDemanda.ok) throw new Error("Erro ao buscar dados da demanda.");
        
        const demanda = await respostaDemanda.json();
        console.log("DADOS VINDO DO BANCO:", demanda);

        // 3. TERCEIRO: Preenche os inputs normais
    // Verifica a data e apresenta o aviso no formulário.
    async function verificarFeriado(dataISO) {
        const [ano, mes, dia] = dataISO.split("-");
        const dataBrasileira = `${dia}-${mes}-${ano}`;

        const resposta = await fetch(
            `http://localhost:3000/feriados/${dataBrasileira}`
        );
        const resultado = await resposta.json();

        if (!resposta.ok) {
            throw new Error(resultado.mensagem || "Não foi possível verificar a data.");
        }

        if (resultado.feriado) {
            avisoFeriado.textContent =
                `Atenção: ${resultado.nome} é feriado nacional. Escolha outra data.`;
            avisoFeriado.hidden = false;
            return true;
        }

        avisoFeriado.textContent = "";
        avisoFeriado.hidden = true;
        return false;
    }

    // Mostra o aviso quando a pessoa altera o prazo.
    if (campoPrazo && avisoFeriado) {
        campoPrazo.addEventListener("change", async () => {
            avisoFeriado.hidden = true;
            avisoFeriado.textContent = "";

            if (!campoPrazo.value) return;

            try {
                await verificarFeriado(campoPrazo.value);
            } catch (erro) {
                console.error("Erro ao verificar feriado:", erro);
                avisoFeriado.textContent =
                    "Não foi possível consultar os feriados. Tente novamente.";
                avisoFeriado.hidden = false;
            }
        });
    }

    try {
        await carregarOpcoesSelects();

        const respostaDemanda = await fetch(
            `http://localhost:3000/demandas/${id}`
        );

        if (!respostaDemanda.ok) {
            throw new Error("Erro ao buscar dados da demanda.");
        }

        const demanda = await respostaDemanda.json();

        document.getElementById("edit-titulo").value = demanda.titulo || "";
        document.getElementById("edit-status").value = demanda.status || "Aberta";
        document.getElementById("edit-prioridade").value = demanda.prioridade || "Baixa";
        document.getElementById("edit-descricao").value = demanda.descricao || "";
        
        // 4. QUARTO: Seleciona os valores corretos nos selects
        selecionarOpcao("edit-categoria", demanda.categoria_id);
        selecionarOpcao("edit-responsavel", demanda.responsavel_id);
        selecionarOpcao("edit-projeto", demanda.projeto_id);
        
        // 5. QUINTO: Formata e preenche a data
        if (demanda.prazo_final) {
            const dataLimpa = demanda.prazo_final.includes("T") 
                ? demanda.prazo_final.split("T")[0] 
                : demanda.prazo_final.substring(0, 10);
            document.getElementById("edit-prazo").value = dataLimpa;
        }

        select.value = String(valor);
    }

    // Carrega projetos, responsáveis e categorias.
    async function carregarOpcoesSelects() {

        const [projetos, categorias] = await Promise.all([
            requisicao("/projetos"),
            requisicao("/categorias")
        ]);
        selecionarOpcao("edit-categoria", demanda.categoria_id);
        selecionarOpcao("edit-responsavel", demanda.responsavel_id);
        selecionarOpcao("edit-projeto", demanda.projeto_id);

        if (demanda.prazo_final && campoPrazo) {
            const dataLimpa = demanda.prazo_final.includes("T")
                ? demanda.prazo_final.split("T")[0]
                : demanda.prazo_final.substring(0, 10);

            campoPrazo.value = dataLimpa;
        }
    } catch (erro) {
        console.error("Erro ao carregar a demanda:", erro);
        alert("Não foi possível carregar os dados para edição.");
    }

    if (!formEdicao) return;

    formEdicao.addEventListener("submit", async (e) => {
        e.preventDefault();

        try {
            const prazoSelecionado = campoPrazo.value;

            // Confere novamente antes de salvar.
            if (prazoSelecionado) {
                const ehFeriado = await verificarFeriado(prazoSelecionado);

                if (ehFeriado) {
                    alert("Escolha uma data que não seja feriado nacional.");
                    return;
                }
            }

            const prazoParaEnviar = prazoSelecionado
                ? prazoSelecionado.split("-").reverse().join("-")
                : null;

            const dadosAtualizados = {
                titulo: document.getElementById("edit-titulo").value,
                descricao: document.getElementById("edit-descricao").value,
                status: document.getElementById("edit-status").value,
                prioridade: document.getElementById("edit-prioridade").value,
                categoria_id: document.getElementById("edit-categoria").value,
                responsavel_id: document.getElementById("edit-responsavel").value || null,
                projeto_id: document.getElementById("edit-projeto").value,
                prazo_final: document.getElementById("edit-prazo").value
                
            };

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
    } catch (e) {
        console.error("Erro ao carregar opções dos selects:", e);
    }
}
                responsavel_id:
                    document.getElementById("edit-responsavel").value || null,
                projeto_id: document.getElementById("edit-projeto").value,
                prazo_final: prazoParaEnviar
            };

            const respostaPut = await fetch(
                `http://localhost:3000/demandas/${id}`,
                {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(dadosAtualizados)
                }
            );

            if (!respostaPut.ok) {
                const resultado = await respostaPut.json().catch(() => ({}));
                throw new Error(resultado.mensagem || "Erro ao atualizar demanda.");
            }

            alert("Alterações salvas com sucesso!");
            window.location.href = `../detalhes/detalhes.html?id=${id}`;
        } catch (erro) {
            console.error("Erro ao salvar:", erro);
            alert(
                erro.message ||
                "Não foi possível verificar o feriado ou atualizar a demanda."
            );
        }
    });
});

// Popula os selects com os dados do backend.
async function carregarOpcoesSelects() {
    const resProj = await fetch("http://localhost:3000/projetos");
    if (!resProj.ok) throw new Error("Erro ao carregar projetos.");
    const projetos = await resProj.json();

    const selectProj = document.getElementById("edit-projeto");
    if (selectProj) {
        selectProj.innerHTML =
            `<option value="" disabled>Selecione o projeto</option>`;

        projetos.forEach((p) => {
            const opt = document.createElement("option");
            opt.value = p.id_projeto || p.id;
            opt.textContent = p.nome;
            selectProj.appendChild(opt);
        });
    }

    const resUser = await fetch("http://localhost:3000/usuarios");
    if (!resUser.ok) throw new Error("Erro ao carregar usuários.");
    const usuarios = await resUser.json();

    const selectUser = document.getElementById("edit-responsavel");
    if (selectUser) {
        selectUser.innerHTML =
            `<option value="" disabled>Selecione o responsável</option>`;

        usuarios.forEach((u) => {
            const opt = document.createElement("option");
            opt.value = u.id_usuario || u.id;
            opt.textContent = u.nome;
            selectUser.appendChild(opt);
        });
    }

    const resCat = await fetch("http://localhost:3000/categorias");
    if (!resCat.ok) throw new Error("Erro ao carregar categorias.");
    const categorias = await resCat.json();

    const selectCat = document.getElementById("edit-categoria");
    if (selectCat) {
        selectCat.innerHTML =
            `<option value="" disabled>Selecione o tipo</option>`;

        categorias.forEach((c) => {
            const opt = document.createElement("option");
            opt.value = c.id_categoria || c.id;
            opt.textContent = c.nome;
            selectCat.appendChild(opt);
        });
    }
}
