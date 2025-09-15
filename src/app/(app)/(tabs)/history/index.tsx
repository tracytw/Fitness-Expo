import { client } from "@/lib/sanity/client";
import { WORKOUTS_BY_USER_ID } from "@/lib/sanity/queries";
import {
  Exercise,
  Workout,
  WORKOUTS_BY_USER_IDResult,
} from "@/lib/sanity/types";
import { dateTodayYesterday, formatDuration, totalSets } from "@/lib/utils";
import { styles } from "@/styles";
import { useAuth } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import workout from "sanity/schemaTypes/workout";

const History = () => {
  const { refresh } = useLocalSearchParams();

  const { userId } = useAuth();
  const [loading, setLoading] = useState(true);
  const [workouts, setWorkouts] = useState<WORKOUTS_BY_USER_IDResult>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchWorkouts = async () => {
    setLoading(true);
    try {
      const result = await client.fetch(WORKOUTS_BY_USER_ID, { userId });
      setWorkouts(result);
    } catch (err) {
      err instanceof Error &&
        console.log("😨Error fetchWorkouts:", err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchWorkouts();
  }, [userId]);

  useEffect(() => {
    if (refresh) {
      fetchWorkouts();
      router.replace("/history");
    }
  }, [refresh]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchWorkouts();
  };

  if (loading) return <ActivityIndicator size="large" className="flex-1" />;

  return (
    <SafeAreaView edges={["top"]} className="flex-1">
      {/* Header */}
      <View className="p-4 border-b-2 border-gray-300">
        <Text className="text-2xl font-semibold">Workout History</Text>
        <Text className="text-gray-600">
          {workouts.length} workouts completed
        </Text>
      </View>

      {/* Workout List */}
      {!workouts.length ? (
        <View className="py-10 items-center">
          <Ionicons name="barbell-outline" size={64} color="gray" />
          <Text className="text-xl font-semibold">No workouts yet</Text>
          <Text className="text-gray-600">
            Your completed workouts will appear here
          </Text>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          <View className="gap-4 p-4">
            {workouts.map((workout) => {
              const { _id, date, duration, exercises } = workout;
              return (
                <TouchableOpacity
                  key={_id}
                  onPress={() =>
                    router.push(`/history/workout-record?id=${_id}`)
                  }
                  className="gap-2 p-4 bg-white rounded-2xl"
                  style={[styles.shadow4]}
                >
                  <Ionicons
                    name="fitness-outline"
                    size={24}
                    color="royalblue"
                    className="p-2 absolute top-4 right-4 bg-blue-100 rounded-full"
                  />
                  {/* Date */}
                  <Text className="font-bold">{dateTodayYesterday(date)}</Text>

                  {/* Duration */}
                  <View className="gap-2 flex-row items-center">
                    <Ionicons name="time-outline" size={20} color="gray" />
                    <Text className="text-gray-600">
                      {formatDuration(duration)}
                    </Text>
                  </View>

                  {/* Exercises/Sets Length*/}
                  <View className="gap-3 flex-row items-center">
                    <Text className="p-2 bg-gray-100 rounded-xl">
                      {exercises.length} exercises
                    </Text>
                    <Text className="p-2 bg-gray-100 rounded-xl">
                      {totalSets(workout)} sets
                    </Text>
                  </View>

                  {/* Exercise Name List*/}
                  <Text>Exercises:</Text>
                  <View className="gap-2 flex-row flex-wrap">
                    {exercises.map(({ exercise: { _id, name } }) => (
                      <Text
                        key={_id}
                        className="px-2 py-1 rounded-lg bg-blue-100 text-blue-700"
                      >
                        {name}
                      </Text>
                    ))}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};
export default History;
