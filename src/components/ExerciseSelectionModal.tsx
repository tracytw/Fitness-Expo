import { client } from "@/lib/sanity/client";
import { ALL_EXERCISES } from "@/lib/sanity/queries";
import { ALL_EXERCISESResult, Exercise } from "@/lib/sanity/types";
import { useWorkoutStore } from "@/lib/store/workout-store";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  FlatList,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ExerciseCard from "./ExerciseCard";

interface Props {
  visible: boolean;
  onClose: () => void;
}

const ExerciseSelectionModal = ({ visible, onClose }: Props) => {
  const [search, setSearch] = useState("");
  const [exercises, setExercises] = useState<ALL_EXERCISESResult>([]);
  const [filteredExercises, setFilteredExercises] =
    useState<ALL_EXERCISESResult>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const { addExercise } = useWorkoutStore();

  const fetchExercises = async () => {
    setLoading(true);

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
  }, [exercises, search]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchExercises();
  };

  const addAndClose = (exercise: Exercise) => {
    addExercise(exercise._id, exercise.name);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView className="flex-1">
        {/* Header */}
        <View className="p-6 border-b-2 border-gray-200">
          <Ionicons
            onPress={onClose}
            name="close"
            size={32}
            className="absolute top-4 right-4 z-50"
          />
          <Text className="text-2xl font-semibold">Add Exercise</Text>
          <Text className="text-gray-600">
            Tap any exercise to add it to your workout
          </Text>
          <View className="mt-4 gap-2 px-3 flex-row items-center bg-gray-200 rounded-lg">
            <Ionicons name="search-outline" size={20} color="gray" />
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
                size={20}
                color="gray"
                className="p-1 bg-gray-100 rounded-full"
              />
            )}
          </View>
        </View>

        {/* Exercise Cards */}
        <FlatList
          data={filteredExercises}
          renderItem={({ item }) => (
            <ExerciseCard
              exercise={item}
              onPress={() => addAndClose(item)}
              showChevron={false}
            />
          )}
          keyExtractor={(item) => item._id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          disableVirtualization={false}
          contentContainerStyle={{ gap: 16 }}
          className="p-4 bg-gray-200"
          ListEmptyComponent={
            <View className="gap-2 items-center">
              <Ionicons name="fitness-outline" size={64} color="gray" />
              <Text className="text-2xl text-gray-500">
                {search ? "No exercises found" : "Loading exercises..."}
              </Text>
              <Text className="text-gray-500">
                {search ? "Try adjusting your search" : "Please wait a moment"}
              </Text>
            </View>
          }
        />
      </SafeAreaView>
    </Modal>
  );
};
export default ExerciseSelectionModal;
