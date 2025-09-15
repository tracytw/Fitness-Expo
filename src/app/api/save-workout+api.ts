import { adminClient } from "@/lib/sanity/client";

export interface WorkoutDoc {
  _type: string;
  userId: string;
  date: string;
  duration: number;
  exercises: {
    _type: string;
    _key: string;
    exercise: {
      _type: string;
      _ref: string;
    };
    sets: {
      _type: string;
      _key: string;
      reps: number;
      weight: number;
      weightUnit: "lbs" | "kg";
    }[];
  }[];
}

export const POST = async (req: Request) => {
  const { workoutDoc }: { workoutDoc: WorkoutDoc } = await req.json();

  try {
    const result = await adminClient.create(workoutDoc);

    return Response.json({
      success: true,
      workoutId: result._id,
      message: "⭕Workout saved successfully",
    });
  } catch (err) {
    if (err instanceof Error) {
      console.error("😨【Error save-workout+api】:", err);
      return Response.json(
        { msg: `😨【Error save-workout+api】:${err.message}` },
        { status: 500 }
      );
    }
  }
};
