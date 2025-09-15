import { adminClient } from "@/lib/sanity/client";

export const POST = async (req: Request) => {
  const { id } = await req.json();

  try {
    await adminClient.delete(id);
    console.log("⭕Workout deleted successfully!", id);
    return Response.json({
      success: true,
      message: "Workout deleted successfully!",
    });
  } catch (err) {
    if (err instanceof Error) {
      console.error("😨【delete-workout+api Error】:", err);
      return Response.json({ msg: err.message }, { status: 500 });
    }
  }
};
