// Viviane Duarte — Advocacia de Família
// Formulário inteligente de triagem → WhatsApp
(function () {
  "use strict";

  var WHATSAPP = "5511933496865"; // (11) 93349-6865

  // Menu mobile
  var hamburguer = document.getElementById("hamburguer");
  var menu = document.getElementById("menu");
  if (hamburguer && menu) {
    hamburguer.addEventListener("click", function () {
      var aberto = menu.classList.toggle("aberto");
      hamburguer.setAttribute("aria-expanded", aberto ? "true" : "false");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.tagName === "A") menu.classList.remove("aberto");
    });
  }

  // Reveal ao rolar
  var observador = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (entrada) {
      if (entrada.isIntersecting) {
        entrada.target.classList.add("visivel");
        observador.unobserve(entrada.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(function (el) { observador.observe(el); });

  // ===== Formulário inteligente =====
  var etapas = Array.prototype.slice.call(document.querySelectorAll(".etapa"));
  var totalPerguntas = 6; // etapas 0-5 são perguntas; 6 é o resumo
  var atual = 0;
  var respostas = {};

  var barra = document.getElementById("progressoBarra");
  var indicador = document.getElementById("passoIndicador");
  var erro = document.getElementById("erroWizard");
  var btnVoltar = document.getElementById("btnVoltar");
  var btnAvancar = document.getElementById("btnAvancar");
  var btnEnviar = document.getElementById("btnEnviar");
  var resumoCaso = document.getElementById("resumoCaso");
  var campoNome = document.getElementById("campoNome");
  var campoResumo = document.getElementById("campoResumo");

  var rotulos = {
    busca: "O que busco",
    conversou: "Já conversou com a outra parte",
    filhos: "Filhos",
    bens: "Bens a partilhar",
    urgencia: "Urgência"
  };

  function mostrarEtapa(indice) {
    atual = indice;
    etapas.forEach(function (etapa, i) {
      etapa.classList.toggle("ativa", i === indice);
    });
    erro.hidden = true;
    var progresso = indice >= totalPerguntas ? 100 : Math.round(((indice + 1) / (totalPerguntas + 1)) * 100);
    barra.style.width = progresso + "%";
    indicador.textContent = indice >= totalPerguntas
      ? "Resumo do seu caso"
      : "Pergunta " + (indice + 1) + " de " + totalPerguntas;
    btnVoltar.hidden = indice === 0;
    btnAvancar.hidden = indice >= totalPerguntas;
    btnAvancar.textContent = indice === totalPerguntas - 1 ? "Ver o resumo do meu caso →" : "Continuar →";
    btnEnviar.hidden = indice < totalPerguntas;
    if (indice >= totalPerguntas) montarResumo();
  }

  function etapaAtualValida() {
    if (atual < 5) {
      var grupo = etapas[atual].querySelector(".opcoes");
      return !!(grupo && respostas[grupo.getAttribute("data-campo")]);
    }
    if (atual === 5) {
      return campoNome.value.trim().length >= 2;
    }
    return true;
  }

  // Seleção de opções (clicar já avança, sensação de conversa)
  document.querySelectorAll(".opcoes").forEach(function (grupo) {
    var campo = grupo.getAttribute("data-campo");
    grupo.querySelectorAll(".opcao").forEach(function (botao) {
      botao.addEventListener("click", function () {
        grupo.querySelectorAll(".opcao").forEach(function (b) { b.classList.remove("selecionada"); });
        botao.classList.add("selecionada");
        respostas[campo] = botao.getAttribute("data-valor");
        erro.hidden = true;
        setTimeout(function () { mostrarEtapa(atual + 1); }, 260);
      });
    });
  });

  btnAvancar.addEventListener("click", function () {
    if (!etapaAtualValida()) {
      erro.textContent = atual === 5
        ? "Me diga seu nome para eu saber como te chamar 🙂"
        : "Escolha uma opção para continuar 🙂";
      erro.hidden = false;
      return;
    }
    mostrarEtapa(atual + 1);
  });

  btnVoltar.addEventListener("click", function () {
    if (atual > 0) mostrarEtapa(atual - 1);
  });

  function montarResumo() {
    var nome = campoNome.value.trim();
    var resumo = campoResumo.value.trim();
    var itens = "";
    Object.keys(rotulos).forEach(function (campo) {
      if (respostas[campo]) {
        itens += "<div><dt>" + rotulos[campo] + "</dt><dd>" + respostas[campo] + "</dd></div>";
      }
    });
    if (resumo) {
      itens += "<div><dt>Resumo do caso</dt><dd>" + resumo.replace(/</g, "&lt;") + "</dd></div>";
    }
    resumoCaso.innerHTML = "<dl><div><dt>Nome</dt><dd>" + nome.replace(/</g, "&lt;") + "</dd></div>" + itens + "</dl>";

    var linhas = [
      "Olá, Dra. Viviane! Meu nome é " + nome + ". Preenchi o formulário do seu site:",
      "",
      "• O que busco: " + (respostas.busca || "-"),
      "• Já conversei com a outra parte: " + (respostas.conversou || "-"),
      "• Filhos: " + (respostas.filhos || "-"),
      "• Bens a partilhar: " + (respostas.bens || "-"),
      "• Urgência: " + (respostas.urgencia || "-")
    ];
    if (resumo) linhas.push("", "Resumo do meu caso: " + resumo);
    linhas.push("", "Pode me orientar sobre os próximos passos?");
    btnEnviar.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(linhas.join("\n"));
  }

  mostrarEtapa(0);
})();
