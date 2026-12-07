
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { mode, level, duration, groupSize, focuses } =
      await req.json();

    const apiKey = Deno.env.get("GEMINI_API_KEY");

    if (!apiKey) {
      throw new Error("Missing GEMINI_API_KEY secret");
    }

    const prompt = `
You are Rally, an expert pickleball coach and practice planner.

Create a realistic pickleball training session using these details:
- Mode: ${mode}
- Skill level: ${level}
- Session duration: ${duration} minutes
- Number of players or students: ${groupSize}
- Focus areas: ${focuses.join(", ")}

Create a structured session with multiple drills.
Adapt drill selection, duration, setup, rotations, and coaching
instructions to the group size and skill level.

The total drill durations must add up to exactly ${duration} minutes.
Do not simply divide time equally between focus areas.

Return ONLY valid JSON in this structure:
{
  "sessionTitle": "A short session title",
  "summary": "A brief explanation of the session",
  "drills": [
    {
      "name": "Drill name",
      "focus": "Focus area",
      "duration": 10,
      "objective": "What players are practicing",
      "setup": "How to set up the drill",
      "instructions": ["Step 1", "Step 2"],
      "coachingCues": ["Cue 1", "Cue 2"]
    }
  ]
}
`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.7,
          },
        }),
      }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Gemini API error: ${error}`);
    }

    const result = await response.json();
    const generatedText =
      result.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!generatedText) {
      throw new Error("Gemini returned an empty response");
    }

    return new Response(generatedText, {
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});
