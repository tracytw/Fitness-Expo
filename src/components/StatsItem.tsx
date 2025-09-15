import { View, Text } from "react-native";

const StatsItem = ({ value, text1, text2 }) => {
  return (
    <View className="flex-1 items-center">
      <Text className="text-xl font-bold text-blue-600">{value}</Text>
      <Text className="text-gray-500">{text1}</Text>
      <Text className="text-gray-500">{text2}</Text>
    </View>
  );
};
export default StatsItem;
