import QRCode from "qrcode";

export function certificatePath(token: string) {
  return "/verify/" + encodeURIComponent(token);
}

export async function certificateQr(token: string) {
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "https://groptofoundation.org";
  const verificationUrl = new URL(certificatePath(token), origin).href;
  const qrImage = await QRCode.toDataURL(verificationUrl, {
    width: 384,
    margin: 4,
    errorCorrectionLevel: "M",
  });
  return { verificationUrl, qrImage };
}
