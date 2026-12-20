// Country of the visitor, used only to prefill the email draft in the chat. Nothing is stored.
export async function GET(request: Request) {
  // Set by Vercel from the public IP; absent in local development
  const code = request.headers.get("x-vercel-ip-country")?.toUpperCase() ?? "";
  return Response.json(
    { country: /^[A-Z]{2}$/.test(code) ? code : null },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
