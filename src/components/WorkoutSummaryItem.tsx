import { Ionicons } from "@expo/vector-icons";
import { View, Text } from "react-native";

const WorkoutSummaryItem = ({ icon, text }) => {
  return (
    <View className="gap-2 flex-row items-center">
      <Ionicons name={icon} size={20} color="gray" />
      <Text className="text-gray-600">{text}</Text>
    </View>
  );
};
export default WorkoutSummaryItem;
