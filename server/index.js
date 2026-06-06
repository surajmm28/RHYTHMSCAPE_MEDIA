import express from 'express'
import cors from 'cors'
import nodemailer from 'nodemailer'
import ExcelJS from 'exceljs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import { existsSync } from 'fs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const EXCEL_PATH = join(__dirname, 'enquiries.xlsx')

const app = express()
app.use(cors({ origin: ['http://localhost:5201', 'http://localhost:5173', 'http://localhost:4173'] }))
app.use(express.json())

// ─── Excel helpers ────────────────────────────────────────────────────────────
const COLUMNS = [
  { header: 'Submitted At',    key: 'submittedAt',  width: 22 },
  { header: 'Full Name',       key: 'name',         width: 20 },
  { header: 'Email',           key: 'email',        width: 28 },
  { header: 'Phone',           key: 'phone',        width: 16 },
  { header: 'Company / Brand', key: 'company',      width: 22 },
  { header: 'Content Types',   key: 'contentTypes', width: 55 },
  { header: 'Project Title',   key: 'projectTitle', width: 30 },
  { header: 'Budget Range',    key: 'budget',       width: 22 },
  { header: 'Timeline',        key: 'timeline',     width: 22 },
  { header: 'Location',        key: 'location',     width: 20 },
  { header: 'How Heard',       key: 'howHeard',     width: 22 },
  { header: 'Description',     key: 'description',  width: 60 },
]

async function appendToExcel(data) {
  const wb = new ExcelJS.Workbook()

  if (existsSync(EXCEL_PATH)) {
    await wb.xlsx.readFile(EXCEL_PATH)
  }

  let ws = wb.getWorksheet('Enquiries')
  if (!ws) {
    ws = wb.addWorksheet('Enquiries')
    ws.columns = COLUMNS
    // Style header
    const headerRow = ws.getRow(1)
    headerRow.eachCell(cell => {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0047CC' } }
      cell.font  = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 }
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true }
      cell.border = { bottom: { style: 'thin', color: { argb: 'FF003399' } } }
    })
    headerRow.height = 28
  }

  const row = ws.addRow({
    ...data,
    contentTypes: Array.isArray(data.contentTypes) ? data.contentTypes.join(', ') : data.contentTypes,
    submittedAt: new Date(data.submittedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
  })

  // Zebra stripe
  const isEven = (ws.rowCount - 1) % 2 === 0
  row.eachCell(cell => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: isEven ? 'FFF0F4FF' : 'FFFFFFFF' } }
    cell.alignment = { wrapText: true, vertical: 'top' }
    cell.font = { size: 10 }
  })
  row.height = 48

  await wb.xlsx.writeFile(EXCEL_PATH)
  console.log(`[Excel] Row added — total rows: ${ws.rowCount - 1}`)
}

// ─── Email helper ─────────────────────────────────────────────────────────────
function createTransporter() {
  // Configure these via environment variables
  // Set SMTP_USER and SMTP_PASS in server/.env or process.env
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.SMTP_USER || 'YOUR_GMAIL@gmail.com',
      pass: process.env.SMTP_PASS || 'YOUR_APP_PASSWORD',
    },
  })
}

function buildEmailHtml(d) {
  const types = Array.isArray(d.contentTypes) ? d.contentTypes.join(', ') : d.contentTypes
  return `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;background:#f8faff;border-radius:12px;overflow:hidden;">
      <div style="background:#0047CC;padding:24px 32px;">
        <h2 style="color:#fff;margin:0;font-size:20px;">📋 New Project Enquiry</h2>
        <p style="color:rgba(255,255,255,0.75);margin:4px 0 0;font-size:13px;">${new Date(d.submittedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
      </div>
      <div style="padding:28px 32px;">
        ${[
          ['Name', d.name], ['Email', d.email], ['Phone', d.phone],
          ['Company', d.company || '—'], ['Content Types', `<strong>${types}</strong>`],
          ['Project Title', d.projectTitle], ['Budget', d.budget], ['Timeline', d.timeline],
          ['Location', d.location || '—'], ['How Heard', d.howHeard || '—'],
        ].map(([k, v]) => `
          <div style="display:flex;gap:12px;padding:10px 0;border-bottom:1px solid #e8eeff;">
            <span style="min-width:130px;font-weight:600;color:#0047CC;font-size:13px;">${k}</span>
            <span style="color:#1a1a2e;font-size:13px;">${v}</span>
          </div>
        `).join('')}
        <div style="margin-top:16px;padding:16px;background:#fff;border-radius:8px;border-left:4px solid #0047CC;">
          <p style="font-weight:600;color:#0047CC;margin:0 0 8px;font-size:13px;">Project Description</p>
          <p style="color:#333;font-size:13px;line-height:1.7;margin:0;">${d.description.replace(/\n/g, '<br/>')}</p>
        </div>
      </div>
      <div style="background:#0047CC;padding:14px 32px;text-align:center;">
        <p style="color:rgba(255,255,255,0.7);margin:0;font-size:11px;">Rhythmscape Media · tejas@rhythmscape.in</p>
      </div>
    </div>
  `
}

// ─── API endpoint ─────────────────────────────────────────────────────────────
app.post('/api/enquiry', async (req, res) => {
  const data = req.body
  console.log('[Enquiry]', data.name, '|', data.email, '|', data.contentTypes)

  let excelOk = false, emailOk = false

  // 1. Save to Excel
  try {
    await appendToExcel(data)
    excelOk = true
  } catch (err) {
    console.error('[Excel Error]', err.message)
  }

  // 2. Send email
  try {
    const transporter = createTransporter()
    await transporter.sendMail({
      from: `"Rhythmscape Enquiries" <${process.env.SMTP_USER || 'noreply@rhythmscape.in'}>`,
      to: process.env.TEAM_EMAIL || 'tejas@rhythmscape.in',
      subject: `🎬 New Enquiry: ${data.projectTitle} — ${data.name}`,
      html: buildEmailHtml(data),
      replyTo: data.email,
    })
    emailOk = true
    console.log('[Email] Sent to team')
  } catch (err) {
    console.error('[Email Error]', err.message)
  }

  if (excelOk || emailOk) {
    res.json({ success: true, excelOk, emailOk })
  } else {
    res.status(500).json({ success: false, error: 'Both Excel and email failed' })
  }
})

app.get('/api/health', (_, res) => res.json({ status: 'ok', time: new Date().toISOString() }))

const PORT = process.env.PORT || 3001
app.listen(PORT, () => console.log(`[Server] Rhythmscape API running on http://localhost:${PORT}`))
