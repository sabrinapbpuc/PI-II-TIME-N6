/*
Arquivo: dashboard.js
Autor: Sabrina Porfilia Barbosa
Descrição: Carrega os indicadores do dashboard (cards de status, gráfico de prioridades,
contagem por tipo, demandas críticas e prazos próximos) e controla o menu lateral.
 */

// Calcula a largura das barras de prioridade com base em um teto visual de 50 itens.
function atualizarBarrasPrioridade(listaDemandas) {
    const valorMaximoGrafico = 50;
    const demandasSeguras = Array.isArray(listaDemandas) ? listaDemandas : [];

    // Remove acentos e deixa minúsculo para comparar prioridades sem erro de grafia.
    const normalizar = (texto) =>
        String(texto || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");

    const altaCount = demandasSeguras.filter(d => normalizar(d.prioridade).includes("alta")).length;
    const mediaCount = demandasSeguras.filter(d => normalizar(d.prioridade).includes("media")).length;
    const baixaCount = demandasSeguras.filter(d => normalizar(d.prioridade).includes("baixa")).length;
    const criticaCount = demandasSeguras.filter(d => normalizar(d.prioridade).includes("critica")).length;

    const calcularLargura = (qtd) => Math.min((qtd / valorMaximoGrafico) * 100, 100);

    const barraBaixa = document.querySelector(".bar-fill.baixa");
    const barraAlta = document.querySelector(".bar-fill.alta");
    const barraMedia = document.querySelector(".bar-fill.media");
    const barraCritica = document.querySelector(".bar-fill.critica");

    if (barraBaixa) barraBaixa.style.width = `${calcularLargura(baixaCount)}%`;
    if (barraAlta) barraAlta.style.width = `${calcularLargura(altaCount)}%`;
    if (barraMedia) barraMedia.style.width = `${calcularLargura(mediaCount)}%`;
    if (barraCritica) barraCritica.style.width = `${calcularLargura(criticaCount)}%`;
}

// Conta as demandas por categoria/tipo e preenche os contadores na tela.
function atualizarTipos(listaDemandas) {
    const demandasSeguras = Array.isArray(listaDemandas) ? listaDemandas : [];

    const totalTarefa = demandasSeguras.filter(d => d.tipoDemanda === "Tarefa").length;
    const totalDefeito = demandasSeguras.filter(d => d.tipoDemanda === "Defeito").length;
    const totalMelhoria = demandasSeguras.filter(d => d.tipoDemanda === "Melhoria").length;
    const totalDocumento = demandasSeguras.filter(d => d.tipoDemanda === "Documento").length;

    // Atualiza os elementos de contagem de cada tipo na interface.
    document.getElementById("countTarefa").innerText = totalTarefa;
    document.getElementById("countDefeito").innerText = totalDefeito;
    document.getElementById("countMelhoria").innerText = totalMelhoria;
    document.getElementById("countDocumento").innerText = totalDocumento;
}

// Renderiza a lista de demandas críticas com link para a tela de detalhes.
function atualizarCriticas(criticas) {
    const containerCriticas = document.getElementById("listaCriticas");
    if (!containerCriticas) return;
    containerCriticas.innerHTML = "";

    if (Array.isArray(criticas) && criticas.length > 0) {
        criticas.forEach(demanda => {
            const link = document.createElement("a");
            link.href = `../detalhes-demanda/detalhes.html?id=${demanda.id}`;
            link.className = "critica-item";
            link.textContent = demanda.titulo;
            containerCriticas.appendChild(link);
        });
    } else {
        containerCriticas.innerHTML = `<span class="text-muted p-2">Nenhuma demanda crítica.</span>`;
    }
}

// Renderiza as demandas com prazo próximo formatando a data para DD/MM.
function atualizarPrazos(prazosProximos) {
    const containerPrazos = document.getElementById("listaPrazos");
    if (!containerPrazos) return;
    containerPrazos.innerHTML = "";

    if (Array.isArray(prazosProximos) && prazosProximos.length > 0) {
        prazosProximos.forEach(demanda => {
            const partes = String(demanda.prazo_finalizacao || "").split("-");
            const dataFormatada = partes.length === 3 ? `${partes[2]}/${partes[1]}` : demanda.prazo_finalizacao;

            const item = document.createElement("div");
            item.className = "prazo-item";

            const titulo = document.createElement("span");
            titulo.className = "prazo-titulo";
            titulo.textContent = demanda.titulo;

            const badge = document.createElement("span");
            badge.className = "prazo-badge";
            badge.textContent = dataFormatada;

            item.appendChild(titulo);
            item.appendChild(badge);
            containerPrazos.appendChild(item);
        });
    } else {
        containerPrazos.innerHTML = `<span class="text-muted p-2">Nenhum prazo próximo.</span>`;
    }
}

// Busca os dados consolidados e a lista de demandas para montar todo o dashboard.
async function carregarDashboard() {
    try {
        const [dados, demandas] = await Promise.all([
            buscarDashboardApi(),
            listarDemandasApi()
        ]);

        // Preenche os cards principais de quantidade por status.
        document.getElementById("totalDemandas").innerText = dados.total ?? 0;
        document.getElementById("totalAbertas").innerText = dados.abertas ?? 0;
        document.getElementById("totalEmAndamento").innerText = dados.emAndamento ?? 0;
        document.getElementById("totalEmRevisao").innerText = dados.emRevisao ?? 0;
        document.getElementById("totalConcluidas").innerText = dados.concluidas ?? 0;
        document.getElementById("totalCanceladas").innerText = dados.canceladas ?? 0;

        atualizarTipos(demandas);
        atualizarBarrasPrioridade(demandas);
        atualizarCriticas(dados.criticas);
        atualizarPrazos(dados.prazosProximos);
    } catch (erro) {
        console.error("Erro ao carregar dados do dashboard:", erro);
    }
}

// Inicializa o carregamento da tela e os eventos de abrir/fechar o menu lateral.
window.addEventListener("DOMContentLoaded", () => {
    carregarDashboard();

    const menuBtn = document.querySelector(".menu-hamburguer");
    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("menu-overlay");

    // Alterna classes visuais para exibir ou ocultar o menu no mobile/desktop.
    function toggleMenu() {
        menuBtn?.classList.toggle("active");
        sidebar?.classList.toggle("open");
        overlay?.classList.toggle("active");
    }

    menuBtn?.addEventListener("click", toggleMenu);
    overlay?.addEventListener("click", toggleMenu);
});