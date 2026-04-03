/* =========================================
   CALCULADORA DE JUROS SIMPLES
   =========================================

   ALGORITMO:
   ----------
   Fórmula principal:
     J = P × i × n
     M = P + J

   Onde:
     P = Capital inicial (Principal)
     i = Taxa de juros por período (em decimal)
     n = Número de períodos (meses)
     J = Juros acumulados
     M = Montante final

   Exemplo:
     P = R$ 1.000,00
     i = 2% ao mês → 0,02
     n = 12 meses

     J = 1000 × 0,02 × 12 = R$ 240,00
     M = 1000 + 240       = R$ 1.240,00

   ========================================= */


/* -----------------------------------------
   REFERÊNCIAS AOS ELEMENTOS DO HTML
   ----------------------------------------- */
const inputPrincipal = document.getElementById("principal");
const inputTaxa      = document.getElementById("taxa");
const inputMeses     = document.getElementById("meses");
const btnCalcular    = document.getElementById("btn-calcular");
const secaoResultados = document.getElementById("results");
const elJuros        = document.getElementById("res-juros");
const elTotal        = document.getElementById("res-total");
const elFormula      = document.getElementById("formula-box");

let graficoInstancia = null;


/* -----------------------------------------
   FUNÇÃO: Formatar valor em moeda BRL
   ----------------------------------------- */
function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}


/* -----------------------------------------
   FUNÇÃO: Validar entradas do usuário
   Retorna true se válido, false se inválido
   ----------------------------------------- */
function validarEntradas(principal, taxa, meses) {
  if (isNaN(principal) || principal <= 0) {
    alert("Informe um valor inicial válido e maior que zero.");
    return false;
  }
  if (isNaN(taxa) || taxa < 0) {
    alert("Informe uma taxa de juros válida (maior ou igual a zero).");
    return false;
  }
  if (isNaN(meses) || meses < 1 || !Number.isInteger(meses)) {
    alert("Informe um número de meses válido (inteiro e maior que zero).");
    return false;
  }
  return true;
}


/* -----------------------------------------
   FUNÇÃO: Calcular juros simples
   Recebe os valores brutos e retorna { juros, montante }
   ----------------------------------------- */
function calcularJurosSimples(principal, taxaPercentual, meses) {
  /* Passo 1: Converter taxa de % para decimal
     Ex.: 2,5% → 0,025                         */
  const taxaDecimal = taxaPercentual / 100;

  /* Passo 2: Calcular os juros pelo período
     J = P × i × n                              */
  const juros = principal * taxaDecimal * meses;

  /* Passo 3: Calcular o montante final
     M = P + J                                  */
  const montante = principal + juros;

  return { juros, montante };
}


/* -----------------------------------------
   FUNÇÃO: Gerar dados mês a mês para o gráfico
   Retorna arrays de labels e valores
   ----------------------------------------- */
function gerarSerieMensal(principal, taxaDecimal, meses) {
  const labels = [];
  const valores = [];

  for (let mes = 0; mes <= meses; mes++) {
    /* Juros acumulados até o mês atual */
    const jurosMes = principal * taxaDecimal * mes;
    const montanteMes = principal + jurosMes;

    labels.push(mes === 0 ? "Início" : `Mês ${mes}`);
    valores.push(parseFloat(montanteMes.toFixed(2)));
  }

  return { labels, valores };
}


/* -----------------------------------------
   FUNÇÃO: Renderizar ou atualizar o gráfico
   ----------------------------------------- */
function renderizarGrafico(labels, valores) {
  /* Destruir gráfico anterior para evitar sobreposição */
  if (graficoInstancia) {
    graficoInstancia.destroy();
  }

  const canvas = document.getElementById("grafico");

  graficoInstancia = new Chart(canvas, {
    type: "line",
    data: {
      labels: labels,
      datasets: [
        {
          label: "Montante",
          data: valores,
          borderColor: "#1D9E75",
          backgroundColor: "rgba(29, 158, 117, 0.08)",
          borderWidth: 2,
          pointRadius: labels.length <= 25 ? 3 : 0,
          pointBackgroundColor: "#1D9E75",
          fill: true,
          tension: 0.1,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => formatarMoeda(ctx.parsed.y),
          },
        },
      },
      scales: {
        x: {
          ticks: {
            color: "#9ca3af",
            font: { size: 11 },
            maxTicksLimit: 10,
            maxRotation: 0,
          },
          grid: { color: "rgba(0,0,0,0.05)" },
        },
        y: {
          ticks: {
            color: "#9ca3af",
            font: { size: 11 },
            callback: (v) => formatarMoeda(v),
          },
          grid: { color: "rgba(0,0,0,0.05)" },
        },
      },
    },
  });
}


/* -----------------------------------------
   FUNÇÃO: Exibir os resultados na tela
   ----------------------------------------- */
function exibirResultados(principal, taxaPercentual, meses, juros, montante) {
  const porcentagemRendimento = ((juros / principal) * 100).toFixed(2);
  const taxaDecimal           = taxaPercentual / 100;

  /* Preencher cards */
  elJuros.textContent = formatarMoeda(juros);
  elTotal.textContent = formatarMoeda(montante);

  /* Preencher caixa de fórmula */
  elFormula.innerHTML =
    `<strong>Fórmula:</strong> J = P × i × n &nbsp;|&nbsp; M = P + J<br>` +
    `J = ${formatarMoeda(principal)} × ${taxaPercentual}% × ${meses} meses = <strong>${formatarMoeda(juros)}</strong><br>` +
    `Rendimento de <strong>${porcentagemRendimento}%</strong> sobre o capital inicial`;

  /* Gerar e exibir gráfico */
  const { labels, valores } = gerarSerieMensal(principal, taxaDecimal, meses);
  renderizarGrafico(labels, valores);

  /* Mostrar seção de resultados */
  secaoResultados.classList.remove("hidden");

  /* Rolar suavemente até os resultados */
  secaoResultados.scrollIntoView({ behavior: "smooth", block: "start" });
}


/* -----------------------------------------
   FUNÇÃO PRINCIPAL: Orquestra todo o fluxo
   ----------------------------------------- */
function executarCalculo() {
  /* 1. Ler valores dos inputs */
  const principal      = parseFloat(inputPrincipal.value);
  const taxaPercentual = parseFloat(inputTaxa.value);
  const meses          = parseInt(inputMeses.value);

  /* 2. Validar */
  if (!validarEntradas(principal, taxaPercentual, meses)) return;

  /* 3. Calcular */
  const { juros, montante } = calcularJurosSimples(principal, taxaPercentual, meses);

  /* 4. Exibir */
  exibirResultados(principal, taxaPercentual, meses, juros, montante);
}


/* -----------------------------------------
   EVENTO: Clique no botão Calcular
   ----------------------------------------- */
btnCalcular.addEventListener("click", executarCalculo);


/* -----------------------------------------
   EVENTO: Calcular ao pressionar Enter
   ----------------------------------------- */
[inputPrincipal, inputTaxa, inputMeses].forEach((input) => {
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") executarCalculo();
  });
});
