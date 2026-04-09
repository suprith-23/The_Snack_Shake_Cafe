export async function publishOrderEvent(params: {
  orderId: string;
  status: string;
  prepMinutes?: number;
  etaAt?: Date | null;
}) {
  const url = process.env.REALTIME_SERVER_URL;
  if (!url) return;
  try {
    await fetch(`${url.replace(/\/$/, "")}/emit`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-realtime-token": process.env.REALTIME_EMIT_TOKEN || "",
      },
      body: JSON.stringify({
        event: "order:status",
        room: `order:${params.orderId}`,
        payload: {
          orderId: params.orderId,
          status: params.status,
          prepMinutes: params.prepMinutes ?? 0,
          etaAt: params.etaAt ?? null,
        },
      }),
    });
  } catch {
    // non-blocking
  }
}

