"use strict";

const CHAVE = "inventario-computadores-v1";

function dataRelativa(dias) {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  return d.toISOString().slice(0, 10);
}

function dadosExemplo() {
  return [
    { id: "ex1", tipo: "Desktop", modelo: "Dell OptiPlex 3080", patrimonio: "PAT-001", serie: "DL3080A1", usuario: "Maria Silva", setor: "Financeiro", status: "Em uso", garantia: dataRelativa(180) },
    { id: "ex2", tipo: "Notebook", modelo: "Lenovo ThinkPad E14", patrimonio: "PAT-002", serie: "LN14B2", usuario: "Carlos Souza", setor: "Comercial", status: "Em uso", garantia: dataRelativa(20) },
    { id: "ex3", tipo: "Desktop", modelo: "HP ProDesk 400", patrimonio: "PAT-003", serie: "HP400C3", usuario: "", setor: "TI", status: "Disponível", garantia: dataRelativa(365) },
    { id: "ex4", tipo: "Notebook", modelo: "Dell Latitude 3420", patrimonio: "PAT-004", serie: "DL3420D4", usuario: "Ana Paula", setor: "RH", status: "Manutenção", garantia: dataRelativa(-10) },
    { id: "ex5", tipo: "Monitor", modelo: "LG 24MK430", patrimonio: "PAT-005", serie: "LG24E5", usuario: "João Pedro", setor: "Financeiro", status: "Em uso", garantia: dataRelativa(90) },
    { id: "ex6", tipo: "Impressora", modelo: "Epson EcoTank L3250", patrimonio: "PAT-006", serie: "EP3250F6", usuario: "", setor: "Administrativo", status: "Emprestado", garantia: dataRelativa(15) }
  ];
}

let equipamentos = carregar();
let editandoId = null;

function carregar() {
  try {
    const salvo = localStorage.getItem(CHAVE);
    if (salvo) return JSON.parse(salvo);
  } catch (e) { /* usa exemplo */ }
  return dadosExemplo();
}

function salvar() {
  localStorage.setItem(CHAVE, JSON.stringify(equipamentos));
}

// Retorna "vencida", "vencendo" (até 30 dias) ou null
function situacaoGarantia(garantia, hoje) {
  if (!garantia) return null;
  const referencia = hoje ? new Date(hoje + "T00:00:00") : new Date();
  referencia.setHours(0, 0, 0, 0);
  const fim = new Date(garantia + "T00:00:00");
  const dias = Math.round((fim - referencia) / 86400000);
  if (dias < 0) return "vencida";
  if (dias <= 30) return "vencendo";
  return null;
}

function formatarData(iso) {
  if (!iso) return "—";
  const [ano, mes, dia] = iso.split("-");
  return dia + "/" + mes + "/" + ano;
}

function escaparHtml(texto) {
  return String(texto ?? "").replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

function gerarCsv(lista) {
  const cabecalho = ["Tipo", "Marca / modelo", "Patrimônio", "Número de série", "Usuário responsável", "Setor", "Status", "Garantia até"];
  const linhas = lista.map(function (e) {
    return [e.tipo, e.modelo, e.patrimonio, e.serie || "", e.usuario || "", e.setor, e.status, e.garantia ? formatarData(e.garantia) : ""]
      .map(function (campo) {
        const texto = String(campo ?? "");
        return /[;"\n]/.test(texto) ? '"' + texto.replace(/"/g, '""') + '"' : texto;
      }).join(";");
  });
  return "\uFEFF" + [cabecalho.join(";")].concat(linhas).join("\r\n");
}

function classeSelo(status) {
  if (status === "Manutenção") return "selo selo-manutencao";
  if (status === "Disponível") return "selo selo-disponivel";
  if (status === "Emprestado") return "selo selo-emprestado";
  return "selo";
}

function atualizarSetores() {
  const select = document.getElementById("filtro-setor");
  const atual = select.value;
  const setores = [...new Set(equipamentos.map(function (e) { return e.setor; }).filter(Boolean))].sort();
  select.innerHTML = '<option value="">Todos</option>' + setores.map(function (s) {
    return '<option value="' + escaparHtml(s) + '">' + escaparHtml(s) + "</option>";
  }).join("");
  if (setores.includes(atual)) select.value = atual;
}

function renderizar() {
  document.getElementById("total-equipamentos").textContent = equipamentos.length;
  document.getElementById("total-em-uso").textContent = equipamentos.filter(function (e) { return e.status === "Em uso"; }).length;
  document.getElementById("total-disponiveis").textContent = equipamentos.filter(function (e) { return e.status === "Disponível"; }).length;
  document.getElementById("total-manutencao").textContent = equipamentos.filter(function (e) { return e.status === "Manutenção"; }).length;

  const comAlerta = equipamentos.filter(function (e) { return situacaoGarantia(e.garantia); });
  const caixaAlerta = document.getElementById("alerta-garantia");
  if (comAlerta.length) {
    caixaAlerta.hidden = false;
    caixaAlerta.innerHTML = "<strong>⚠️ Garantia vencendo ou vencida:</strong> " + comAlerta.map(function (e) {
      const rotulo = situacaoGarantia(e.garantia) === "vencida" ? "vencida em " : "vence em ";
      return escaparHtml(e.patrimonio) + " (" + escaparHtml(e.modelo) + ", " + rotulo + formatarData(e.garantia) + ")";
    }).join("; ") + ".";
  } else {
    caixaAlerta.hidden = true;
    caixaAlerta.innerHTML = "";
  }

  atualizarSetores();

  const busca = document.getElementById("busca").value.trim().toLowerCase();
  const filtroStatus = document.getElementById("filtro-status").value;
  const filtroSetor = document.getElementById("filtro-setor").value;

  const visiveis = equipamentos.filter(function (e) {
    const texto = [e.tipo, e.modelo, e.patrimonio, e.serie, e.usuario, e.setor, e.status].join(" ").toLowerCase();
    return (!busca || texto.includes(busca)) &&
      (!filtroStatus || e.status === filtroStatus) &&
      (!filtroSetor || e.setor === filtroSetor);
  });

  document.getElementById("contador").textContent =
    "Mostrando " + visiveis.length + " de " + equipamentos.length + " equipamento(s).";

  const lista = document.getElementById("lista-equipamentos");
  if (!visiveis.length) {
    lista.innerHTML = '<p class="vazio">Nenhum equipamento encontrado. Ajuste a busca ou cadastre um novo.</p>';
    return;
  }

  lista.innerHTML = visiveis.map(function (e) {
    const garantia = situacaoGarantia(e.garantia);
    const seloGarantia = garantia
      ? ' <span class="selo selo-garantia">⚠️ Garantia ' + (garantia === "vencida" ? "vencida" : "vencendo") + "</span>"
      : "";
    return '<article class="equipamento' + (garantia ? " garantia-alerta" : "") + '">' +
      "<h3>" + escaparHtml(e.tipo) + " — " + escaparHtml(e.modelo) + ' <span class="' + classeSelo(e.status) + '">' + escaparHtml(e.status) + "</span>" + seloGarantia + "</h3>" +
      '<p class="detalhes">Patrimônio: <strong>' + escaparHtml(e.patrimonio) + "</strong>" +
      (e.serie ? " · Série: " + escaparHtml(e.serie) : "") +
      "<br>Usuário: " + escaparHtml(e.usuario || "—") + " · Setor: " + escaparHtml(e.setor) +
      "<br>Garantia até: " + formatarData(e.garantia) + "</p>" +
      '<div class="acoes-equipamento">' +
      '<button type="button" data-editar="' + e.id + '">✏️ Editar</button>' +
      '<button type="button" class="botao-excluir" data-excluir="' + e.id + '">🗑️ Excluir</button>' +
      "</div></article>";
  }).join("");

  lista.querySelectorAll("[data-editar]").forEach(function (botao) {
    botao.addEventListener("click", function () { iniciarEdicao(botao.dataset.editar); });
  });
  lista.querySelectorAll("[data-excluir]").forEach(function (botao) {
    botao.addEventListener("click", function () { excluir(botao.dataset.excluir); });
  });
}

function limparFormulario() {
  document.getElementById("form-equipamento").reset();
  editandoId = null;
  document.getElementById("titulo-formulario").textContent = "Cadastrar equipamento";
  document.getElementById("botao-salvar").textContent = "Cadastrar equipamento";
  document.getElementById("botao-cancelar-edicao").hidden = true;
}

function iniciarEdicao(id) {
  const e = equipamentos.find(function (item) { return item.id === id; });
  if (!e) return;
  editandoId = id;
  document.getElementById("tipo").value = e.tipo;
  document.getElementById("modelo").value = e.modelo;
  document.getElementById("patrimonio").value = e.patrimonio;
  document.getElementById("serie").value = e.serie || "";
  document.getElementById("usuario").value = e.usuario || "";
  document.getElementById("setor").value = e.setor;
  document.getElementById("status").value = e.status;
  document.getElementById("garantia").value = e.garantia || "";
  document.getElementById("titulo-formulario").textContent = "✏️ Editar equipamento";
  document.getElementById("botao-salvar").textContent = "Salvar alterações";
  document.getElementById("botao-cancelar-edicao").hidden = false;
  document.getElementById("titulo-formulario").scrollIntoView({ behavior: "smooth" });
}

function excluir(id) {
  const e = equipamentos.find(function (item) { return item.id === id; });
  if (!e) return;
  if (!confirm("Excluir o equipamento " + e.patrimonio + " (" + e.modelo + ")? Essa ação não tem volta.")) return;
  equipamentos = equipamentos.filter(function (item) { return item.id !== id; });
  if (editandoId === id) limparFormulario();
  salvar();
  renderizar();
}

document.getElementById("form-equipamento").addEventListener("submit", function (evento) {
  evento.preventDefault();
  const dados = {
    tipo: document.getElementById("tipo").value,
    modelo: document.getElementById("modelo").value.trim(),
    patrimonio: document.getElementById("patrimonio").value.trim(),
    serie: document.getElementById("serie").value.trim(),
    usuario: document.getElementById("usuario").value.trim(),
    setor: document.getElementById("setor").value.trim(),
    status: document.getElementById("status").value,
    garantia: document.getElementById("garantia").value
  };
  const duplicado = equipamentos.some(function (e) {
    return e.patrimonio.toLowerCase() === dados.patrimonio.toLowerCase() && e.id !== editandoId;
  });
  if (duplicado) {
    alert("Já existe um equipamento com o patrimônio " + dados.patrimonio + ". Confira antes de cadastrar.");
    return;
  }
  if (editandoId) {
    equipamentos = equipamentos.map(function (e) {
      return e.id === editandoId ? Object.assign({}, e, dados) : e;
    });
  } else {
    equipamentos.unshift(Object.assign({ id: "eq" + Date.now() }, dados));
  }
  salvar();
  limparFormulario();
  renderizar();
});

document.getElementById("botao-cancelar-edicao").addEventListener("click", limparFormulario);
["busca", "filtro-status", "filtro-setor"].forEach(function (id) {
  document.getElementById(id).addEventListener("input", renderizar);
  document.getElementById(id).addEventListener("change", renderizar);
});

document.getElementById("botao-exportar").addEventListener("click", function () {
  if (!equipamentos.length) {
    alert("Nenhum equipamento cadastrado para exportar.");
    return;
  }
  const blob = new Blob([gerarCsv(equipamentos)], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "inventario-" + new Date().toISOString().slice(0, 10) + ".csv";
  link.click();
  URL.revokeObjectURL(link.href);
});

document.getElementById("botao-restaurar").addEventListener("click", function () {
  if (!confirm("Restaurar os dados de exemplo? Os equipamentos atuais serão substituídos.")) return;
  equipamentos = dadosExemplo();
  salvar();
  limparFormulario();
  renderizar();
});

renderizar();
