(function () {
  var chartInstance = null;

  function cssVar(name, fallback) {
    var value = getComputedStyle(document.documentElement)
      .getPropertyValue(name)
      .trim();
    return value || fallback;
  }

  function themeColors() {
    return {
      muted: cssVar("--text-muted", "#6b6560"),
      border: cssVar("--border", "#e7e5e4"),
      text: cssVar("--text", "#1c1917"),
      series: {
        cola: cssVar("--series-cola", "#c2410c"),
        m2: cssVar("--series-m2", "#57534e"),
        spy: cssVar("--series-spy", "#a16207"),
        house: cssVar("--series-house", "#9f1239"),
        iphone: cssVar("--series-iphone", "#44403c"),
        btc: cssVar("--series-btc", "#ea580c"),
      },
    };
  }

  function formatDollars(value) {
    if (value >= 1e12) return "$" + (value / 1e12).toFixed(1) + "T";
    if (value >= 1e9) return "$" + (value / 1e9).toFixed(1) + "B";
    if (value >= 1e6) return "$" + (value / 1e6).toFixed(1) + "M";
    if (value >= 1e3) return "$" + Math.round(value / 1e3) + "k";
    return "$" + Number(value).toLocaleString();
  }

  function formatFullDollars(value) {
    return "$" + Math.round(value).toLocaleString();
  }

  function formatBtc(value) {
    if (!Number.isFinite(value)) return "—";
    var abs = Math.abs(value);
    if (abs >= 1000) return value.toFixed(0) + " BTC";
    if (abs >= 1) return value.toFixed(2) + " BTC";
    if (abs >= 0.01) return value.toFixed(4) + " BTC";
    if (abs >= 0.0001) return value.toFixed(6) + " BTC";
    return Math.round(value * 1e8).toLocaleString() + " sats";
  }

  function formatFullBtc(value) {
    if (!Number.isFinite(value)) return "—";
    var abs = Math.abs(value);
    if (abs >= 1) {
      return (
        value.toLocaleString(undefined, { maximumFractionDigits: 4 }) + " BTC"
      );
    }
    if (abs >= 0.0001) {
      return (
        value.toLocaleString(undefined, { maximumFractionDigits: 6 }) + " BTC"
      );
    }
    return Math.round(value * 1e8).toLocaleString() + " sats";
  }

  function formatAxisValue(value, denomination) {
    return denomination === "btc" ? formatBtc(value) : formatDollars(value);
  }

  function formatFullValue(value, denomination) {
    return denomination === "btc"
      ? formatFullBtc(value)
      : formatFullDollars(value);
  }

  function renderChart() {
    var dataEl = document.getElementById("chart-data");
    var canvas = document.getElementById("growth-chart");
    if (!dataEl || !canvas || typeof Chart === "undefined") return;

    var payload;
    try {
      payload = JSON.parse(dataEl.textContent);
    } catch (e) {
      return;
    }

    var colors = themeColors();
    var denomination = payload.denomination || "usd";
    var scale = payload.scale || "log";
    var datasets = (payload.datasets || []).map(function (ds) {
      return {
        label: ds.label,
        data: ds.data,
        borderColor: colors.series[ds.key] || colors.text,
        backgroundColor: "transparent",
        borderWidth: 2.5,
        tension: 0.25,
        fill: false,
        pointRadius: 0,
      };
    });

    if (chartInstance) {
      chartInstance.destroy();
      chartInstance = null;
    }

    chartInstance = new Chart(canvas.getContext("2d"), {
      type: "line",
      data: {
        labels: payload.years || [],
        datasets: datasets,
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "top",
            labels: {
              color: colors.muted,
              font: {
                size: 11,
                family: "JetBrains Mono, ui-monospace, monospace",
              },
              boxWidth: 12,
              boxHeight: 2,
            },
          },
          tooltip: {
            backgroundColor: colors.text,
            titleColor: colors.border,
            bodyColor: colors.border,
            callbacks: {
              label: function (context) {
                var raw = context.raw;
                return (
                  " " +
                  context.dataset.label +
                  ": " +
                  formatFullValue(raw, denomination)
                );
              },
            },
          },
        },
        scales: {
          x: {
            grid: { color: colors.border },
            ticks: {
              color: colors.muted,
              font: {
                family: "JetBrains Mono, ui-monospace, monospace",
                size: 10,
              },
            },
          },
          y: {
            type: scale === "log" ? "logarithmic" : "linear",
            grid: { color: colors.border },
            ticks: {
              color: colors.muted,
              font: {
                family: "JetBrains Mono, ui-monospace, monospace",
                size: 10,
              },
              callback: function (value) {
                return formatAxisValue(Number(value), denomination);
              },
            },
          },
        },
      },
    });
  }

  document.addEventListener("DOMContentLoaded", renderChart);
  document.body.addEventListener("htmx:afterSwap", function (evt) {
    if (evt.detail && evt.detail.target && evt.detail.target.id === "results") {
      renderChart();
    }
  });

  var observer = new MutationObserver(function () {
    renderChart();
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
})();
