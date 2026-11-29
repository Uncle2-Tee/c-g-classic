export const WHATSAPP_NUMBER = "233536289911";

export function generateWhatsAppLink(text: string): string {
  const encoded = encodeURIComponent(text);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
}

export function getProductWhatsAppMessage(
  productName: string,
  color: string,
  size: string,
  quantity: number,
  priceGhs: number,
): string {
  const formattedPrice = priceGhs.toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const message = `Hello! I would like to order a suit from your website.
Product: ${productName}
Colour: ${color}
Size: ${size}
Quantity: ${quantity}
Price: GH₵ ${formattedPrice}
Please confirm availability and provide ordering and delivery details.
Thank you.`;

  return generateWhatsAppLink(message);
}
