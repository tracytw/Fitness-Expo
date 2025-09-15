import { WorkoutDoc } from "@/app/api/save-workout+api";
import ExerciseSelectionModal from "@/components/ExerciseSelectionModal";
import { client } from "@/lib/sanity/client";
import { EXERCISE_BY_ID } from "@/lib/sanity/queries";
import { useWorkoutStore } from "@/lib/store/workout-store";
import { styles } from "@/styles";
import { useAuth } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useStopwatch } from "react-timer-hook";

const ActiveWorkout = () => {
  const { userId } = useAuth();
  const [showExerciseSelection, setShowExerciseSelection] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const {
    workoutExercises,
    weightUnit,
    deleteExercise,
    setWeightUnit,
    addNewSet,
    updateSet,
    toggleComplete,
    deleteSet,
    resetWorkout,
  } = useWorkoutStore();

  // Duration Timer
  const { seconds, minutes, totalSeconds, reset } = useStopwatch({
    autoStart: true,
  });

  // Reset timer when screen is focused and no active workout (fresh start)
  useFocusEffect(
    // Only reset if we have no exercises (indicates a fresh start after ending workout)
    useCallback(() => {
      if (workoutExercises.length === 0) reset();
    }, [workoutExercises.length, reset])
  );

  const durationTimer = () =>
    `${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;

  const cancelWorkout = () => {
    Alert.alert(
      "Cancel Workout",
      "Are you sure you want to cancel the workout?",
      [
        { text: "No", style: "cancel" },
        {
          text: "Cancel Workout",
          onPress: () => {
            resetWorkout();
            router.push("/workout");
          },
        },
      ]
    );
  };

  const saveWorkoutToSanity = async () => {
    setIsSaving(true);
    try {
      // Use stopwatch total seconds for duration
      const duration = totalSeconds;

      // Transform exercises data to match Sanity schema
      const exercisesForSanity = await Promise.all(
        workoutExercises.map(async ({ sanityId, name, sets }) => {
          // Find the exercise document in Sanity by name
          const sanityExercise = await client.fetch(EXERCISE_BY_ID, {
            id: sanityId,
          });

          if (!sanityExercise)
            throw new Error(`Exercise "${name}" not found in sanity`);

          // Transform sets to match schema (only completed sets, convert to numbers)
          const setsForSanity = sets
            .filter(
              ({ isCompleted, reps, weight }) => isCompleted && reps && weight
            )
            .map(({ id, reps, weight, weightUnit }) => ({
              _type: "set",
              _key: id,
              reps: parseInt(reps, 10) || 0,
              weight: parseFloat(weight) || 0,
              weightUnit,
            }));

          return {
            _type: "workoutExercise",
            _key: Math.random().toString(36).substring(2, 9),
            exercise: {
              _type: "reference",
              _ref: sanityExercise._id,
            },
            sets: setsForSanity,
          };
        })
      );

      // Create the Sanity workout document
      const workoutDoc: WorkoutDoc = {
        _type: "workout",
        userId,
        date: new Date().toISOString(),
        duration,
        exercises: exercisesForSanity,
      };

      // Save to Sanity via API
      const result = await fetch("/api/save-workout", {
        method: "POST",
        body: JSON.stringify({ workoutDoc }),
      });

      // console.log("⭕saveWorkoutToSanity 'result':", result);
      return true;
    } catch (err) {
      if (err instanceof Error) {
        console.error("😨Error saveWorkoutToSanity:", err.message);
        Alert.alert("😨Error saveWorkoutToSanity", err.message);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const saveWorkout = async () => {
    const saved = await saveWorkoutToSanity();

    if (saved) {
      Alert.alert("Workout Saved", "Your workout has been saved successfully!");
      resetWorkout();
      router.replace("/history?refresh=true");
    }
  };

  const onCompleteWorkoutPress = () => {
    Alert.alert(
      "Complete Workout",
      "Are you sure you want to complete the workout?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Complete", onPress: () => saveWorkout() },
      ]
    );
  };

  const disableCompleteButton =
    isSaving ||
    workoutExercises.length === 0 ||
    workoutExercises.some(({ sets }) =>
      sets.some(({ isCompleted }) => !isCompleted)
    ) ||
    workoutExercises.some(({ sets }) => sets.length === 0);

  return (
    <SafeAreaView className="flex-1 bg-gray-200">
      {/* Header */}
      <View className="p-4 flex-row justify-between border-b-2 border-gray-400">
        <View>
          <Text className="text-xl font-semibold">Active Workout</Text>
          <Text>{durationTimer()}</Text>
        </View>
        <View className="gap-3 flex-row items-center">
          {/* Weight Unit Toggle */}
          <View className="flex-row bg-gray-700 rounded-lg">
            {/* kg */}
            <TouchableOpacity
              onPress={() => setWeightUnit("kg")}
              className={`px-3 py-1 rounded-lg ${
                weightUnit === "kg" && "bg-blue-600"
              }`}
            >
              <Text
                className={`${
                  weightUnit === "kg" ? "text-white" : "text-gray-300"
                }`}
              >
                kg
              </Text>
            </TouchableOpacity>
            {/* lbs */}
            <TouchableOpacity
              onPress={() => setWeightUnit("lbs")}
              className={`px-3 py-1 rounded-lg ${
                weightUnit === "lbs" && "bg-blue-600"
              }`}
            >
              <Text
                className={`${
                  weightUnit === "lbs" ? "text-white" : "text-gray-300"
                }`}
              >
                lbs
              </Text>
            </TouchableOpacity>
          </View>

          {/* Cancel Workout */}
          <TouchableOpacity
            onPress={cancelWorkout}
            activeOpacity={0.8}
            className="py-2 px-3 bg-red-500 rounded-lg"
          >
            <Text className="text-white">Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Content Area */}
      <View className="gap-4 p-4 items-center">
        <Text className="text-xl">{workoutExercises.length} exercises</Text>

        {/* If no exercises, show a message */}
        {workoutExercises.length === 0 && (
          <View className="gap-2 items-center">
            <Ionicons name="barbell-outline" size={48} color="gray" />
            <Text className="text-xl font-medium">No exercises yet</Text>
            <Text className="text-gray-600 text-center">
              Get started by adding your first exercise below
            </Text>
          </View>
        )}

        {/* All Exercises - Vertical List */}
        <KeyboardAvoidingView behavior="padding" className="w-full">
          <ScrollView showsVerticalScrollIndicator={false}>
            <View className="gap-4">
              {workoutExercises.map(
                ({ id: exerciseId, sanityId, name, sets }) => (
                  <View
                    key={exerciseId}
                    className="bg-white rounded-2xl"
                    style={[styles.shadow4]}
                  >
                    {/* Exercise Info & Delete */}
                    <TouchableOpacity
                      key={exerciseId}
                      onPress={() =>
                        router.push(`/exercise-detail?id=${sanityId}`)
                      }
                      className="p-4 flex-row justify-between items-center border-b-2 border-gray-100"
                    >
                      <View>
                        <Text className="text-xl font-semibold">{name}</Text>
                        <Text>
                          {sets.length} sets •{" "}
                          {sets.filter((set) => set.isCompleted).length}{" "}
                          completed
                        </Text>
                      </View>
                      {/* Delete Exercise Button */}
                      <TouchableOpacity
                        onPress={() => deleteExercise(exerciseId)}
                      >
                        <Ionicons
                          name="trash-outline"
                          size={28}
                          color="white"
                          className="p-1 bg-red-500 rounded-lg"
                        />
                      </TouchableOpacity>
                    </TouchableOpacity>

                    {/* Sets */}
                    <View className="gap-4 p-4">
                      <Text className="text-lg font-semibold">Sets</Text>
                      {sets.length === 0 ? (
                        <Text className="text-center text-gray-600">
                          No sets yet. Add your first set below.
                        </Text>
                      ) : (
                        sets.map(
                          (
                            {
                              id: setId,
                              reps,
                              weight,
                              weightUnit,
                              isCompleted,
                            },
                            index
                          ) => (
                            <View
                              key={setId}
                              className={`gap-3 p-2 flex-row items-center rounded-2xl border ${
                                isCompleted
                                  ? "bg-green-100 border-green-300"
                                  : "bg-gray-100 border-gray-300"
                              }`}
                            >
                              {/* Index */}
                              <Text className="pl-2 text-xl">{index + 1}</Text>
                              {/* Reps */}
                              <View className="flex-1">
                                <Text className="text-sm text-gray-600">
                                  Reps
                                </Text>
                                <TextInput
                                  value={reps}
                                  onChangeText={(value) =>
                                    updateSet(exerciseId, setId, "reps", value)
                                  }
                                  placeholder="0"
                                  placeholderTextColor="lightgray"
                                  keyboardType="numeric"
                                  editable={!isCompleted}
                                  className={`rounded-lg text-center border border-gray-400  ${
                                    isCompleted ? "bg-gray-100" : "bg-white"
                                  }`}
                                />
                              </View>
                              {/* Weight */}
                              <View className="flex-1">
                                <Text className="text-sm text-gray-600">
                                  Weight ({weightUnit})
                                </Text>
                                <TextInput
                                  value={weight}
                                  onChangeText={(value) =>
                                    updateSet(
                                      exerciseId,
                                      setId,
                                      "weight",
                                      value
                                    )
                                  }
                                  placeholder="0"
                                  placeholderTextColor="lightgray"
                                  keyboardType="numeric"
                                  editable={!isCompleted}
                                  className={`rounded-lg text-center border border-gray-400 ${
                                    isCompleted ? "bg-gray-100" : "bg-white"
                                  }`}
                                />
                              </View>
                              {/* Complete Set Button */}
                              <TouchableOpacity
                                onPress={() =>
                                  toggleComplete(exerciseId, setId)
                                }
                                disabled={sets.some(
                                  ({ reps, weight }) => !reps || !weight
                                )}
                              >
                                <Ionicons
                                  name="checkmark"
                                  size={28}
                                  color={`${isCompleted ? "white" : "gray"}`}
                                  className={`p-1 rounded-lg border ${
                                    isCompleted
                                      ? "bg-green-400 border-green-600"
                                      : "bg-gray-300 border-gray-400"
                                  }`}
                                />
                              </TouchableOpacity>
                              {/* Delete Set Button */}
                              <TouchableOpacity
                                onPress={() => deleteSet(exerciseId, setId)}
                              >
                                <Ionicons
                                  name="trash-outline"
                                  size={28}
                                  color="white"
                                  className="p-1 rounded-lg bg-red-500 border border-red-700 "
                                />
                              </TouchableOpacity>
                            </View>
                          )
                        )
                      )}

                      {/* Add Set Button */}
                      <TouchableOpacity
                        onPress={() => addNewSet(exerciseId)}
                        className="p-2 gap-2 flex-row justify-center items-center bg-blue-100 border-2 border-dashed border-blue-300 rounded-lg"
                      >
                        <Ionicons name="add" size={20} />
                        <Text className="text-lg">Add Set</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )
              )}

              {/* Add Exercise */}
              <TouchableOpacity
                onPress={() => setShowExerciseSelection(true)}
                activeOpacity={0.7}
                className="gap-3 p-3 flex-row justify-center items-center bg-blue-700 rounded-2xl"
              >
                <Ionicons name="add" size={24} color="white" />
                <Text className="text-lg text-white">Add Exercise</Text>
              </TouchableOpacity>

              {/* Complete Workout Button */}
              <TouchableOpacity
                onPress={onCompleteWorkoutPress}
                disabled={disableCompleteButton}
                className={`p-3 rounded-2xl items-center ${
                  disableCompleteButton ? "bg-gray-400" : "bg-green-600"
                }`}
              >
                {isSaving ? (
                  <View className="gap-3 flex-row">
                    <ActivityIndicator color="white" />
                    <Text className="text-lg text-white font-semibold">
                      Saving...
                    </Text>
                  </View>
                ) : (
                  <Text className="text-lg text-white font-semibold">
                    Complete Workout
                  </Text>
                )}
              </TouchableOpacity>

              {/* Bottom Safe Area */}
              <View className="h-[150]" />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>

      {/* Exercises Selection Modal */}
      <ExerciseSelectionModal
        visible={showExerciseSelection}
        onClose={() => setShowExerciseSelection(false)}
      />

      {/* Saving Overlay */}
      {isSaving && (
        <View className="p-8 absolute inset-0 justify-center bg-black/50">
          <View className="gap-4 p-8 bg-white rounded-2xl items-center">
            <ActivityIndicator size="large" />
            <Text className="text-lg">Saving Workout...</Text>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};
export default ActiveWorkout;
