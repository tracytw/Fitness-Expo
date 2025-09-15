import { getDifficultyColor } from "@/lib/difficultySwitch";
import { urlFor } from "@/lib/sanity/imageUrl";
import { Exercise } from "@/lib/sanity/types";
import { styles } from "@/styles";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { View, Text, TouchableOpacity } from "react-native";

interface Props {
  exercise: Exercise;
  showChevron?: boolean;
  onPress?: () => void;
}

const ExerciseCard = ({
  exercise: { _id, image, name, description, difficulty },
  showChevron = true,
  onPress,
}: Props) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="gap-4 p-4 flex-row bg-white rounded-2xl border border-gray-100"
      style={[styles.shadow2]}
    >
      {image ? (
        <Image
          source={{ uri: urlFor(image) }}
          style={{ width: 50, height: 50 }}
        />
      ) : (
        <Ionicons name="fitness" size={50} color="royalblue" />
      )}

      <View className="flex-1">
        <Text className="text-lg font-semibold">{name}</Text>
        <Text className="text-sm text-gray-500 line-clamp-1">
          {description || "No description available"}
        </Text>

        <View className="mt-2 flex-row justify-between items-center">
          <Text
            className={`py-1 px-4 text-white rounded-full capitalize
            ${getDifficultyColor(difficulty)}`}
          >
            {difficulty}
          </Text>

          {showChevron && (
            <Ionicons name="chevron-forward" size={20} color="gray" />
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};
export default ExerciseCard;
