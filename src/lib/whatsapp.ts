export const WHATSAPP_NUMBER = "233536289911";

export function generateWhatsAppLink(text: string): string {
  const encoded = encodeURIComponent(text);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
}

export type ProductOrderDetails = {
  productCode: string;
  includedGarments?: string | null;
  fabricComposition?: string | null;
  fit?: string | null;
  countryOfManufacture?: string | null;
};

export function getProductWhatsAppMessage(
  productName: string,
  color: string,
  size: string,
  quantity: number,
  priceGhs: number,
  details?: ProductOrderDetails,
): string {
  const formattedPrice = priceGhs.toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const detailLines = [
    details?.includedGarments ? `Included: ${details.includedGarments}` : "",
    details?.fabricComposition ? `Fabric composition: ${details.fabricComposition}` : "",
    details?.fit ? `Fit: ${details.fit}` : "",
    `Country of manufacture: ${details?.countryOfManufacture ?? "Please confirm"}`,
  ].filter(Boolean);
  const message = [
    "Hello! I would like to order a suit from your website.",
    `Product: ${productName}`,
    `Product code: ${details?.productCode ?? "Please confirm"}`,
    `Colour: ${color}`,
    `Size: ${size}`,
    ...detailLines,
    `Quantity: ${quantity}`,
    `Price: GH₵ ${formattedPrice}`,
    "Please confirm availability and provide ordering and delivery details.",
    "Thank you.",
  ].join("\n");

  return generateWhatsAppLink(message);
}
