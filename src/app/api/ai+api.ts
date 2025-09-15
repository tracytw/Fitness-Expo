//【API Routes >>> app/hello+api.ts】https://docs.expo.dev/router/reference/api-routes/
import OpenAI from "openai";

export const POST = async (req: Request) => {
  const { exerciseName } = await req.json();

  const prompt = `
    You are a fitness coach.
    You are given an exercise, provide clear instructions on how to perform the exercise. Include if any equipment is required. Explain the exercise in detail and for a beginner.
    The exercise name is: ${exerciseName}
    Keep it short and concise. Use markdown formatting.
    Use the following format:
    ## Equipment Required
    ## Instructions
    ### Tips
    ### Variations
    ### Safety
    keep spacing between the headings and the content.
    Always use headings and subheadings.
    `;

  try {
    const client = new OpenAI();

    const response = await client.responses.create({
      model: "gpt-5-nano",
      input: prompt,
    });

    return Response.json({ message: response.output_text });
  } catch (err) {
    if (err instanceof Error) {
      console.error("😨【ai+api Error】:", err.message);
      return Response.json({ msg: err.message }, { status: 500 });
    }
  }
};
