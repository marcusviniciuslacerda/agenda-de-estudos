// dados da agenda
let atividades = [
  { id: 1, disciplina: "Front-End II", atividade: "Entregar a Agenda de Estudos", data: "2026-12-17", prioridade: "Alta", concluida: false },
  { id: 2, disciplina: "Banco de Dados", atividade: "Revisar consultas SQL", data: "2026-12-21", prioridade: "Média", concluida: false },
  { id: 3, disciplina: "Inglês", atividade: "Ler o texto da unidade", data: "2026-12-23", prioridade: "Baixa", concluida: true }
];
let proximoId = 4; // só aumenta, então o id nunca é reutilizado
let idParaExcluir = null;

// elementos da página
const formulario = document.querySelector("#formulario");
const disciplina = document.querySelector("#disciplina");
const atividade = document.querySelector("#atividade");
const data = document.querySelector("#data");
const prioridade = document.querySelector("#prioridade");
const busca = document.querySelector("#busca");
const filtro = document.querySelector("#filtro");
const lista = document.querySelector("#lista");
const modal = new bootstrap.Modal(document.querySelector("#modalExcluir"));

// mostra (ou apaga) o erro e devolve true se o campo está certo
function validarCampo(campo, idErro, mensagem, valido) {
  document.querySelector(idErro).textContent = valido ? "" : mensagem;
  campo.classList.toggle("is-invalid", !valido);
  return valido;
}

function validarFormulario() {
  const ok1 = validarCampo(disciplina, "#erroDisciplina", "Digite pelo menos 3 caracteres.", disciplina.value.trim().length >= 3);
  const ok2 = validarCampo(atividade, "#erroAtividade", "Digite pelo menos 3 caracteres.", atividade.value.trim().length >= 3);
  const ok3 = validarCampo(data, "#erroData", "Informe a data de entrega.", data.value !== "");
  const ok4 = validarCampo(prioridade, "#erroPrioridade", "Escolha a prioridade.", prioridade.value !== "");
  return ok1 && ok2 && ok3 && ok4;
}

function cadastrarAtividade(evento) {
  evento.preventDefault();
  if (!validarFormulario()) return;

  atividades.push({
    id: proximoId,
    disciplina: disciplina.value.trim(),
    atividade: atividade.value.trim(),
    data: data.value,
    prioridade: prioridade.value,
    concluida: false
  });
  proximoId++;
  formulario.reset();
  mostrarAviso("Atividade cadastrada com sucesso!");
  mostrarAtividades();
}

function mostrarAviso(texto) {
  const alerta = criarElemento("div", "alert alert-success alert-dismissible", texto);
  alerta.setAttribute("role", "alert");
  const fechar = criarElemento("button", "btn-close", "");
  fechar.setAttribute("data-bs-dismiss", "alert");
  fechar.setAttribute("aria-label", "Fechar");
  alerta.appendChild(fechar);
  document.querySelector("#aviso").replaceChildren(alerta);
}

function criarElemento(tag, classes, texto) {
  const elemento = document.createElement(tag);
  elemento.className = classes;
  elemento.textContent = texto;
  return elemento;
}

function criarCard(item) {
  const classes = { "Alta": "alta", "Média": "media", "Baixa": "baixa" };
  const card = criarElemento("div", "card ficha mb-3 " + classes[item.prioridade], "");
  if (item.concluida) card.classList.add("concluida");

  const corpo = criarElemento("div", "card-body", "");
  const dataBr = item.data.split("-").reverse().join("/");
  corpo.appendChild(criarElemento("h3", "card-title h5", item.atividade));
  corpo.appendChild(criarElemento("p", "card-text mb-1", item.disciplina));
  corpo.appendChild(criarElemento("p", "card-text", "Entrega: " + dataBr + ". Prioridade: " + item.prioridade));

  const concluir = criarElemento("button", "btn btn-sm btn-success me-2", item.concluida ? "Reabrir" : "Concluir");
  concluir.addEventListener("click", function () {
    item.concluida = !item.concluida;
    mostrarAtividades();
  });

  const excluir = criarElemento("button", "btn btn-sm btn-outline-danger", "Excluir");
  excluir.addEventListener("click", function () {
    idParaExcluir = item.id;
    document.querySelector("#textoModal").textContent = "Deseja mesmo excluir \"" + item.atividade + "\"?";
    modal.show();
  });

  corpo.appendChild(concluir);
  corpo.appendChild(excluir);
  card.appendChild(corpo);
  return card;
}

// aplica a busca e o filtro juntos
function mostrarAtividades() {
  const texto = busca.value.trim().toLowerCase();
  const encontradas = atividades.filter(function (item) {
    const combinaTexto = item.disciplina.toLowerCase().includes(texto) || item.atividade.toLowerCase().includes(texto);
    const combinaPrioridade = filtro.value === "Todas" || item.prioridade === filtro.value;
    return combinaTexto && combinaPrioridade;
  });

  lista.replaceChildren();
  encontradas.forEach(function (item) {
    lista.appendChild(criarCard(item));
  });
  document.querySelector("#vazio").classList.toggle("d-none", encontradas.length > 0);
  atualizarContadores();
}

function atualizarContadores() {
  const feitas = atividades.filter(function (item) { return item.concluida; }).length;
  document.querySelector("#total").textContent = atividades.length;
  document.querySelector("#pendentes").textContent = atividades.length - feitas;
  document.querySelector("#concluidas").textContent = feitas;
}

function excluirAtividade() {
  atividades = atividades.filter(function (item) { return item.id !== idParaExcluir; });
  modal.hide();
  mostrarAtividades();
}

formulario.addEventListener("submit", cadastrarAtividade);
busca.addEventListener("input", mostrarAtividades);
filtro.addEventListener("change", mostrarAtividades);
document.querySelector("#confirmarExclusao").addEventListener("click", excluirAtividade);

mostrarAtividades();