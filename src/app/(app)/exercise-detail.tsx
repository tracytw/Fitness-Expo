import { getDifficultyColor } from "@/lib/difficultySwitch";
import { client } from "@/lib/sanity/client";
import { urlFor } from "@/lib/sanity/imageUrl";
import { EXERCISE_BY_ID } from "@/lib/sanity/queries";
import { Exercise } from "@/lib/sanity/types";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Markdown from "react-native-markdown-display";

const ExerciseDetail = () => {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [loading, setLoading] = useState(true);
  const [exercise, setExercise] = useState<Exercise>();
  const [refreshing, setRefreshing] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiGuidance, setAiGuidance] = useState("");

  const fetchExercise = async (id: string) => {
    try {
      const result = await client.fetch(EXERCISE_BY_ID, { id });
      setExercise(result);
    } catch (err) {
      err instanceof Error &&
        console.error("😨Error fetchExercise:", err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchExercise(id);
  }, [id]);

  const getAiGuidance = async () => {
    setAiLoading(true);

    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ exerciseName: name }),
      });

      if (!res.ok) console.log("❌Fail getAiGuidance:", res.statusText);

      const { message } = await res.json();
      setAiGuidance(message);
    } catch (err) {
      err instanceof Error &&
        console.error("😨Error getAiGuidance:", err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchExercise(id);
  };

  if (loading) return <ActivityIndicator size="large" className="flex-1" />;

  if (!exercise)
    return (
      <SafeAreaView className="gap-4 p-10 flex-1 items-center justify-center">
        <Text className="text-center text-gray-500">
          Exercise not found: {id}
        </Text>
        <TouchableOpacity
          onPress={() => router.back()}
          activeOpacity={0.8}
          className="p-4 bg-blue-600 rounded-2xl"
        >
          <Text className="text-lg font-bold text-white">Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );

  const { image, name, difficulty, description, videoUrl } = exercise;

  return (
    <SafeAreaView className="flex-1">
      {/* Close Button */}
      <TouchableOpacity
        onPress={() => router.back()}
        className="absolute top-12 left-2 z-50"
      >
        <Ionicons
          name="close"
          size={32}
          color="white"
          className="p-1 bg-gray-400 rounded-full"
        />
      </TouchableOpacity>

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Image */}
        {image ? (
          <Image
            source={{ uri: urlFor(image) }}
            style={{ width: "auto", height: 320 }}
          />
        ) : (
          <Ionicons
            name="fitness"
            size={200}
            color="royalblue"
            className="py-10 text-center"
          />
        )}

        {/* Detail */}
        <View className="gap-3 p-4">
          <Text className="text-2xl font-bold">{name}</Text>

          {/* Difficulty */}
          <Text
            className={`self-start px-4 py-2 text-white rounded-full capitalize 
              ${getDifficultyColor(difficulty)}`}
          >
            {difficulty}
          </Text>

          {/* Description */}
          <Text className="text-xl font-semibold">Description</Text>
          <Text className="text-gray-600">
            {description || "No description available for this exercise."}
          </Text>

          {/* Video */}
          <Text className="text-xl font-semibold">Video Tutorial</Text>
          <TouchableOpacity
            onPress={() => Linking.openURL(videoUrl)}
            activeOpacity={0.8}
            className="gap-4 p-3 flex-row items-center bg-[tomato] rounded-2xl"
          >
            <Ionicons
              name="play"
              size={20}
              color="tomato"
              className="p-2 bg-white rounded-full"
            />
            <View>
              <Text className="text-lg font-bold text-white">
                Watch Tutorial
              </Text>
              <Text className="text-red-100">Learn proper form</Text>
            </View>
          </TouchableOpacity>

          {/* AI Guidance */}
          {(aiLoading || aiGuidance) && (
            <View className="gap-2">
              <View className="flex-row gap-2 items-center">
                <Ionicons name="fitness" size={24} color="royalblue" />
                <Text className="text-xl font-semibold">AI Coach says...</Text>
              </View>
              {aiLoading ? (
                <View className="gap-2 p-6 bg-white rounded-2xl items-center">
                  <ActivityIndicator size="small" />
                  <Text className="text-gray-600">
                    Getting personalized guidance...
                  </Text>
                </View>
              ) : (
                <View className="p-4 bg-white rounded-2xl border-l-4 border-blue-500">
                  <Markdown
                    style={{
                      heading2: {
                        color: "darkblue",
                        fontSize: 18,
                        fontWeight: "bold",
                      },
                      heading3: { color: "darkgreen", fontWeight: "600" },
                    }}
                  >
                    {aiGuidance}
                  </Markdown>
                </View>
              )}
            </View>
          )}

          {/* AI Button */}
          <TouchableOpacity
            onPress={() => getAiGuidance()}
            disabled={aiLoading}
            className={`p-4 rounded-2xl items-center ${
              aiLoading
                ? "bg-gray-400:"
                : aiGuidance
                ? "bg-green-500"
                : "bg-blue-500"
            }`}
          >
            <Text className="text-xl font-bold text-white">
              Get AI Guidance
            </Text>
          </TouchableOpacity>

          {/* Close Button */}
          <TouchableOpacity
            onPress={() => router.back()}
            activeOpacity={0.8}
            className="p-4 bg-gray-300 rounded-2xl items-center"
          >
            <Text className="text-xl">Close</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};
export default ExerciseDetail;
