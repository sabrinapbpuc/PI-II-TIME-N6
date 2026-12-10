/*
 * Arquivo: api.js
 * Autor: Gabriela , Higor, Natã, Sabrina 
 * Descrição: Centraliza as requisições HTTP do frontend para a API de demandas e dashboard,
 *            enviando credenciais de sessão e tratando respostas e erros.
 */

const API_BASE_URL = "http://localhost:3000";

// Monta os cabeçalhos padrão das requisições (e inclui token Bearer se existir).
function obterCabecalhos() {
    const token = localStorage.getItem("token");
    const cabecalhos = {
        "Content-Type": "application/json"
    };

    if (token) {
        cabecalhos["Authorization"] = `Bearer ${token}`;
    }

    return cabecalhos;
}

// Padroniza o envio das requisições incluindo o cookie de sessão.
async function requisicaoApi(caminho, opcoes = {}) {
    const resposta = await fetch(`${API_BASE_URL}${caminho}`, {
        ...opcoes,
        credentials: "include",
        headers: {
            ...obterCabecalhos(),
            ...(opcoes.headers || {})
        }
    });

    return await tratarRespostaApi(resposta);
}

// Lista as demandas disponíveis para o perfil do usuário autenticado.
async function listarDemandasApi() {
    return await requisicaoApi("/demandas");
}

// Busca os detalhes de uma demanda específica por ID.
async function buscarDemandaApi(id) {
    return await requisicaoApi(`/demandas/${id}`);
}

// Busca os indicadores consolidados do Dashboard conforme o perfil do usuário.
async function buscarDashboardApi() {
    return await requisicaoApi("/demandas/dashboard");
}

// Cadastra uma nova demanda.
async function cadastrarDemandaApi(demanda) {
    return await requisicaoApi("/demandas", {
        method: "POST",
        body: JSON.stringify(demanda)
    });
}

// Atualiza os dados de uma demanda existente.
async function atualizarDemandaApi(id, demanda) {
    return await requisicaoApi(`/demandas/${id}`, {
        method: "PUT",
        body: JSON.stringify(demanda)
    });
}

// Cancela uma demanda (exclusão lógica/cancelamento conforme regra do sistema).
async function cancelarDemandaApi(id) {
    return await requisicaoApi(`/demandas/${id}`, {
        method: "DELETE"
    });
}

// Lê o JSON da resposta e trata falhas HTTP (incluindo sessão expirada/não autenticada).
async function tratarRespostaApi(resposta) {
    let dados = {};

    try {
        dados = await resposta.json();
    } catch {
        dados = {};
    }

    if (!resposta.ok) {
        if (resposta.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("usuarioLogado");
            window.location.href = "../Login/index.html";
        }

        throw new Error(dados.mensagem || "Erro na requisição.");
    }

    return dados;
}