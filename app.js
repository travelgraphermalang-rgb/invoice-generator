let items = [{ desc: 'Avansa All Inclusive Package\nincludes: Avansa, Fuel, Driver, Parking', qty: 1, price: 750000 }];
let currentPage = 1;
const stepLabels = ['Company', 'Customer', 'Items', 'Preview'];

function fmt(n) {
  return 'Rp' + Math.round(n).toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function goTo(n) {
  document.getElementById('page-' + currentPage).style.display = 'none';
  currentPage = n;
  document.getElementById('page-' + n).style.display = '';
  updateStepper();
  if (n === 3) renderItems();
  if (n === 4) renderPreview();
}

function updateStepper() {
  const s = document.getElementById('stepper');
  s.innerHTML = '';
  for (let i = 1; i <= 4; i++) {
    const done = i < currentPage, active = i === currentPage;
    s.innerHTML += `<div class="step"><div class="step-dot${active ? ' active' : done ? ' done' : ''}">${done ? '<i class="ti ti-check" style="font-size:13px" aria-hidden="true"></i>' : i}</div><div class="step-label${active ? ' active' : ''}">${stepLabels[i - 1]}</div></div>${i < 4 ? `<div class="step-line${done ? ' done' : ''}"></div>` : ''}`;
  }
}

function addItem() {
  items.push({ desc: '', qty: 1, price: 0 });
  renderItems();
}

function removeItem(i) {
  if (items.length === 1) return;
  items.splice(i, 1);
  renderItems();
}

function renderItems() {
  const c = document.getElementById('items-container');
  c.innerHTML = '';
  items.forEach((it, i) => {
    const wrap = document.createElement('div');
    wrap.className = 'item-card';
    wrap.dataset.idx = i;

    const header = document.createElement('div');
    header.className = 'item-card-header';
    header.innerHTML = `<span class="item-num">Item ${i + 1}</span><button class="btn-rm" onclick="removeItem(${i})" aria-label="Remove item">×</button>`;
    wrap.appendChild(header);

    const descField = document.createElement('div');
    descField.className = 'field';
    descField.innerHTML = `<label>Description</label>`;
    const ta = document.createElement('textarea');
    ta.style.cssText = 'font-size:13px;padding:8px 10px;border-radius:8px;border:0.5px solid var(--color-border-secondary);background:var(--color-background-primary);color:var(--color-text-primary);font-family:var(--font-sans);width:100%;resize:vertical;min-height:54px';
    ta.value = it.desc;
    ta.oninput = function () { items[i].desc = this.value; };
    descField.appendChild(ta);
    wrap.appendChild(descField);

    const row = document.createElement('div');
    row.className = 'row2';

    const qtyField = document.createElement('div');
    qtyField.className = 'field';
    qtyField.innerHTML = '<label>Qty</label>';
    const qtyIn = document.createElement('input');
    qtyIn.type = 'number'; qtyIn.min = '1'; qtyIn.value = it.qty;
    qtyIn.oninput = function () {
      items[i].qty = parseFloat(this.value) || 0;
      updateSubtotalLabel(i);
      recalc();
    };
    qtyField.appendChild(qtyIn);
    row.appendChild(qtyField);

    const priceField = document.createElement('div');
    priceField.className = 'field';
    priceField.innerHTML = '<label>Unit Price (Rp)</label>';
    const priceIn = document.createElement('input');
    priceIn.type = 'number'; priceIn.min = '0'; priceIn.value = it.price;
    priceIn.oninput = function () {
      items[i].price = parseFloat(this.value) || 0;
      updateSubtotalLabel(i);
      recalc();
    };
    priceField.appendChild(priceIn);
    row.appendChild(priceField);

    wrap.appendChild(row);

    const sub = document.createElement('div');
    sub.className = 'item-subtotal-label';
    sub.id = 'sub-' + i;
    sub.innerHTML = `Subtotal: <strong>${fmt(it.qty * it.price)}</strong>`;
    wrap.appendChild(sub);

    c.appendChild(wrap);
  });
  recalc();
}

function updateSubtotalLabel(i) {
  const el = document.getElementById('sub-' + i);
  if (el) el.innerHTML = `Subtotal: <strong>${fmt(items[i].qty * items[i].price)}</strong>`;
}

function recalc() {
  const subtotal = items.reduce((s, it) => s + (it.qty * it.price), 0);
  const dp = parseFloat((document.getElementById('f-dp') || {}).value) || 0;
  const dpAmt = subtotal * dp / 100;
  const total = subtotal - dpAmt;
  const box = document.getElementById('summary-box');
  if (box) box.innerHTML = `
    <div class="summary-row"><span>Subtotal</span><span>${fmt(subtotal)}</span></div>
    <div class="summary-row"><span>Down Payment (${dp}%)</span><span>- ${fmt(dpAmt)}</span></div>
    <div class="summary-total"><span>Total</span><span>${fmt(total)}</span></div>`;
}

function renderPreview() {
  const v = id => (document.getElementById(id) || {}).value || '';
  const fmtD = d => { if (!d) return '-'; const [y, m, dd] = d.split('-'); return `${dd}/${m}/${y}`; };
  const subtotal = items.reduce((s, it) => s + (it.qty * it.price), 0);
  const dp = parseFloat(v('f-dp')) || 0;
  const dpAmt = subtotal * dp / 100;
  const total = subtotal - dpAmt;
  const rows = items.map((it, i) => `<tr>
    <td style="width:16px">${i + 1}</td>
    <td style="white-space:pre-line">${it.desc || '-'}</td>
    <td style="width:22px;text-align:right">${it.qty}</td>
    <td style="width:74px;text-align:right">${fmt(it.price)}</td>
    <td style="width:74px;text-align:right">${fmt(it.qty * it.price)}</td></tr>`).join('');
  document.getElementById('preview-area').innerHTML = `
  <div class="preview-invoice" id="invoice-content">
    <div class="pi-top">
      <div>
        <div class="pi-company">${v('f-company')}</div>
        <div class="pi-company-sub">${v('f-addr')}${v('f-phone') ? '<br>Tel: ' + v('f-phone') : ''}${v('f-email') ? '<br>' + v('f-email') : ''}</div>
      </div>
      <div>
        <div class="pi-inv-label">INVOICE</div>
        <div class="pi-inv-meta">No: <strong>${v('f-invno')}</strong><br>Date: ${fmtD(v('f-date'))}<br>Due Date: ${fmtD(v('f-due'))}</div>
      </div>
    </div>
    <div class="pi-parties">
      <div>
        <div class="pi-section-title">Bill To</div>
        <div class="pi-name">${v('f-cname') || '-'}</div>
        <div class="pi-sub">${v('f-caddr')}${v('f-ccity') ? ', ' + v('f-ccity') : ''}${v('f-cphone') ? '<br>Tel: ' + v('f-cphone') : ''}${v('f-cemail') ? '<br>' + v('f-cemail') : ''}</div>
      </div>
      <div>
        <div class="pi-section-title">Client Details</div>
        <div class="pi-sub" style="line-height:1.9"><span style="color:#aaa">Name</span> ${v('f-client')}<br>${v('f-nationality') ? `<span style="color:#aaa">Nationality</span> ${v('f-nationality')}<br>` : ''}${v('f-clientphone') ? `<span style="color:#aaa">Phone</span> ${v('f-clientphone')}<br>` : ''}<span style="color:#aaa">Pick Up</span> ${v('f-pickup')}<br>${v('f-dropoff') ? `<span style="color:#aaa">Drop Off</span> ${v('f-dropoff')}<br>` : ''}<span style="color:#aaa">Date</span> ${fmtD(v('f-tourdate'))}${v('f-tourtime') ? ' &nbsp;<span style="color:#aaa">Time</span> ' + v('f-tourtime') : ''}<br><span style="color:#aaa">Guide</span> ${v('f-guide')}</div>
      </div>
    </div>
    <div class="pi-service-box">
      <div class="pi-service-head">Service</div>
      <div class="pi-service-body">${v('f-service') || '-'}</div>
    </div>
    <table class="pi-table">
      <thead><tr><th>No</th><th>Description</th><th style="text-align:right">Qty</th><th style="text-align:right">Price</th><th style="text-align:right">Total</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="pi-totals">
      <div class="pi-trow"><span>Subtotal</span><span>${fmt(subtotal)}</span></div>
      <div class="pi-trow"><span>Down Payment (${dp}%)</span><span>${fmt(dpAmt)}</span></div>
      <div class="pi-tfinal"><span>TOTAL</span><span>${fmt(total)}</span></div>
    </div>
    ${v('f-note') ? `<div class="pi-note">${v('f-note')}</div>` : ''}
  </div>`;
}

function exportPDF() {
  const v = id => (document.getElementById(id) || {}).value || '';
  const fmtD = d => { if (!d) return '-'; const [y, m, dd] = d.split('-'); return `${dd}/${m}/${y}`; };
  const invno = v('f-invno');

  const subtotal = items.reduce((s, it) => s + (it.qty * it.price), 0);
  const dp = parseFloat(v('f-dp')) || 0;
  const dpAmt = subtotal * dp / 100;
  const total = subtotal - dpAmt;

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  const PW = 210, PH = 297, ML = 14, MR = 14, MT = 14;
  const CW = PW - ML - MR;
  let y = MT;

  const txtL = (txt, x, yy, sz, style = 'normal', color = [26, 26, 26]) => {
    doc.setFontSize(sz); doc.setFont('helvetica', style); doc.setTextColor(...color);
    doc.text(txt, x, yy);
  };
  const line = (x1, yy, x2, w = 0.3, color = [26, 26, 26]) => {
    doc.setDrawColor(...color); doc.setLineWidth(w); doc.line(x1, yy, x2, yy);
  };
  const rect = (x, yy, w, h, fillColor, strokeColor) => {
    if (fillColor) { doc.setFillColor(...fillColor); doc.setDrawColor(...fillColor); }
    if (strokeColor) doc.setDrawColor(...strokeColor);
    fillColor ? doc.rect(x, yy, w, h, 'F') : doc.rect(x, yy, w, h, 'S');
  };

  // Header
  txtL(v('f-company'), ML, y, 13, 'bold');
  y += 5;
  const sub = [];
  if (v('f-addr')) sub.push(v('f-addr'));
  if (v('f-phone')) sub.push('Tel: ' + v('f-phone'));
  if (v('f-email')) sub.push(v('f-email'));
  sub.forEach(s => { txtL(s, ML, y, 8, 'normal', [100, 100, 100]); y += 4; });

  doc.setFontSize(22); doc.setFont('helvetica', 'bold'); doc.setTextColor(26, 26, 26);
  doc.text('INVOICE', PW - MR, MT, { align: 'right' });
  const metaLines = [
    `No: ${invno}`,
    `Date: ${fmtD(v('f-date'))}`,
    `Due Date: ${fmtD(v('f-due'))}`
  ];
  let my = MT + 7;
  metaLines.forEach(ml => {
    doc.setFontSize(8); doc.setFont('helvetica', 'normal'); doc.setTextColor(80, 80, 80);
    doc.text(ml, PW - MR, my, { align: 'right' }); my += 4.5;
  });

  y = Math.max(y, my) + 3;
  line(ML, y, PW - MR, 0.5);
  y += 6;

  // Bill To + Client Details box
  const billLines = [];
  if (v('f-caddr') || v('f-ccity')) billLines.push([v('f-caddr'), v('f-ccity')].filter(Boolean).join(', '));
  if (v('f-cphone')) billLines.push('Tel: ' + v('f-cphone'));
  if (v('f-cemail')) billLines.push(v('f-cemail'));
  const boxH = Math.max(50, 16 + billLines.length * 4 + 2);
  rect(ML, y, CW, boxH, [247, 247, 247], null);

  doc.setFontSize(7); doc.setFont('helvetica', 'bold'); doc.setTextColor(150, 150, 150);
  doc.text('BILL TO', ML + 3, y + 5);
  doc.setFontSize(10); doc.setFont('helvetica', 'bold'); doc.setTextColor(26, 26, 26);
  doc.text(v('f-cname') || '-', ML + 3, y + 11);
  let cy = y + 16;
  billLines.forEach(cl => {
    doc.setFontSize(8); doc.setFont('helvetica', 'normal'); doc.setTextColor(80, 80, 80);
    doc.text(cl, ML + 3, cy); cy += 4;
  });

  const cdX = ML + CW / 2 + 3;
  doc.setFontSize(7); doc.setFont('helvetica', 'bold'); doc.setTextColor(150, 150, 150);
  doc.text('CLIENT DETAILS', cdX, y + 5);
  const tourDateTime = [v('f-tourdate') ? fmtD(v('f-tourdate')) : '', v('f-tourtime')].filter(Boolean).join('  ');
  const cdRows = [['Name', v('f-client')], ['Nationality', v('f-nationality')], ['Phone', v('f-clientphone')], ['Pick Up', v('f-pickup')], ['Drop Off', v('f-dropoff')], ['Tour Date', tourDateTime || '-'], ['Guide', v('f-guide')]];
  let cdy = y + 11;
  cdRows.forEach(([lbl, val]) => {
    doc.setFontSize(8); doc.setFont('helvetica', 'normal'); doc.setTextColor(150, 150, 150);
    doc.text(lbl, cdX, cdy);
    doc.setTextColor(50, 50, 50);
    doc.text(val || '-', cdX + 18, cdy);
    cdy += 4.5;
  });
  y += boxH + 4;

  // Service
  rect(ML, y, CW, 6, [26, 26, 26], null);
  doc.setFontSize(7); doc.setFont('helvetica', 'bold'); doc.setTextColor(255, 255, 255);
  doc.text('SERVICE', ML + 3, y + 4);
  y += 6;
  const svcLines = doc.splitTextToSize(v('f-service') || '-', CW - 6);
  const svcH = Math.max(8, svcLines.length * 5 + 3);
  rect(ML, y, CW, svcH, [250, 250, 250], null);
  doc.setFontSize(9); doc.setFont('helvetica', 'normal'); doc.setTextColor(50, 50, 50);
  doc.text(svcLines, ML + 3, y + 5.5);
  y += svcH + 4;

  // Items table
  const cols = [8, CW - 8 - 18 - 42 - 42, 18, 42, 42];
  const heads = ['NO', 'DESCRIPTION', 'QTY', 'PRICE', 'TOTAL'];
  const headH = 7;
  rect(ML, y, CW, headH, [26, 26, 26], null);
  let cx = ML;
  heads.forEach((h, i) => {
    doc.setFontSize(7); doc.setFont('helvetica', 'bold'); doc.setTextColor(255, 255, 255);
    const align = i >= 2 ? 'right' : 'left';
    const tx = align === 'right' ? cx + cols[i] - 2 : cx + 2;
    doc.text(h, tx, y + headH - 2, { align });
    cx += cols[i];
  });
  y += headH;

  items.forEach((it, idx) => {
    const descLines = doc.splitTextToSize(it.desc || '-', cols[1] - 4);
    const rowH = Math.max(7, descLines.length * 4.5 + 2);
    if (y + rowH > PH - 20) { doc.addPage(); y = MT; }
    if (idx % 2 === 1) rect(ML, y, CW, rowH, [250, 250, 250], null);
    doc.setDrawColor(220, 220, 220); doc.setLineWidth(0.2);
    doc.line(ML, y + rowH, ML + CW, y + rowH);
    cx = ML;
    doc.setFontSize(8); doc.setFont('helvetica', 'normal'); doc.setTextColor(50, 50, 50);
    doc.text(String(idx + 1), cx + 2, y + rowH / 2 + 1.5); cx += cols[0];
    doc.text(descLines, cx + 2, y + 5); cx += cols[1];
    doc.text(String(it.qty), cx + cols[2] - 2, y + rowH / 2 + 1.5, { align: 'right' }); cx += cols[2];
    doc.text(fmt(it.price), cx + cols[3] - 2, y + rowH / 2 + 1.5, { align: 'right' }); cx += cols[3];
    doc.text(fmt(it.qty * it.price), cx + cols[4] - 2, y + rowH / 2 + 1.5, { align: 'right' });
    y += rowH;
  });
  y += 4;

  // Totals
  const totX = PW - MR - 60;
  [['Subtotal', fmt(subtotal)], [`Down Payment (${dp}%)`, fmt(dpAmt)]].forEach(([lbl, val]) => {
    doc.setFontSize(8); doc.setFont('helvetica', 'normal'); doc.setTextColor(100, 100, 100);
    doc.text(lbl, totX, y); doc.text(val, PW - MR, y, { align: 'right' }); y += 5;
  });
  line(totX, y, PW - MR, 0.5); y += 4;
  doc.setFontSize(11); doc.setFont('helvetica', 'bold'); doc.setTextColor(26, 26, 26);
  doc.text('TOTAL', totX, y); doc.text(fmt(total), PW - MR, y, { align: 'right' });
  y += 8;

  // Note
  const note = v('f-note');
  if (note) {
    line(ML, y, PW - MR, 0.3, [200, 200, 200]); y += 5;
    doc.setFontSize(8); doc.setFont('helvetica', 'italic'); doc.setTextColor(130, 130, 130);
    doc.text(note, PW / 2, y, { align: 'center' });
  }

  doc.save(`Invoice-${invno.replace(/\//g, '-')}.pdf`);
}

// Init
const today = new Date().toISOString().split('T')[0];
document.getElementById('f-date').value = today;
document.getElementById('f-due').value = today;
updateStepper();
