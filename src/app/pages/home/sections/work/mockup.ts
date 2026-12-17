import { SANS } from '../../../../utils/motion';

const NAMES = ['StorePilot', 'Spacetell', 'CCS'];
const NAV = [
  ['Dashboard', 'Orders', 'Products', 'Couriers', 'Inbox', 'Reports'],
  ['Dashboard', 'Campaigns', 'SMS', 'Voice', 'Billing', 'Reports'],
  ['Dashboard', 'Numbers', 'Call logs', 'Blast', 'Clients', 'Recharge'],
];
const TITLES = ['Orders', 'Campaigns', 'Call center'];
const RANGES = ['Last 30 days', 'Today', 'This week'];
const KPIS = [
  [
    ['Orders', '1,284'],
    ['Revenue', '৳ 92.4k'],
    ['Pending', '37'],
    ['Delivered', '98%'],
  ],
  [
    ['Sent today', '48,210'],
    ['Delivered', '96.8%'],
    ['Calls', '3,402'],
    ['Balance', '৳ 12.6k'],
  ],
  [
    ['Active numbers', '64'],
    ['Calls today', '2,118'],
    ['Avg duration', '2:41'],
    ['Recorded', '100%'],
  ],
];
const CHARTS = ['Orders per day', 'Messages per minute', 'Calls by hour'];
const LISTS = ['Recent orders', 'Campaigns', 'Recent calls'];
const ROWS: [string, string, number][][] = [
  [
    ['#1042', 'Delivered', 1],
    ['#1041', 'Shipped', 1],
    ['#1040', 'Pending', 0],
    ['#1039', 'Delivered', 1],
    ['#1038', 'Returned', 0],
  ],
  [
    ['Eid offer', '92%', 0.92],
    ['Due reminder', '64%', 0.64],
    ['OTP batch', '100%', 1],
    ['Survey call', '38%', 0.38],
    ['New stock', '12%', 0.12],
  ],
  [
    ['+880 17·· 312', '2:14', 1],
    ['+880 18·· 077', '0:48', 0],
    ['+880 19·· 554', '5:02', 1],
    ['+880 16·· 901', '1:10', 1],
    ['+880 15·· 238', '—', 0],
  ],
];

const MINT = '#7CF0B2';
const PANEL = '#1f2420';
const LINE = '#2a302b';
const TEXT = 'rgba(236, 233, 225, 0.92)';
const MUTED = 'rgba(236, 233, 225, 0.45)';

export function drawMockup(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  index: number,
) {
  const u = width / 100;

  const rect = (x: number, y: number, w: number, h: number, r: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  };

  const text = (value: string, x: number, y: number, size: number, color: string, weight = 500) => {
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px ${SANS}`;
    ctx.fillText(value, x, y);
  };

  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#171a18';
  ctx.fillRect(0, 0, width, height);

  const sidebar = 15 * u;
  ctx.fillStyle = '#141715';
  ctx.fillRect(0, 0, sidebar, height);
  rect(2.5 * u, 2.5 * u, 3 * u, 3 * u, 0.6 * u, MINT);
  text(NAMES[index], 6.6 * u, 5 * u, 1.7 * u, TEXT, 600);

  NAV[index].forEach((item, i) => {
    const y = 11 * u + i * 5 * u;
    if (i === 1) rect(1.5 * u, y - 3.2 * u, sidebar - 3 * u, 4.4 * u, 0.8 * u, '#212622');
    text(item, 3 * u, y, 1.45 * u, i === 1 ? TEXT : MUTED);
  });

  const x0 = sidebar + 3 * u;
  const contentWidth = width - x0 - 3 * u;

  ctx.fillStyle = LINE;
  ctx.fillRect(sidebar, 7.5 * u, width - sidebar, 0.12 * u);
  rect(x0, 2 * u, 24 * u, 3.6 * u, 1.8 * u, PANEL);
  text('Search…', x0 + 1.6 * u, 4.3 * u, 1.35 * u, MUTED);
  ctx.fillStyle = '#2f3631';
  ctx.beginPath();
  ctx.arc(width - 5 * u, 3.8 * u, 1.8 * u, 0, Math.PI * 2);
  ctx.fill();

  text(TITLES[index], x0, 13 * u, 2.6 * u, TEXT, 600);
  text(RANGES[index], x0, 16.2 * u, 1.3 * u, MUTED);

  const kpiWidth = (contentWidth - 3 * u) / 4;
  KPIS[index].forEach(([label, value], i) => {
    const x = x0 + i * (kpiWidth + u);
    rect(x, 19 * u, kpiWidth, 10 * u, u, PANEL);
    text(label, x + 1.4 * u, 22.4 * u, 1.25 * u, MUTED);
    text(value, x + 1.4 * u, 27 * u, 2.6 * u, i === 1 ? MINT : TEXT, 600);
  });

  const panelY = 31 * u;
  const panelHeight = height - panelY - 2.5 * u;
  const leftWidth = contentWidth * 0.6;

  rect(x0, panelY, leftWidth, panelHeight, u, PANEL);
  rect(x0 + leftWidth + u, panelY, contentWidth - leftWidth - u, panelHeight, u, PANEL);
  text(CHARTS[index], x0 + 1.6 * u, panelY + 3 * u, 1.35 * u, TEXT);

  const chartX = x0 + 1.6 * u;
  const chartY = panelY + 5 * u;
  const chartWidth = leftWidth - 3.2 * u;
  const chartHeight = panelHeight - 8 * u;

  if (index === 1) {
    ctx.strokeStyle = MINT;
    ctx.lineWidth = 0.35 * u;
    ctx.beginPath();

    for (let i = 0; i <= 24; i++) {
      const x = chartX + (chartWidth * i) / 24;
      const y = chartY + chartHeight * (0.55 - 0.35 * Math.sin(i * 0.5) - 0.1 * Math.sin(i * 1.7));
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }

    ctx.stroke();
    ctx.lineTo(chartX + chartWidth, chartY + chartHeight);
    ctx.lineTo(chartX, chartY + chartHeight);
    ctx.closePath();
    ctx.fillStyle = 'rgba(124, 240, 178, 0.12)';
    ctx.fill();
  } else {
    const bars = index ? 12 : 16;
    const barWidth = chartWidth / bars;

    for (let i = 0; i < bars; i++) {
      const value =
        0.25 + 0.7 * Math.abs(Math.sin(i * 0.9 + index * 2)) * (0.6 + (0.4 * ((i * 7) % 5)) / 4);
      rect(
        chartX + i * barWidth + barWidth * 0.18,
        chartY + chartHeight * (1 - value),
        barWidth * 0.64,
        chartHeight * value,
        0.4 * u,
        i === bars - 3 ? MINT : 'rgba(124, 240, 178, 0.45)',
      );
    }
  }

  const listX = x0 + leftWidth + u + 1.6 * u;
  const listWidth = contentWidth - leftWidth - u - 3.2 * u;
  text(LISTS[index], listX, panelY + 3 * u, 1.35 * u, TEXT);

  ROWS[index].forEach(([label, value, amount], i) => {
    const y = panelY + 7 * u + i * ((panelHeight - 9 * u) / 5);

    ctx.fillStyle = LINE;
    ctx.fillRect(listX, y - 2.4 * u, listWidth, 0.1 * u);
    text(label, listX, y, 1.3 * u, TEXT);

    if (index === 1) {
      rect(listX + listWidth * 0.42, y - u, listWidth * 0.36, 0.8 * u, 0.4 * u, LINE);
      rect(listX + listWidth * 0.42, y - u, listWidth * 0.36 * amount, 0.8 * u, 0.4 * u, MINT);
      text(value, listX + listWidth * 0.84, y, 1.2 * u, MUTED);
    } else {
      const pillWidth = value.length * 0.75 * u + 2 * u;
      rect(
        listX + listWidth - pillWidth,
        y - 1.6 * u,
        pillWidth,
        2.4 * u,
        1.2 * u,
        amount ? 'rgba(124, 240, 178, 0.16)' : LINE,
      );
      text(value, listX + listWidth - pillWidth + u, y - 0.05 * u, 1.1 * u, amount ? MINT : MUTED);
    }
  });
}
