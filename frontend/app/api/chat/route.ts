const BACKEND_URL = process.env.PYTHON_BACKEND_URL ?? "http://localhost:8000";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);

  if (!body?.question || typeof body.question !== "string") {
    return Response.json({ detail: "A question is required." }, { status: 400 });
  }

  let backendResponse: Response;
  try {
    backendResponse = await fetch(`${BACKEND_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: body.question }),
    });
  } catch {
    return Response.json({ detail: "Could not reach the assistant backend." }, { status: 503 });
  }

  const data = await backendResponse.json().catch(() => null);

  if (!backendResponse.ok) {
    return Response.json(
      { detail: data?.detail ?? "The assistant backend returned an error." },
      { status: backendResponse.status },
    );
  }

  return Response.json(data);
}
