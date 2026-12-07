import QRCode from "qrcode";

/** Erzeugt einen QR-Code als PNG-Data-URL. */
export async function toQrDataUrl(text: string): Promise<string> {
  return QRCode.toDataURL(text, {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 280,
    color: {
      dark: "#0F172A",
      light: "#FFFFFF",
    },
  });
}
