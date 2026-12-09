const ORDERS = [
  { id: '#1041', customer: 'أحمد منصور', product: 'لوحة طاقة شمسية 450W', total: 4200, status: 'مكتمل' },
  { id: '#1042', customer: 'سارة علي', product: 'مجموعة أدوات رسم رقمي', total: 1350, status: 'قيد الشحن' },
  { id: '#1043', customer: 'خالد حسن', product: 'وحدة تحكم ري ذكية', total: 2100, status: 'مكتمل' },
  { id: '#1044', customer: 'مريم يوسف', product: 'طابعة ثلاثية الأبعاد مصغرة', total: 8900, status: 'جديد' },
];

const WEEKLY_SALES = [3200, 4800, 4100, 6500, 5900, 7400, 8200];
const DAYS = ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

function renderStats(list) {
  const sum = list.reduce((acc, item) => acc + item.total, 0);
  const avg = list.length ? Math.round(sum / list.length) : 0;
  document.getElementById('kpiSales').textContent = `${sum.toLocaleString('ar-EG')} ج.م`;
  document.getElementById('kpiOrders').textContent = list.length;
  document.getElementById('kpiAvg').textContent = `${avg.toLocaleString('ar-EG')} ج.م`;
}

function renderTable(list) {
  const body = document.getElementById('ordersBody');
  body.innerHTML = list.map((o) => `
    <tr>
      <td>${o.id}</td>
      <td>${o.customer}</td>
      <td>${o.product}</td>
      <td>${o.total.toLocaleString('ar-EG')} ج.م</td>
      <td>${o.status}</td>
    </tr>
  `).join('');
}

function drawChart() {
  const canvas = document.getElementById('salesChart');
  const ctx = canvas.getContext('2d');
  const max = Math.max(...WEEKLY_SALES);
  const barW = 54;
  const gap = 42;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  WEEKLY_SALES.forEach((val, i) => {
    const h = (val / max) * 165;
    const x = 40 + i * (barW + gap);
    const y = 195 - h;
    ctx.fillStyle = '#1e88e5';
    ctx.fillRect(x, y, barW, h);
    ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--text');
    ctx.font = '12px sans-serif';
    ctx.fillText(DAYS[i], x + 6, 220);
  });
}

document.getElementById('searchOrders').addEventListener('input', (e) => {
  const q = e.target.value.trim().toLowerCase();
  const filtered = ORDERS.filter((o) =>
    o.customer.toLowerCase().includes(q) || o.product.toLowerCase().includes(q)
  );
  renderTable(filtered);
  renderStats(filtered);
});

document.getElementById('themeToggle').addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('fulk_theme', next);
  drawChart();
});

document.getElementById('exportInvoiceBtn').addEventListener('click', () => {
  const csv = ['رقم الطلب,العميل,المنتج,القيمة,الحالة', ...ORDERS.map((o) => `${o.id},${o.customer},${o.product},${o.total},${o.status}`)].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'orders_summary.csv';
  link.click();
});

if (localStorage.getItem('fulk_theme') === 'dark') {
  document.documentElement.setAttribute('data-theme', 'dark');
}
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

renderStats(ORDERS);
renderTable(ORDERS);
drawChart();
