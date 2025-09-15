import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface WorkoutSet {
  id: string;
  reps: string;
  weight: string;
  weightUnit: "kg" | "lbs";
  isCompleted: boolean;
}

interface WorkoutExercise {
  id: string;
  sanityId: string;
  name: string;
  sets: WorkoutSet[];
}

interface WorkoutStore {
  workoutExercises: WorkoutExercise[];
  weightUnit: "kg" | "lbs";

  addExercise: (exerciseId: string, exerciseName: string) => void;
  deleteExercise: (exerciseId: string) => void;
  setWeightUnit: (unit: "kg" | "lbs") => void;
  resetWorkout: () => void;
  addNewSet: (exerciseId: string) => void;
  updateSet: (
    exerciseId: string,
    setId: string,
    field: "reps" | "weight",
    value: string
  ) => void;
  toggleComplete: (exerciseId: string, setId: string) => void;
  deleteSet: (exerciseId, setId) => void;
}

export const useWorkoutStore = create<WorkoutStore>()(
  persist(
    (set) => ({
      workoutExercises: [],
      weightUnit: "kg",

      addExercise: (exerciseId, exerciseName) =>
        set((state) => {
          const newExercise: WorkoutExercise = {
            id: Math.random().toString(36).substring(2, 9),
            sanityId: exerciseId,
            name: exerciseName,
            sets: [], // Start with empty sets
          };
          return {
            workoutExercises: [...state.workoutExercises, newExercise],
          };
        }),
      deleteExercise: (exerciseId) =>
        set((state) => ({
          workoutExercises: state.workoutExercises.filter(
            (exercise) => exercise.id !== exerciseId
          ),
        })),

      setWeightUnit: (unit) => set({ weightUnit: unit }),
      resetWorkout: () => set({ workoutExercises: [] }),
      addNewSet: (exerciseId) =>
        set((state) => {
          const newSet = {
            id: Math.random().toString(36).substring(2, 9),
            reps: "",
            weight: "",
            weightUnit: state.weightUnit,
            isCompleted: false,
          };
          const update = state.workoutExercises.map((exercise) =>
            exercise.id === exerciseId
              ? { ...exercise, sets: [...exercise.sets, newSet] }
              : exercise
          );
          return { workoutExercises: update };
        }),
      updateSet: (exerciseId, setId, field, value) =>
        set((state) => ({
          workoutExercises: state.workoutExercises.map((exercise) =>
            exercise.id === exerciseId
              ? {
                  ...exercise,
                  sets: exercise.sets.map((set) =>
                    set.id === setId ? { ...set, [field]: value } : set
                  ),
                }
              : exercise
          ),
        })),
      toggleComplete: (exerciseId, setId) =>
        set((state) => ({
          workoutExercises: state.workoutExercises.map((exercise) =>
            exercise.id === exerciseId
              ? {
                  ...exercise,
                  sets: exercise.sets.map((set) =>
                    set.id === setId
                      ? { ...set, isCompleted: !set.isCompleted }
                      : set
                  ),
                }
              : exercise
          ),
        })),
      deleteSet: (exerciseId, setId) =>
        set((state) => ({
          workoutExercises: state.workoutExercises.map((exercise) =>
            exercise.id === exerciseId
              ? {
                  ...exercise,
                  sets: exercise.sets.filter((set) => set.id !== setId),
                }
              : exercise
          ),
        })),
    }),
    {
      name: "workout-storage",
      storage: createJSONStorage(() => AsyncStorage),
      // selects the partial state to persist
      partialize: (state) => ({ weightUnit: state.weightUnit }),
    }
  )
);
