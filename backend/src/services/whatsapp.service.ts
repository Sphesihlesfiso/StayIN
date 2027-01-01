interface PropertyMatchWhatsAppData {
  phone: string;
  username: string;
  propertyTitle: string;
  monthlyRent: number | string;
  propertyUrl: string;
}

export const sendPropertyMatchWhatsApp = async (
  data: PropertyMatchWhatsAppData
): Promise<void> => {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const apiVersion = process.env.WHATSAPP_API_VERSION;
  const templateName = process.env.WHATSAPP_PROPERTY_MATCH_TEMPLATE;

  if (!token || !phoneNumberId || !apiVersion || !templateName) {
    throw new Error("WhatsApp configuration is incomplete.");
  }

  // Store numbers in international format without spaces.
  const phone = data.phone.replace(/[\s()+-]/g, "");

  if (!/^\d{8,15}$/.test(phone)) {
    throw new Error("Invalid WhatsApp phone number format.");
  }

  const response = await fetch(
    `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: phone,
        type: "template",
        template: {
          name: templateName,
          language: {
            code: "en",
          },
          components: [
            {
              type: "body",
              parameters: [
                { type: "text", text: data.username },
                { type: "text", text: data.propertyTitle },
                { type: "text", text: String(data.monthlyRent) },
                { type: "text", text: data.propertyUrl },
              ],
            },
          ],
        },
      }),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result?.error?.message ?? "WhatsApp message delivery failed."
    );
  }
};