package mailer

import (
	"fmt"
	"strings"
	"time"

	"gestion-hatzalah/internal/model"
)

// argLocation is UTC-3 (Argentina). The DB stores UTC; display subtracts 3 h,
// matching the convention used throughout the rest of the codebase.
var argLocation = time.FixedZone("ART", -3*60*60)

func NewEventHTML(name string, eventDate time.Time, location *string, isMandatory bool) string {
	eventDate = eventDate.In(argLocation)

	mandatoryBadge := `<span style="background:#d32f2f;color:#fff;padding:3px 10px;border-radius:4px;font-size:13px;">Obligatorio</span>`
	if !isMandatory {
		mandatoryBadge = `<span style="background:#388e3c;color:#fff;padding:3px 10px;border-radius:4px;font-size:13px;">Optativo</span>`
	}

	locationLine := ""
	if location != nil && *location != "" {
		locationLine = fmt.Sprintf(`<p style="margin:6px 0;color:#555;"><strong>Lugar:</strong> %s</p>`, *location)
	}

	return fmt.Sprintf(`<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"></head>
<body style="font-family:Arial,sans-serif;background:#f4f4f4;margin:0;padding:20px;">
  <div style="max-width:520px;margin:auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.1);">
    <div style="background:#1565c0;padding:24px 32px;">
      <h1 style="color:#fff;margin:0;font-size:22px;">Nuevo evento en Hatzalah</h1>
    </div>
    <div style="padding:28px 32px;">
      <h2 style="margin:0 0 16px;color:#1a1a1a;">%s</h2>
      <p style="margin:6px 0;color:#555;"><strong>Fecha:</strong> %s</p>
      %s
      <p style="margin:18px 0 4px;"><strong>Asistencia:</strong> %s</p>
    </div>
    <div style="background:#f9f9f9;padding:16px 32px;font-size:12px;color:#999;">
      Este mensaje fue enviado automáticamente por el sistema de Hatzalah.
    </div>
  </div>
</body>
</html>`,
		name,
		eventDate.Format("02/01/2006 15:04"),
		locationLine,
		mandatoryBadge,
	)
}

func InventoryAlertsHTML(expiring []model.InventoryInstance, maintenance []model.InventoryInstance) string {
	return inventoryAlertsHTML(expiring, maintenance, "Alertas de inventario", "")
}

func InventoryAlertsPersonalHTML(expiring []model.InventoryInstance, maintenance []model.InventoryInstance, inventoryURL string) string {
	return inventoryAlertsHTML(expiring, maintenance, "Alertas de inventario personal", inventoryURL)
}

func InventoryAlertsHTMLForLocation(expiring []model.InventoryInstance, maintenance []model.InventoryInstance, locationName, inventoryURL string) string {
	return inventoryAlertsHTML(expiring, maintenance, fmt.Sprintf("Alertas de inventario — %s", locationName), inventoryURL)
}

func inventoryAlertsHTML(expiring []model.InventoryInstance, maintenance []model.InventoryInstance, title, inventoryURL string) string {
	var sb strings.Builder

	sb.WriteString(`<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"></head>
<body style="font-family:Arial,sans-serif;background:#f4f4f4;margin:0;padding:20px;">
  <div style="max-width:580px;margin:auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.1);">
    <div style="background:#e65100;padding:24px 32px;">
      <h1 style="color:#fff;margin:0;font-size:22px;">` + title + `</h1>
    </div>
    <div style="padding:28px 32px;">`)

	if len(expiring) > 0 {
		sb.WriteString(`<h2 style="color:#c62828;margin:0 0 12px;">Próximos a vencer</h2>`)
		sb.WriteString(`<table style="width:100%;border-collapse:collapse;font-size:14px;">`)
		sb.WriteString(`<thead><tr style="background:#fbe9e7;">
        <th style="padding:8px;text-align:left;border-bottom:1px solid #ddd;">Ítem</th>
        <th style="padding:8px;text-align:left;border-bottom:1px solid #ddd;">Lote / Serie</th>
        <th style="padding:8px;text-align:left;border-bottom:1px solid #ddd;">Vence</th>
      </tr></thead><tbody>`)
		for _, inst := range expiring {
			itemName := ""
			if inst.Item != nil {
				itemName = inst.Item.Name
			}
			expiryStr := ""
			if inst.ExpirationDate != nil {
				expiryStr = inst.ExpirationDate.In(argLocation).Format("02/01/2006")
			}
			sb.WriteString(fmt.Sprintf(
				`<tr><td style="padding:8px;border-bottom:1px solid #eee;">%s</td>`+
					`<td style="padding:8px;border-bottom:1px solid #eee;">%s / %s</td>`+
					`<td style="padding:8px;border-bottom:1px solid #eee;color:#c62828;"><strong>%s</strong></td></tr>`,
				itemName, inst.LotNumber, inst.SerialNumber, expiryStr,
			))
		}
		sb.WriteString(`</tbody></table>`)
	}

	if len(maintenance) > 0 {
		if len(expiring) > 0 {
			sb.WriteString(`<hr style="border:none;border-top:1px solid #eee;margin:24px 0;">`)
		}
		sb.WriteString(`<h2 style="color:#e65100;margin:0 0 12px;">Mantenimiento pendiente</h2>`)
		sb.WriteString(`<table style="width:100%;border-collapse:collapse;font-size:14px;">`)
		sb.WriteString(`<thead><tr style="background:#fff3e0;">
        <th style="padding:8px;text-align:left;border-bottom:1px solid #ddd;">Ítem</th>
        <th style="padding:8px;text-align:left;border-bottom:1px solid #ddd;">Lote / Serie</th>
        <th style="padding:8px;text-align:left;border-bottom:1px solid #ddd;">Vencía el</th>
      </tr></thead><tbody>`)
		for _, inst := range maintenance {
			itemName := ""
			if inst.Item != nil {
				itemName = inst.Item.Name
			}
			nextStr := ""
			if inst.NextMaintenance != nil {
				nextStr = inst.NextMaintenance.In(argLocation).Format("02/01/2006")
			}
			sb.WriteString(fmt.Sprintf(
				`<tr><td style="padding:8px;border-bottom:1px solid #eee;">%s</td>`+
					`<td style="padding:8px;border-bottom:1px solid #eee;">%s / %s</td>`+
					`<td style="padding:8px;border-bottom:1px solid #eee;color:#e65100;"><strong>%s</strong></td></tr>`,
				itemName, inst.LotNumber, inst.SerialNumber, nextStr,
			))
		}
		sb.WriteString(`</tbody></table>`)
	}

	sb.WriteString(`
    </div>`)

	if inventoryURL != "" {
		sb.WriteString(fmt.Sprintf(`
    <div style="padding:24px 32px 32px;text-align:center;">
      <a href="%s" style="display:inline-block;background:#e65100;color:#fff;text-decoration:none;padding:14px 40px;border-radius:6px;font-size:15px;font-weight:bold;">Ver inventario</a>
    </div>`, inventoryURL))
	}

	sb.WriteString(`
    <div style="background:#f9f9f9;padding:16px 32px;font-size:12px;color:#999;">
      Este mensaje fue enviado automáticamente por el sistema de Hatzalah.
    </div>
  </div>
</body>
</html>`)

	return sb.String()
}

// LowStockHTMLForLocation renders a per-(item, headquarter) low-stock digest.
func LowStockHTMLForLocation(rows []model.LowStockAggregate, locationName string) string {
	var sb strings.Builder
	title := "Stock bajo — " + locationName
	sb.WriteString(`<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"></head>
<body style="font-family:Arial,sans-serif;background:#f4f4f4;margin:0;padding:20px;">
  <div style="max-width:580px;margin:auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.1);">
    <div style="background:#b71c1c;padding:24px 32px;">
      <h1 style="color:#fff;margin:0;font-size:22px;">` + title + `</h1>
    </div>
    <div style="padding:28px 32px;">
      <p style="margin:0 0 12px;color:#333;">Los siguientes ítems están en o por debajo del umbral de stock mínimo configurado.</p>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <thead><tr style="background:#ffebee;">
          <th style="padding:8px;text-align:left;border-bottom:1px solid #ddd;">Ítem</th>
          <th style="padding:8px;text-align:right;border-bottom:1px solid #ddd;">Stock</th>
          <th style="padding:8px;text-align:right;border-bottom:1px solid #ddd;">Umbral</th>
        </tr></thead><tbody>`)
	for _, r := range rows {
		sb.WriteString(fmt.Sprintf(
			`<tr><td style="padding:8px;border-bottom:1px solid #eee;">%s</td>`+
				`<td style="padding:8px;border-bottom:1px solid #eee;text-align:right;color:#b71c1c;"><strong>%.2f %s</strong></td>`+
				`<td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">%.2f %s</td></tr>`,
			r.ItemName, r.TotalRemaining, r.UnitOfMeasure, r.LowStockThreshold, r.UnitOfMeasure,
		))
	}
	sb.WriteString(`</tbody></table>
    </div>
    <div style="background:#f9f9f9;padding:16px 32px;font-size:12px;color:#999;">
      Este mensaje fue enviado automáticamente por el sistema de Hatzalah.
    </div>
  </div>
</body>
</html>`)
	return sb.String()
}

// LowStockHTMLForVolunteer renders a digest of a volunteer's nearly-empty backpack items.
func LowStockHTMLForVolunteer(items []model.InventoryInstance) string {
	var sb strings.Builder
	sb.WriteString(`<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"></head>
<body style="font-family:Arial,sans-serif;background:#f4f4f4;margin:0;padding:20px;">
  <div style="max-width:580px;margin:auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.1);">
    <div style="background:#b71c1c;padding:24px 32px;">
      <h1 style="color:#fff;margin:0;font-size:22px;">Stock bajo en tu mochila</h1>
    </div>
    <div style="padding:28px 32px;">
      <p style="margin:0 0 12px;color:#333;">Los siguientes ítems están por debajo del umbral mínimo configurado para tu inventario.</p>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <thead><tr style="background:#ffebee;">
          <th style="padding:8px;text-align:left;border-bottom:1px solid #ddd;">Ítem</th>
          <th style="padding:8px;text-align:left;border-bottom:1px solid #ddd;">Lote / Serie</th>
          <th style="padding:8px;text-align:right;border-bottom:1px solid #ddd;">Restante</th>
        </tr></thead><tbody>`)
	for _, inst := range items {
		itemName := ""
		unit := "unit"
		if inst.Item != nil {
			itemName = inst.Item.Name
			unit = inst.Item.UnitOfMeasure
		}
		remaining := 0.0
		if inst.RemainingQuantity != nil {
			remaining = *inst.RemainingQuantity
		}
		sb.WriteString(fmt.Sprintf(
			`<tr><td style="padding:8px;border-bottom:1px solid #eee;">%s</td>`+
				`<td style="padding:8px;border-bottom:1px solid #eee;">%s / %s</td>`+
				`<td style="padding:8px;border-bottom:1px solid #eee;text-align:right;color:#b71c1c;"><strong>%.2f %s</strong></td></tr>`,
			itemName, inst.LotNumber, inst.SerialNumber, remaining, unit,
		))
	}
	sb.WriteString(`</tbody></table>
    </div>
    <div style="background:#f9f9f9;padding:16px 32px;font-size:12px;color:#999;">
      Este mensaje fue enviado automáticamente por el sistema de Hatzalah.
    </div>
  </div>
</body>
</html>`)
	return sb.String()
}
