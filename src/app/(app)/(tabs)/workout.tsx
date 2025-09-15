import { styles } from "@/styles";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { View, Text, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const Workout = () => {
  return (
    <SafeAreaView edges={["top"]} className="p-6 flex-1 ">
      {/* Header */}
      <View className="flex-1">
        <Text className="text-3xl font-semibold">Ready to Train?</Text>
        <Text className="text-lg text-gray-600">
          Start your workout session
        </Text>
      </View>

      {/* Start Workout */}
      <View className="gap-3 p-4 bg-white rounded-2xl" style={[styles.shadow2]}>
        <View className="gap-2 flex-row items-center">
          <Ionicons
            name="fitness"
            size={28}
            color="royalblue"
            className="p-2 bg-blue-100 rounded-full "
          />
          <View>
            <Text className="text-xl font-semibold">Start Workout</Text>
            <Text className="text-gray-500">Begin your training session</Text>
          </View>
          <Text className="ml-auto px-3 py-1 bg-green-100 rounded-2xl">
            Ready
          </Text>
        </View>

        {/* Start Workout Button*/}
        <TouchableOpacity
          onPress={() => router.push("/active-workout")}
          activeOpacity={0.8}
          className="gap-2 p-3 flex-row justify-center items-center bg-blue-600 rounded-2xl"
        >
          <Ionicons name="play" size={20} color="white" />
          <Text className="text-xl font-bold text-white">Start Workout</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};
export default Workout;
