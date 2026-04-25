import { Property, CHECKLIST_LABELS, getCompletedCount } from "@/context/PropertiesContext";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("nl-NL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatDateTime(iso: string) {
  const d = new Date(iso);
  return (
    d.toLocaleDateString("nl-NL", { day: "numeric", month: "short", year: "numeric" }) +
    " om " +
    d.toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit" })
  );
}

const ACTIVITY_LABELS: Record<string, string> = {
  step_completed: "Stap afgerond",
  step_uncompleted: "Stap als onvoltooid gemarkeerd",
  note_added: "Notitie toegevoegd",
};

export function generatePropertyReportHtml(property: Property): string {
  const total = CHECKLIST_LABELS.length;
  const completed = getCompletedCount(property.checklist);
  const percent = Math.round((completed / total) * 100);

  const checklistRows = property.checklist
    .map((item) => {
      const icon = item.completed ? "✓" : "○";
      const iconColor = item.completed ? "#10b981" : "#94a3b8";
      const labelStyle = item.completed
        ? "text-decoration: line-through; color: #94a3b8;"
        : "color: #0f172a;";
      const notesHtml =
        item.notes.length > 0
          ? `<div style="margin-top:4px; padding-left:28px;">
              ${item.notes
                .map(
                  (n) =>
                    `<div style="font-size:11px;color:#64748b;margin-bottom:2px;">
                      <span style="color:#1d4ed8;">↳</span> ${n.text}
                      <span style="color:#94a3b8; margin-left:6px;">(${formatDate(n.createdAt)})</span>
                    </div>`
                )
                .join("")}
            </div>`
          : "";
      return `
        <tr style="border-bottom:1px solid #f1f5f9;">
          <td style="padding:7px 8px;width:24px;text-align:center;font-size:13px;color:${iconColor};font-weight:700;">${icon}</td>
          <td style="padding:7px 4px;width:28px;text-align:right;font-size:11px;color:#94a3b8;font-weight:600;">${item.index + 1}.</td>
          <td style="padding:7px 8px;">
            <div style="font-size:13px;${labelStyle}">${item.label}</div>
            ${item.completed && item.completedAt ? `<div style="font-size:10px;color:#10b981;margin-top:1px;">${formatDate(item.completedAt)}</div>` : ""}
            ${notesHtml}
          </td>
        </tr>`;
    })
    .join("");

  const activityRows =
    (property.activityLog ?? []).length === 0
      ? `<tr><td colspan="2" style="padding:16px;text-align:center;color:#94a3b8;font-size:13px;">Nog geen activiteit</td></tr>`
      : [...(property.activityLog ?? [])]
          .reverse()
          .map((entry) => {
            const dotColor =
              entry.type === "step_completed"
                ? "#10b981"
                : entry.type === "note_added"
                ? "#1d4ed8"
                : "#94a3b8";
            const noteHtml =
              entry.type === "note_added" && entry.text
                ? `<div style="margin-top:4px;padding:6px 8px;background:#eff6ff;border-left:2px solid #1d4ed8;border-radius:3px;font-size:11px;color:#1e40af;">${entry.text}</div>`
                : "";
            return `
            <tr style="border-bottom:1px solid #f1f5f9;">
              <td style="padding:8px 8px;width:12px;vertical-align:top;">
                <div style="width:10px;height:10px;border-radius:50%;background:${dotColor};margin-top:3px;"></div>
              </td>
              <td style="padding:8px 8px;">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;">
                  <div>
                    <div style="font-size:12px;font-weight:600;color:#0f172a;">${ACTIVITY_LABELS[entry.type] ?? entry.type}</div>
                    <div style="font-size:11px;color:#64748b;margin-top:1px;">${entry.itemLabel}</div>
                    ${noteHtml}
                  </div>
                  <div style="font-size:10px;color:#94a3b8;white-space:nowrap;margin-left:12px;">${formatDateTime(entry.createdAt)}</div>
                </div>
              </td>
            </tr>`;
          })
          .join("");

  return `<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Verkooprapport – ${property.address}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #fff; color: #0f172a; padding: 32px; max-width: 800px; margin: 0 auto; }
    h1 { font-size: 22px; font-weight: 700; margin-bottom: 2px; }
    h2 { font-size: 14px; font-weight: 700; color: #1d4ed8; margin-bottom: 10px; text-transform: uppercase; letter-spacing: 0.5px; }
    .meta { font-size: 13px; color: #64748b; }
    .section { margin-top: 28px; }
    .card { border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden; }
    table { width: 100%; border-collapse: collapse; }
    .progress-bar { height: 8px; background: #e2e8f0; border-radius: 4px; overflow: hidden; margin: 6px 0; }
    .progress-fill { height: 100%; background: #1d4ed8; border-radius: 4px; }
    .stat { display: inline-block; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 14px; margin-right: 8px; }
    .stat-value { font-size: 20px; font-weight: 700; color: #1d4ed8; }
    .stat-label { font-size: 11px; color: #64748b; margin-top: 2px; }
    .header-row { background: #f8fafc; padding: 10px 16px; border-bottom: 1px solid #e2e8f0; }
    @media print { body { padding: 16px; } }
  </style>
</head>
<body>
  <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:20px;">
    <div>
      <h1>${property.address}</h1>
      <div class="meta">Verkooprapport · Gegenereerd op ${formatDate(new Date().toISOString())}</div>
    </div>
    <div style="text-align:right;">
      <div style="font-size:20px;font-weight:700;color:#1d4ed8;">€${property.price.toLocaleString("nl-NL")}</div>
      <div class="meta">${property.bedrooms} slaapkamers · ${property.bathrooms} badkamers</div>
      ${property.agentName ? `<div class="meta">Makelaar: ${property.agentName}</div>` : ""}
    </div>
  </div>

  <div style="display:flex;gap:12px;margin-bottom:24px;flex-wrap:wrap;">
    <div class="stat">
      <div class="stat-value">${completed}</div>
      <div class="stat-label">Stappen voltooid</div>
    </div>
    <div class="stat">
      <div class="stat-value">${total - completed}</div>
      <div class="stat-label">Nog te doen</div>
    </div>
    <div class="stat">
      <div class="stat-value">${percent}%</div>
      <div class="stat-label">Voortgang</div>
    </div>
    <div class="stat">
      <div class="stat-value">${(property.activityLog ?? []).length}</div>
      <div class="stat-label">Activiteiten</div>
    </div>
  </div>

  <div style="margin-bottom:24px;">
    <div style="font-size:12px;color:#64748b;margin-bottom:4px;">${completed} van ${total} stappen voltooid</div>
    <div class="progress-bar">
      <div class="progress-fill" style="width:${percent}%;"></div>
    </div>
  </div>

  <div class="section">
    <h2>Verkoopchecklist (${total} stappen)</h2>
    <div class="card">
      <table>
        <tbody>${checklistRows}</tbody>
      </table>
    </div>
  </div>

  <div class="section">
    <h2>Activiteitenlog</h2>
    <div class="card">
      <table>
        <tbody>${activityRows}</tbody>
      </table>
    </div>
  </div>

  <div style="margin-top:32px;padding-top:16px;border-top:1px solid #e2e8f0;font-size:11px;color:#94a3b8;text-align:center;">
    Verkooprapport gegenereerd vanuit de Woningverkoop App · ${formatDate(new Date().toISOString())}
  </div>
</body>
</html>`;
}
