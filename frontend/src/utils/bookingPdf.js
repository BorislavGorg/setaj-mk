// 📄 Booking PDF Generator со QR код за check-in
//
// Стратегија: HTML → Canvas (html2canvas) → PDF (jsPDF)
// Зошто: jsPDF native фонтови НЕ поддржуваат кирилица, а CDN font loading
// е нестабилно. Рендерирајќи HTML преку browser fonts → кирилица секогаш работи.
import { jsPDF } from 'jspdf'
import html2canvas from 'html2canvas'
import QRCode from 'qrcode'

// ═══════════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════════

const MONTHS_MK = [
  'Јануари', 'Февруари', 'Март', 'Април', 'Мај', 'Јуни',
  'Јули', 'Август', 'Септември', 'Октомври', 'Ноември', 'Декември'
]

function formatDateMK(iso) {
  if (!iso) return '—'
  try {
    const d = new Date(iso)
    return `${d.getDate()} ${MONTHS_MK[d.getMonth()]} ${d.getFullYear()}`
  } catch { return iso }
}

function generateBookingId(prefix = 'STJ') {
  const ts = Date.now().toString(36).toUpperCase()
  const rnd = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `${prefix}-${ts}-${rnd}`
}

async function generateQRCode(data) {
  try {
    return await QRCode.toDataURL(data, {
      errorCorrectionLevel: 'M',
      type: 'image/png',
      margin: 1,
      width: 240,
      color: { dark: '#1a4561', light: '#ffffff' }
    })
  } catch (e) {
    console.error('[QR generation failed]', e)
    return null
  }
}

// Сигурно escape-ирање за HTML
function esc(s) {
  if (s === null || s === undefined) return ''
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

// ═══════════════════════════════════════════════════════════════════
// HTML TEMPLATE — со inline стилови (html2canvas сака inline)
// ═══════════════════════════════════════════════════════════════════
function buildHtml(booking, bookingId, qrDataUrl, issuedAt) {
  const typeLabel = booking.type === 'gastronomy'
    ? 'ПОТВРДА · РЕСТОРАН'
    : booking.type === 'adventure'
      ? 'ПОТВРДА · АВАНТУРА'
      : 'ПОТВРДА · СМЕСТУВАЊЕ'

  // Дополнителни редови по тип
  let typeRows = ''
  if (booking.type === 'gastronomy') {
    typeRows += row('📅 Датум:', formatDateMK(booking.dateFrom))
    typeRows += row('🕐 Време:', booking.time || '—')
    if (booking.guests) typeRows += row('👥 Број на гости:', `${booking.guests} лица`)
  } else if (booking.type === 'adventure') {
    typeRows += row('📅 Датум:', formatDateMK(booking.dateFrom))
    if (booking.guests) typeRows += row('👥 Учесници:', `${booking.guests} лица`)
    if (booking.price) typeRows += row('💰 Цена:', esc(booking.price))
  } else {
    typeRows += row('📅 Чек-ин:', formatDateMK(booking.dateFrom))
    typeRows += row('📅 Чек-аут:', formatDateMK(booking.dateTo))
    if (booking.dateFrom && booking.dateTo) {
      const nights = Math.max(1, Math.round(
        (new Date(booking.dateTo) - new Date(booking.dateFrom)) / (1000 * 60 * 60 * 24)
      ))
      typeRows += row('🌙 Број на ноќи:', `${nights}`)
    }
    if (booking.price) typeRows += row('💰 Цена по ноќ:', esc(booking.price))
  }

  // Hroizonтална линија помеѓу две секции
  const ps = booking.priceSummary
  const priceBlock = ps ? `
    <div style="background:linear-gradient(135deg,#fff8e1,#ffeaa7);border:1.5px solid #f0b542;border-radius:12px;padding:16px 18px;margin:16px 0;">
      <div style="font-size:13px;font-weight:700;color:#4a3500;margin-bottom:10px;letter-spacing:0.3px;">💰 ПРЕСМЕТКА</div>
      <div style="display:flex;justify-content:space-between;font-size:13px;color:#4a3500;margin-bottom:6px;">
        <span>${esc(ps.priceText)} ден × ${ps.nights} ${ps.nights === 1 ? 'ноќ' : 'ноќи'}</span>
        <span style="font-weight:700;font-family:Courier,monospace;">${esc(ps.subtotal)} ден</span>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:13px;color:#4a3500;margin-bottom:8px;">
        <span>Сервис такса (5%)</span>
        <span style="font-weight:700;font-family:Courier,monospace;">${esc(ps.fee)} ден</span>
      </div>
      <div style="height:1px;background:rgba(74,53,0,0.3);margin:8px 0;"></div>
      <div style="display:flex;justify-content:space-between;font-size:16px;font-weight:800;color:#0f766e;">
        <span>ВКУПНО</span>
        <span style="font-family:Courier,monospace;">${esc(ps.total)} ден</span>
      </div>
    </div>
  ` : ''

  return `
    <div style="
      width:794px;
      padding:0;
      background:white;
      font-family:'Segoe UI', system-ui, -apple-system, sans-serif;
      color:#1a2733;
      box-sizing:border-box;
    ">

      <!-- HEADER -->
      <div style="background:linear-gradient(135deg,#1a4561,#2c5f7c);color:white;padding:24px 30px;display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="font-size:28px;font-weight:800;letter-spacing:0.5px;font-family:Georgia,serif;">Шетај.мк</div>
          <div style="font-size:13px;opacity:0.9;margin-top:4px;">Рурален туризам во Македонија</div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:14px;font-weight:700;letter-spacing:1px;">${typeLabel}</div>
          <div style="font-size:11px;opacity:0.85;margin-top:5px;">Издадено: ${esc(issuedAt.toLocaleString('mk-MK'))}</div>
        </div>
      </div>

      <!-- CONTENT -->
      <div style="padding:28px 30px;">

        <!-- BOOKING ID -->
        <div style="background:linear-gradient(135deg,#fff8e1,#ffeaa7);border:2px solid #f0b542;border-radius:12px;padding:14px 18px;margin-bottom:24px;">
          <div style="font-size:11px;color:#4a3500;font-weight:600;letter-spacing:0.8px;text-transform:uppercase;">Број на резервација</div>
          <div style="font-size:22px;font-weight:800;color:#4a3500;font-family:'Courier New',monospace;letter-spacing:1px;margin-top:4px;">${esc(bookingId)}</div>
        </div>

        <!-- ДЕТАЛИ -->
        <div style="margin-bottom:24px;">
          <div style="font-size:18px;font-weight:800;color:#2c5f7c;font-family:Georgia,serif;border-bottom:2px solid #0d9488;padding-bottom:8px;margin-bottom:14px;">
            Детали за резервацијата
          </div>
          ${row('🏷️ Огласник:', esc(booking.itemTitle || '—'))}
          ${row('📍 Локација:', esc(booking.itemLocation || '—'))}
          ${typeRows}
        </div>

        ${priceBlock}

        <!-- ИНФО ГОСТИН -->
        <div style="margin-bottom:24px;">
          <div style="font-size:18px;font-weight:800;color:#2c5f7c;font-family:Georgia,serif;border-bottom:2px solid #0d9488;padding-bottom:8px;margin-bottom:14px;">
            Информации за гостинот
          </div>
          ${row('👤 Име:', esc(booking.guestName || '—'))}
          ${row('📧 E-mail:', esc(booking.guestEmail || '—'))}
          ${row('📞 Телефон:', esc(booking.guestPhone || '—'))}
          ${booking.message ? row('💬 Порака:', esc(booking.message)) : ''}
        </div>

        <!-- QR CODE BOX -->
        ${qrDataUrl ? `
          <div style="background:linear-gradient(135deg,#e8f5f3,#d1faf5);border:2px solid #0d9488;border-radius:14px;padding:20px;display:flex;gap:24px;align-items:center;margin-bottom:24px;">
            <div style="background:white;padding:8px;border-radius:10px;flex-shrink:0;box-shadow:0 2px 8px rgba(0,0,0,0.1);">
              <img src="${qrDataUrl}" style="display:block;width:140px;height:140px;" alt="QR код" />
            </div>
            <div style="flex:1;">
              <div style="font-size:16px;font-weight:800;color:#0f766e;margin-bottom:10px;">📲 QR код за брз check-in</div>
              <div style="font-size:12px;color:#5a6b7a;line-height:1.6;">
                Покажи го овој QR код на домаќинот при пристигнување за брза идентификација.
              </div>
              <div style="font-size:11px;color:#8a96a3;line-height:1.5;margin-top:10px;font-style:italic;">
                Кодот содржи целосни детали за резервацијата. Не го споделувај со трети лица.
              </div>
            </div>
          </div>
        ` : ''}

        <!-- FOOTER -->
        <div style="border-top:1px solid #dde3eb;padding-top:14px;text-align:center;color:#8a96a3;font-size:11px;line-height:1.7;">
          <div>Оваа потврда е автоматски генерирана од Шетај.мк платформата.</div>
          <div>📧 contact@setaj.mk · 📞 +389 70 000 000</div>
          <div style="margin-top:6px;">© ${issuedAt.getFullYear()} Шетај.мк · Сите права задржани</div>
        </div>

      </div>
    </div>
  `

  // Helper за еднообразни редови — внатре в template
  function row(label, value) {
    return `
      <div style="display:flex;gap:12px;margin-bottom:8px;align-items:baseline;">
        <div style="min-width:140px;font-size:12px;color:#5a6b7a;font-weight:600;">${label}</div>
        <div style="flex:1;font-size:13px;color:#1a2733;font-weight:700;">${value}</div>
      </div>
    `
  }
}

// ═══════════════════════════════════════════════════════════════════
// MAIN — генерира + симнува PDF
// ═══════════════════════════════════════════════════════════════════
export async function generateBookingPDF(booking) {
  const bookingId = generateBookingId()
  const issuedAt = new Date()

  // 1) Генерирај QR код
  const qrData = JSON.stringify({
    booking: bookingId,
    type: booking.type,
    item: booking.itemId,
    guest: booking.guestName,
    date: booking.dateFrom
  })
  const qrDataUrl = await generateQRCode(qrData)

  // 2) Build HTML
  const html = buildHtml(booking, bookingId, qrDataUrl, issuedAt)

  // 3) Прикачи скриен контејнер за рендерирање
  const container = document.createElement('div')
  container.style.position = 'fixed'
  container.style.top = '-10000px'    // надвор од viewport
  container.style.left = '-10000px'
  container.style.width = '794px'      // A4 width at 96dpi
  container.innerHTML = html
  document.body.appendChild(container)

  try {
    // 4) Рендерирај со html2canvas
    const canvas = await html2canvas(container.firstElementChild, {
      scale: 2,                  // 2x за HiDPI quality
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false,
      windowWidth: 794
    })

    // 5) Создади PDF
    const pdf = new jsPDF({
      unit: 'mm',
      format: 'a4',
      orientation: 'portrait',
      compress: true
    })

    const pdfWidth = pdf.internal.pageSize.getWidth()   // 210mm
    const pdfHeight = pdf.internal.pageSize.getHeight() // 297mm
    const imgWidth = pdfWidth
    const imgHeight = (canvas.height * imgWidth) / canvas.width

    // 6) Додај image
    const imgData = canvas.toDataURL('image/jpeg', 0.92)

    if (imgHeight <= pdfHeight) {
      // Се вклопува на 1 страна
      pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, imgHeight)
    } else {
      // Многу долго — split на повеќе страни
      let heightLeft = imgHeight
      let position = 0
      pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight)
      heightLeft -= pdfHeight
      while (heightLeft > 0) {
        position = heightLeft - imgHeight
        pdf.addPage()
        pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight)
        heightLeft -= pdfHeight
      }
    }

    // 7) Save
    const safeTitle = (booking.itemTitle || 'rezervacija')
      .replace(/[^a-zA-Z0-9]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 30) || 'rezervacija'
    const filename = `Setaj-${bookingId}-${safeTitle}.pdf`
    pdf.save(filename)

    return { bookingId, filename }
  } finally {
    // Чисти со finally — секогаш отстрани, дури и при грешка
    document.body.removeChild(container)
  }
}
