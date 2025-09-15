import WorkoutSummaryItem from "@/components/WorkoutSummaryItem";
import { client } from "@/lib/sanity/client";
import { WORKOUT_BY_WORKOUT_ID } from "@/lib/sanity/queries";
import { WORKOUT_BY_WORKOUT_IDResult } from "@/lib/sanity/types";
import {
  dateAndTime,
  formatDuration,
  totalSets,
  totalVolume,
} from "@/lib/utils";
import { styles } from "@/styles";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, Alert, ScrollView } from "react-native";

const WorkoutRecord = () => {
  const { id } = useLocalSearchParams();

  const [workout, setWorkout] = useState<WORKOUT_BY_WORKOUT_IDResult>();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchWorkout = async () => {
    setLoading(true);
    try {
      const result = await client.fetch(WORKOUT_BY_WORKOUT_ID, { id });
      setWorkout(result);
    } catch (err) {
      err instanceof Error && console.log("😨Error fetchWorkout:", err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchWorkout();
  }, [id]);

  const handleDelete = () => {
    Alert.alert("Delete", "Are you sure you want to delete this workout?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: deleteWorkout },
    ]);
  };

  const deleteWorkout = async () => {
    try {
      await fetch("/api/delete-workout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      router.replace("/history?refresh=true");
    } catch (err) {
      err instanceof Error &&
        console.error("😨Error deleteWorkout:", err.message);
    }
  };

  if (!workout) return;

  const { date, duration, exercises } = workout;

  return (
    <View className="flex-1">
      {/* Workout Summary */}
      <View className="gap-2 p-4 bg-white border-b-2 border-gray-300">
        <View className="flex-row justify-between items-center">
          <Text className="text-lg font-semibold">Workout Summary</Text>
          {/* Delete Workout Button*/}
          <TouchableOpacity
            onPress={handleDelete}
            activeOpacity={0.7}
            className="gap-1 p-2 flex-row items-center bg-red-400 rounded-lg"
          >
            <Ionicons name="trash-outline" size={16} color="white" />
            <Text className="text-white">Delete</Text>
          </TouchableOpacity>
        </View>
        <WorkoutSummaryItem icon="calendar-outline" text={dateAndTime(date)} />
        <WorkoutSummaryItem
          icon="time-outline"
          text={formatDuration(duration)}
        />
        <WorkoutSummaryItem
          icon="fitness-outline"
          text={`${exercises.length} exercises`}
        />
        <WorkoutSummaryItem
          icon="bar-chart-outline"
          text={`${totalSets(workout)} sets`}
        />
        <WorkoutSummaryItem
          icon="barbell-outline"
          text={`${totalVolume(workout)} total volume`}
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Exercise Cards */}
        <View className="gap-4 p-4">
          {workout.exercises.map(({ exercise: { _id, name }, sets }, index) => (
            <View
              key={_id}
              className="gap-2 p-4 bg-white rounded-2xl"
              style={[styles.shadow4]}
            >
              {/* Header */}
              <View className="flex-row justify-between items-center">
                <View>
                  <Text className="text-lg font-semibold">{name}</Text>
                  <Text className="text-gray-600">
                    {sets.length} sets completed
                  </Text>
                </View>
                <View className="size-12 items-center justify-center rounded-full bg-blue-100">
                  <Text className="text-2xl text-blue-600">{index + 1}</Text>
                </View>
              </View>

              {/* Sets */}
              <Text className="font-semibold">Sets:</Text>
              <View className="gap-2 p-3 bg-gray-100 rounded-2xl">
                {sets.map(({ _key, reps, weight, weightUnit }, index) => (
                  <View
                    key={_key}
                    className="flex-row justify-between items-center"
                  >
                    {/* Reps */}
                    <View className="gap-2 flex-row items-center">
                      <View className="size-6 items-center justify-center bg-gray-300 rounded-full">
                        <Text className="text-sm">{index + 1}</Text>
                      </View>
                      <Text>{reps} reps</Text>
                    </View>

                    {/* Weight */}
                    <View className="gap-2 flex-row items-center">
                      <Ionicons name="barbell-outline" size={20} color="gray" />
                      <Text>
                        {weight || 0} {weightUnit}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>

              {/* Volume */}
              <View className="flex-row justify-between items-center">
                <Text>Exercise Volume:</Text>
                <Text>{totalVolume(workout)}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};
export default WorkoutRecord;
