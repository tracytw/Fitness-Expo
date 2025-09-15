import { Ionicons } from "@expo/vector-icons";
import { View, Text, TouchableOpacity } from "react-native";

interface Props {
  icon: any;
  color: string;
  bg: string;
  text: string;
  className?: string;
}

const AccountSettingsItem = ({ icon, color, bg, text, className }: Props) => {
  return (
    <TouchableOpacity
      className={`p-2 flex-row justify-between items-center border-gray-200 ${className}`}
    >
      <View className="gap-4 flex-row items-center">
        <Ionicons
          name={icon}
          size={20}
          color={color}
          className={`gap-2 ${bg} p-2 rounded-full`}
        />
        <Text className="text-lg">{text}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="gray" />
    </TouchableOpacity>
  );
};
export default AccountSettingsItem;
