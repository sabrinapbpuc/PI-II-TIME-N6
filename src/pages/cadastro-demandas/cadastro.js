
/*
 * Arquivo: edicao.js
 * Autor: Gabriela Natsumi
 * Descrição: Javascript do Cadastro de demandas
 */

function obterDataHojeISO() {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");
    return `${ano}-${mes}-${dia}`;
}

document.addEventListener("DOMContentLoaded", async () => {
    const form = document.querySelector("#form-cadastro");
    if (!form) return;

    const campoPrazo = form.querySelector("[name='prazo_final']");
    const avisoData = document.getElementById("aviso-feriado");

    if (!campoPrazo || !avisoData) {
        console.error("Confira se existem o campo prazo_final e #aviso-feriado no HTML.");
        return;
    }

    // Define o mínimo no seletor de data para hoje
    campoPrazo.min = obterDataHojeISO();

    const requiredInputs = form.querySelectorAll(
        "input[name='titulo'], select[name='status'], select[name='categoria_id'], select[name='prioridade'], select[name='projeto_id'], input[name='prazo_final']"
    );

    await Promise.all([
        carregarProjetos(),
        carregarResponsaveis(),
        carregarCategorias()
    ]);

    function exibirAvisoData(mensagem) {
        avisoData.textContent = mensagem;
        avisoData.hidden = !mensagem;
        campoPrazo.style.borderColor = mensagem ? "#ff4d4d" : "";
    }

    async function verificarFeriado(dataISO) {
        const [ano, mes, dia] = dataISO.split("-");
        const dataBrasileira = `${dia}-${mes}-${ano}`;

        const resposta = await fetch(`http://localhost:3000/feriados/${dataBrasileira}`);
        const resultado = await resposta.json();

        if (!resposta.ok) {
            throw new Error(resultado.mensagem || "Não foi possível verificar a data.");
        }

        return Boolean(resultado.feriado)
            ? `Atenção: ${resultado.nome || "este dia"} é feriado. Escolha outra data.`
            : "";
    }

    async function validarPrazo(dataISO) {
        exibirAvisoData("");

        if (!dataISO) return false;

        const hojeISO = obterDataHojeISO();
        if (dataISO < hojeISO) {
            exibirAvisoData("O prazo não pode ser anterior à data de hoje.");
            return false;
        }

        try {
            const mensagemFeriado = await verificarFeriado(dataISO);
            if (mensagemFeriado) {
                exibirAvisoData(mensagemFeriado);
                return false;
            }
            return true;
        } catch (erro) {
            console.error("Erro ao consultar feriado:", erro);
            exibirAvisoData("Não foi possível verificar se a data é feriado. Tente novamente.");
            return false;
        }
    }

    campoPrazo.addEventListener("change", async () => {
        await validarPrazo(campoPrazo.value);
    });

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        let formIsValid = true;

        requiredInputs.forEach((input) => {
            const formGroup = input.closest(".form-group");
            const existingError = formGroup?.querySelector(".error-message");
            if (existingError) existingError.remove();

            const isEmpty = input.tagName === "SELECT"
                ? !input.value
                : input.value.trim() === "";

            if (isEmpty) {
                formIsValid = false;
                input.style.borderColor = "#ff4d4d";

                const errorSpan = document.createElement("span");
                errorSpan.className = "error-message";
                errorSpan.style.color = "#ff4d4d";
                errorSpan.style.fontSize = "12px";
                errorSpan.style.marginTop = "4px";
                errorSpan.style.display = "block";
                errorSpan.textContent = "Por favor, preencha este campo.";

                input.closest(".input-wrapper")?.after(errorSpan);
            } else {
                input.style.borderColor = "";
            }
        });

        if (!formIsValid) return;

        const prazoValido = await validarPrazo(campoPrazo.value);
        if (!prazoValido) return;

        const dadosDemanda = {
            titulo: form.querySelector("[name='titulo']").value.trim(),
            descricao: document.getElementById("cad-descricao").value.trim(),
            status: form.querySelector("[name='status']").value,
            categoria_id: form.querySelector("[name='categoria_id']").value,
            responsavel_id: form.querySelector("[name='responsavel_id']").value || null,
            prioridade: form.querySelector("[name='prioridade']").value,
            projeto_id: form.querySelector("[name='projeto_id']").value,
            // Se o backend exigir DD-MM-YYYY no POST, troque para campoPrazo.value.split("-").reverse().join("-")
            prazo_final: campoPrazo.value,
            criador_id: 1
        };

        try {
            const resposta = await fetch("http://localhost:3000/demandas", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(dadosDemanda)
            });

            const resultado = await resposta.json().catch(() => ({}));

            if (!resposta.ok) {
                throw new Error(resultado.mensagem || "Erro ao salvar demanda.");
            }

            window.location.href = "../listagem/listagem.html";
        } catch (erro) {
            console.error("Erro ao salvar demanda:", erro);
            exibirAvisoData(erro.message || "Não foi possível salvar a demanda.");
        }
    });

    requiredInputs.forEach((input) => {
        ["input", "change"].forEach((evento) => {
            input.addEventListener(evento, function () {
                this.style.borderColor = "";
                const erro = this.closest(".form-group")?.querySelector(".error-message");
                if (erro) erro.remove();
            });
        });
    });
});

async function carregarProjetos() {
    try {
        const resposta = await fetch("http://localhost:3000/projetos");
        if (!resposta.ok) throw new Error("Erro ao buscar projetos.");

        const projetos = await resposta.json();
        const select = document.querySelector("[name='projeto_id']");
        if (!select) return;

        select.innerHTML = `<option value="" disabled selected>Selecione o projeto</option>`;

        projetos.forEach((projeto) => {
            const option = document.createElement("option");
            option.value = projeto.id ?? projeto.id_projeto;
            option.textContent = projeto.nome;
            select.appendChild(option);
        });
    } catch (erro) {
        console.error("Erro ao carregar projetos:", erro);
    }
}

async function carregarResponsaveis() {
    try {
        const resposta = await fetch("http://localhost:3000/usuarios");
        if (!resposta.ok) throw new Error("Erro ao buscar usuários.");

        const usuarios = await resposta.json();
        const select = document.querySelector("[name='responsavel_id']");
        if (!select) return;

        select.innerHTML = `<option value="" disabled selected>Selecione o responsável</option>`;

        usuarios.forEach((usuario) => {
            const option = document.createElement("option");
            option.value = usuario.id_usuario ?? usuario.id;
            option.textContent = usuario.nome ?? usuario.NOME;
            select.appendChild(option);
        });
    } catch (erro) {
        console.error("Erro ao carregar responsáveis:", erro);
    }
}

async function carregarCategorias() {
    try {
        const resposta = await fetch("http://localhost:3000/categorias");
        if (!resposta.ok) throw new Error("Erro ao buscar categorias.");

        const categorias = await resposta.json();
        const select = document.querySelector("[name='categoria_id']");
        if (!select) return;

        select.innerHTML = `<option value="" disabled selected>Selecione o tipo</option>`;

        categorias.forEach((categoria) => {
            const option = document.createElement("option");
            option.value = categoria.id ?? categoria.id_categoria;
            option.textContent = categoria.nome;
            select.appendChild(option);
        });
    } catch (erro) {
        console.error("Erro ao carregar categorias:", erro);
    }
}