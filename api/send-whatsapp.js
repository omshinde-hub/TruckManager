export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const {
    customerMobile,
    customerName,
    tripCount,
    tripRate,
    totalAmount,
    paidAmount,
    pendingAmount,
    totalPending,
  } = req.body;

  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_ID;

  if (!token || !phoneId) {
    return res.status(500).json({ error: "WhatsApp env variables missing" });
  }

  try {
    const response = await fetch(
      `https://graph.facebook.com/v21.0/${phoneId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: `91${customerMobile}`,
          type: "template",
          template: {
            name: "trip_receipt",
            language: { code: "mr" },
            components: [
              {
                type: "body",
                parameters: [
                  { type: "text", text: String(customerName) },
                  { type: "text", text: String(tripCount) },
                  { type: "text", text: String(tripRate) },
                  { type: "text", text: String(totalAmount) },
                  { type: "text", text: String(paidAmount) },
                  { type: "text", text: String(pendingAmount) },
                  { type: "text", text: String(totalPending) },
                ],
              },
            ],
          },
        }),
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data });
    }

    return res.status(200).json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
