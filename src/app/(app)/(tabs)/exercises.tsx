import ExerciseCard from "@/components/ExerciseCard";
import { client } from "@/lib/sanity/client";
import { ALL_EXERCISES } from "@/lib/sanity/queries";
import { Exercise } from "@/lib/sanity/types";
import { styles } from "@/styles";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const Exercises = () => {
  const [search, setSearch] = useState("");
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [filteredExercises, setFilteredExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchExercises = async () => {
    try {
      const result = await client.fetch(ALL_EXERCISES);
      setExercises(result);
      setFilteredExercises(result);
    } catch (err) {
      err instanceof Error &&
        console.error("😨Error fetchExercises:", err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchExercises();
  }, []);

  useEffect(() => {
    const filtered = exercises.filter(({ name }) =>
      name.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredExercises(filtered);
  }, [search, exercises]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchExercises();
  };

  if (loading) return <ActivityIndicator size="large" className="flex-1" />;

  return (
    <SafeAreaView edges={["top"]} className="flex-1">
      {/* Header */}
      <View className="p-6 bg-white border-b border-gray-300">
        <Text className="text-xl font-bold">Exercise Library</Text>
        <Text className="text-gray-600">Discover and master new exercises</Text>

        {/* Search Bar */}
        <View className="gap-2 px-2 mt-2 bg-gray-200 rounded-xl flex-row items-center">
          <Ionicons name="search" size={20} color="gray" />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search exercises..."
            className="flex-1"
          />
          {search && (
            <Ionicons
              onPress={() => setSearch("")}
              name="close"
              size={16}
              className="p-1 bg-white rounded-full"
            />
          )}
        </View>
      </View>

      {/* Exercise List */}
      <FlatList
        data={filteredExercises}
        renderItem={({ item }) => (
          <ExerciseCard
            exercise={item}
            onPress={() => router.push(`/exercise-detail?id=${item._id}`)}
          />
        )}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ gap: 12, padding: 16 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["royalblue"]} // Android
            tintColor="royalblue" // iOS
            title="Pull to refresh exercises" // iOS
            titleColor="gray" // iOS
          />
        }
        ListEmptyComponent={
          <View
            className="py-10 bg-white items-center rounded-2xl"
            style={[styles.shadow4]}
          >
            <Ionicons name="fitness-outline" size={64} color="gray" />
            <Text className="text-lg font-semibold">
              {search ? "No exercises found" : "Loading exercises..."}
            </Text>
            <Text className="text-gray-600">
              {search
                ? "Try adjusting your search"
                : "Your exercises will appear here"}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};
export default Exercises;
