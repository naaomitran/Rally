
export type PlanRequest = {
  mode: string;
  level: string;
  duration: number;
  groupSize: number;
  focuses: string[];
};

export async function generatePlan(request: PlanRequest) {
  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Missing Supabase connection settings.");
  }

  const response = await fetch(
    `${supabaseUrl}/functions/v1/generate-plan`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${supabaseKey}`,
        "apikey": supabaseKey,
      },
      body: JSON.stringify(request),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Unable to generate your practice plan.");
  }

  return result;
}
