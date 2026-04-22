package mailer

import (
	"fmt"
	"time"
)

// argTime converts a UTC time to Argentina (UTC-3), matching the convention used
// in the rest of the codebase (DB stores UTC, display subtracts 3 h).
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
