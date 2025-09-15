import StatsItem from "@/components/StatsItem";
import { client } from "@/lib/sanity/client";
import { WORKOUTS_BY_USER_ID } from "@/lib/sanity/queries";
import { Workout } from "@/lib/sanity/types";
import {
  averageDuration,
  dateTodayYesterday,
  formatDuration,
  totalDuration,
  totalSets,
} from "@/lib/utils";
import { styles } from "@/styles";
import { useAuth, useUser } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const Home = () => {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const { userId } = useAuth();
  const {
    user: { firstName },
  } = useUser();

  const lastWorkout = workouts[0];

  const fetchWorkouts = async () => {
    try {
      const result = await client.fetch(WORKOUTS_BY_USER_ID, { userId });
      setWorkouts(result);
    } catch (err) {
      if (err instanceof Error) {
        console.error("😨Error fetchWorkouts:", err.message);
        Alert.alert("Error", err.message);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchWorkouts();
  }, [userId]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchWorkouts();
  };

  if (loading) return <ActivityIndicator size="large" className="flex-1" />;

  return (
    <SafeAreaView edges={["top"]} className="flex-1 p-4">
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["royalblue"]} // Android
          />
        }
      >
        <View className="gap-4">
          {/* Header */}
          <View>
            <Text className="text-lg text-gray-600">Welcome back,</Text>
            <Text className="text-3xl font-bold">
              {firstName || "Athlete"} 💪
            </Text>
          </View>

          {/* Stats Overview */}
          <View
            className="gap-4 p-4 bg-white rounded-2xl"
            style={[styles.shadow4]}
          >
            <Text className="text-lg font-semibold">Your Stats</Text>
            <View className="flex-row justify-between">
              <StatsItem
                value={workouts.length}
                text1="Total"
                text2="Workouts"
              />
              <StatsItem
                value={totalDuration(workouts)}
                text1="Total"
                text2="Duration"
              />
              <StatsItem
                value={averageDuration(workouts)}
                text1="Average"
                text2="Duration"
              />
            </View>
          </View>

          {/* Quick Actions */}
          <View className="gap-3">
            <Text className="text-lg font-semibold">Quick Actions</Text>

            {/* Start Workout */}
            <TouchableOpacity
              onPress={() => router.push("/workout")}
              activeOpacity={0.8}
              className="p-4 flex-row justify-between items-center  rounded-2xl bg-blue-600"
              style={[styles.shadow4]}
            >
              <View className="gap-4 flex-row items-center">
                <Ionicons
                  name="play"
                  size={20}
                  color="white"
                  className="bg-blue-500 rounded-full p-4"
                />
                <View>
                  <Text className="text-xl font-semibold text-white">
                    Start Workout
                  </Text>
                  <Text className="text-blue-100">
                    Begin your training session
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={30} color="white" />
            </TouchableOpacity>

            {/* Action Grid */}
            <View className="gap-4 flex-row justify-between">
              <TouchableOpacity
                onPress={() => router.push("/history")}
                activeOpacity={0.7}
                className="p-3 flex-1 items-center bg-white rounded-2xl"
                style={[styles.shadow4]}
              >
                <Ionicons
                  name="time-outline"
                  size={24}
                  className="p-4 mb-2 bg-gray-200 rounded-full"
                />
                <Text>Workout</Text>
                <Text>History</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => router.push("/exercises")}
                activeOpacity={0.7}
                className="p-3 flex-1 items-center bg-white rounded-2xl"
                style={[styles.shadow4]}
              >
                <Ionicons
                  name="barbell-outline"
                  size={24}
                  className="p-4 mb-2 bg-gray-200 rounded-full"
                />
                <Text>Browse</Text>
                <Text>Exercises</Text>
              </TouchableOpacity>
            </View>

            {/* Last Workout */}
            {lastWorkout && (
              <View className="gap-2">
                <Text className="text-lg font-semibold">Last Workout</Text>
                <TouchableOpacity
                  onPress={() => router.push("/history")}
                  className="gap-3 p-4 bg-white rounded-2xl"
                  style={[styles.shadow4]}
                >
                  <View className="flex-row justify-between items-center">
                    <View className="gap-1">
                      <Text className="font-semibold">
                        {dateTodayYesterday(lastWorkout.date)}
                      </Text>
                      <View className="gap-2 flex-row items-center">
                        <Ionicons name="time-outline" size={16} color="gray" />
                        <Text className="text-gray-500">
                          {formatDuration(lastWorkout.duration)}
                        </Text>
                      </View>
                    </View>
                    <Ionicons
                      name="fitness-outline"
                      size={24}
                      color="royalblue"
                      className="p-2 bg-blue-100 rounded-full"
                    />
                  </View>
                  <View className="flex-row justify-between items-center">
                    <Text className="text-gray-500">
                      {lastWorkout.exercises.length} exercises •{" "}
                      {totalSets(lastWorkout)} sets
                    </Text>
                    <Ionicons name="chevron-forward" size={20} color="gray" />
                  </View>
                </TouchableOpacity>
              </View>
            )}

            {/* Empty State for No Workouts */}
            {workouts.length === 0 && (
              <View className="gap-2 p-6 bg-white items-center">
                <Ionicons
                  name="barbell-outline"
                  size={40}
                  color="royalblue"
                  className="p-2 bg-blue-100 rounded-full"
                />
                <Text className="text-lg font-semibold">
                  Ready to start your fitness journey?
                </Text>
                <Text className="text-center text-gray-500">
                  Track your workouts and see your progress over time
                </Text>
                <TouchableOpacity
                  onPress={() => router.push("/workout")}
                  activeOpacity={0.8}
                  className="p-4 bg-blue-600 rounded-2xl"
                >
                  <Text className="text-white font-semibold">
                    Start Your First Workout
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};
export default Home;
