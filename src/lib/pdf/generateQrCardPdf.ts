import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { FIXED_SIGNATURE } from '@/lib/constants';

export interface QrPdfCardInput {
  recipient_name: string;
  slug: string;
  cardUrl: string;
}

export async function generateQrCardPdf({
  recipient_name,
  slug,
  cardUrl,
}: QrPdfCardInput): Promise<void> {
  const qrDataUrl = await QRCode.toDataURL(cardUrl, {
    width: 900,
    margin: 1,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#0B192C',
      light: '#FDF8F0',
    },
  });

  // Tarjeta individual A6 vertical: 105 x 148 mm
  const width = 105;
  const height = 148;
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [width, height],
  });

  // Fondo Azul Medianoche (#0B192C)
  doc.setFillColor(11, 25, 44);
  doc.rect(0, 0, width, height, 'F');

  // Marco doble Dorado Champán (#D4AF37)
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.75);
  doc.roundedRect(5, 5, width - 10, height - 10, 3, 3, 'S');

  doc.setLineWidth(0.25);
  doc.roundedRect(7.5, 7.5, width - 15, height - 15, 2, 2, 'S');

  // Estrellitas decorativas en esquinas interiores
  doc.setFillColor(212, 175, 55);
  const corners = [
    [11, 11],
    [width - 11, 11],
    [11, height - 11],
    [width - 11, height - 11],
  ];
  for (const [cx, cy] of corners) {
    doc.circle(cx, cy, 0.9, 'F');
  }

  // Cinta superior carmesí (#B91C1C)
  doc.setFillColor(185, 28, 28);
  doc.roundedRect(width / 2 - 22, 12, 44, 7.5, 3.5, 3.5, 'F');
  doc.setTextColor(253, 248, 240);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('FELIZ NAVIDAD', width / 2, 17.1, { align: 'center' });

  // Texto principal
  doc.setTextColor(253, 248, 240);
  doc.setFont('times', 'normal');
  doc.setFontSize(12);
  doc.text('Escanea tu regalo navideño,', width / 2, 28, { align: 'center' });

  // Nombre del familiar en dorado
  doc.setTextColor(212, 175, 55);
  doc.setFont('times', 'bold');
  const nameFontSize = recipient_name.length > 20 ? 15 : 18;
  doc.setFontSize(nameFontSize);
  const wrappedName = doc.splitTextToSize(recipient_name, width - 22) as string[];
  doc.text(wrappedName.slice(0, 2), width / 2, 36, { align: 'center' });

  // Caja pergamino para el QR
  const qrBoxSize = 56;
  const qrBoxX = (width - qrBoxSize) / 2;
  const qrBoxY = wrappedName.length > 1 ? 47 : 44;

  doc.setFillColor(253, 248, 240);
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.7);
  doc.roundedRect(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 3, 3, 'FD');

  const qrSize = 50;
  doc.addImage(
    qrDataUrl,
    'PNG',
    qrBoxX + (qrBoxSize - qrSize) / 2,
    qrBoxY + (qrBoxSize - qrSize) / 2,
    qrSize,
    qrSize
  );

  // Instrucción debajo del QR
  const instrY = qrBoxY + qrBoxSize + 8;
  doc.setTextColor(253, 248, 240);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text('Apunta con la cámara de tu celular', width / 2, instrY, {
    align: 'center',
  });

  // Línea divisoria dorada
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.3);
  doc.line(22, instrY + 5, width - 22, instrY + 5);

  // Firma fija
  doc.setTextColor(212, 175, 55);
  doc.setFont('times', 'italic');
  doc.setFontSize(10.5);
  doc.text(FIXED_SIGNATURE, width / 2, instrY + 12, { align: 'center' });

  // Slug / URL discreta al pie
  doc.setTextColor(180, 195, 215);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  const shortUrl = cardUrl.replace(/^https?:\/\//, '');
  doc.text(shortUrl, width / 2, height - 11, {
    align: 'center',
    maxWidth: width - 22,
  });

  doc.save(`tarjeta-navidad-${slug}.pdf`);
}
