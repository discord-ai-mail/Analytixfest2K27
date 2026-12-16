// Retired endpoint. Deploy this response over any previously deployed handler.
Deno.serve(() => new Response("Automatic bank verification has been retired.", { status: 410 }));
