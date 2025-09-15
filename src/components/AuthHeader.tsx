import { styles } from "@/styles";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { View, Text } from "react-native";

const AuthHeader = ({ icon, title, subtitle }) => {
  return (
    <View className="mb-4 items-center">
      <LinearGradient
        colors={["royalblue", "violet"]}
        start={{ x: 0, y: 0 }}
        // end={{ x: 1, y: 1 }}
        className="p-2 mb-6"
        style={[{ borderRadius: 10 }, styles.shadow10]}
      >
        <Ionicons name={icon} size={40} color="white" />
      </LinearGradient>
      <Text className="mb-2 text-3xl font-bold">{title}</Text>
      <Text className="text-center text-gray-500 leading-6">{subtitle}</Text>
    </View>
  );
};
export default AuthHeader;
