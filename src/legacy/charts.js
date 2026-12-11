import Chart from "chart.js/auto";

let charts = [];
export function destroyCharts() {
  charts.forEach((c) => {
    try {
      c.destroy();
    } catch (e) {}
  });
  charts = [];
}
const gridColor = "#23262F",
  tickColor = "#71717A";
const baseOpts = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: "#A1A1AA", boxWidth: 12, font: { size: 11 } } },
  },
  scales: {
    x: {
      grid: { color: gridColor },
      ticks: { color: tickColor, font: { size: 10 } },
    },
    y: {
      grid: { color: gridColor },
      ticks: { color: tickColor, font: { size: 10 } },
    },
  },
};
export function renderCharts() {
  const p = document.getElementById("perfChart");
  if (p)
    charts.push(
      new Chart(p, {
        type: "line",
        data: {
          labels: [
            "M",
            "T",
            "W",
            "T",
            "F",
            "S",
            "S",
            "M",
            "T",
            "W",
            "T",
            "F",
            "S",
            "S",
          ],
          datasets: [
            {
              label: "Success Rate %",
              data: [94, 96, 93, 97, 95, 98, 96, 97, 94, 96, 98, 95, 97, 96],
              borderColor: "#22C55E",
              backgroundColor: "rgba(34,197,94,0.08)",
              fill: true,
              tension: 0.4,
              pointRadius: 0,
              borderWidth: 2,
            },
            {
              label: "Deploy Frequency",
              data: [3, 5, 4, 6, 5, 2, 3, 7, 4, 6, 5, 8, 4, 5],
              borderColor: "#FF6A00",
              backgroundColor: "rgba(255,106,0,0.08)",
              fill: true,
              tension: 0.4,
              pointRadius: 0,
              borderWidth: 2,
            },
          ],
        },
        options: baseOpts,
      }),
    );
  const iss = document.getElementById("issueChart");
  if (iss)
    charts.push(
      new Chart(iss, {
        type: "bar",
        data: {
          labels: ["W1", "W2", "W3", "W4", "W5", "W6"],
          datasets: [
            {
              label: "Open Issues",
              data: [42, 38, 45, 31, 28, 24],
              backgroundColor: "#A78BFA",
              borderRadius: 5,
            },
          ],
        },
        options: { ...baseOpts, plugins: { legend: { display: false } } },
      }),
    );
}
export function renderAiChart() {
  const el = document.getElementById("aiChart");
  if (el)
    charts.push(
      new Chart(el, {
        type: "line",
        data: {
          labels: Array.from({ length: 20 }, (_, i) => i),
          datasets: [
            {
              label: "Tokens (k)",
              data: Array.from({ length: 20 }, () =>
                Math.floor(Math.random() * 80 + 20),
              ),
              borderColor: "#A78BFA",
              backgroundColor: "rgba(167,139,250,0.10)",
              fill: true,
              tension: 0.4,
              pointRadius: 0,
              borderWidth: 2,
            },
            {
              label: "Active Agents",
              data: Array.from({ length: 20 }, () =>
                Math.floor(Math.random() * 4 + 6),
              ),
              borderColor: "#FF6A00",
              tension: 0.4,
              pointRadius: 0,
              borderWidth: 2,
            },
          ],
        },
        options: baseOpts,
      }),
    );
}
export function renderSecChart() {
  const el = document.getElementById("secChart");
  if (el)
    charts.push(
      new Chart(el, {
        type: "doughnut",
        data: {
          labels: ["Critical", "High", "Medium", "Low"],
          datasets: [
            {
              data: [3, 2, 4, 3],
              backgroundColor: ["#EF4444", "#F97316", "#F59E0B", "#71717A"],
              borderColor: "#15171D",
              borderWidth: 2,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: "65%",
          plugins: {
            legend: {
              position: "bottom",
              labels: {
                color: "#A1A1AA",
                boxWidth: 10,
                font: { size: 11 },
                padding: 14,
              },
            },
          },
        },
      }),
    );
}
export function renderAnalyticsCharts() {
  const c1 = document.getElementById("aChart1");
  if (c1)
    charts.push(
      new Chart(c1, {
        type: "line",
        data: {
          labels: Array.from({ length: 30 }, (_, i) => i + 1),
          datasets: [
            {
              label: "Commits",
              data: Array.from({ length: 30 }, () =>
                Math.floor(Math.random() * 60 + 10),
              ),
              borderColor: "#FF6A00",
              backgroundColor: "rgba(255,106,0,0.10)",
              fill: true,
              tension: 0.4,
              pointRadius: 0,
              borderWidth: 2,
            },
          ],
        },
        options: { ...baseOpts, plugins: { legend: { display: false } } },
      }),
    );
  const c2 = document.getElementById("aChart2");
  if (c2)
    charts.push(
      new Chart(c2, {
        type: "bar",
        data: {
          labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
          datasets: [
            {
              label: "Production",
              data: [4, 6, 5, 7, 8, 2, 3],
              backgroundColor: "#FF6A00",
              borderRadius: 4,
            },
            {
              label: "Preview",
              data: [12, 15, 10, 18, 14, 6, 8],
              backgroundColor: "#A78BFA",
              borderRadius: 4,
            },
          ],
        },
        options: {
          ...baseOpts,
          scales: {
            x: { ...baseOpts.scales.x, stacked: true },
            y: { ...baseOpts.scales.y, stacked: true },
          },
        },
      }),
    );
}
