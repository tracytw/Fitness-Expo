import AccountSettingsItem from "@/components/AccountSettingsItem";
import StatsItem from "@/components/StatsItem";
import { client } from "@/lib/sanity/client";
import { WORKOUTS_BY_USER_ID } from "@/lib/sanity/queries";
import { averageDuration, dateMMMYYYY, totalDuration } from "@/lib/utils";
import { styles } from "@/styles";
import { useAuth, useUser } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const Profile = () => {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const { userId, signOut } = useAuth();
  const {
    user: { imageUrl, externalAccounts, fullName, emailAddresses, createdAt },
  } = useUser();

  const fetchWorkouts = async () => {
    if (!userId) return;
    setLoading(true);

    try {
      const result = await client.fetch(WORKOUTS_BY_USER_ID, { userId });
      setWorkouts(result);
    } catch (err) {
      err instanceof Error &&
        console.error("😨【Error fetchWorkouts】", err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchWorkouts();
  }, [userId]);

  const onRefresh = () => {
    setRefreshing(false);
    fetchWorkouts();
  };

  const joinDays = Math.floor(
    (new Date().getTime() - createdAt.getTime()) / 60 / 60 / 24 / 1000
  );

  const handleSignOut = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign Out", style: "destructive", onPress: () => signOut() },
    ]);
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
            <Text className="text-3xl font-bold">Profile</Text>
            <Text className="text-gray-600">Manage your account and stats</Text>
          </View>

          {/* User Info Card*/}
          <View
            className="gap-4 p-4 flex-row items-center bg-white rounded-2xl"
            style={[styles.shadow4]}
          >
            <Image
              source={imageUrl || externalAccounts[0].imageUrl}
              style={{ height: 60, width: 60, borderRadius: 50 }}
            />
            <View>
              <Text className="text-xl font-bold">{fullName}</Text>
              <Text className="text-gray-500">
                {emailAddresses[0].emailAddress}
              </Text>
              <Text className="text-gray-500">
                Member since{dateMMMYYYY(createdAt)}
              </Text>
            </View>
          </View>

          {/* Workout Stats */}
          <View
            className="gap-4 p-4 bg-white rounded-2xl"
            style={[styles.shadow4]}
          >
            <Text className="text-lg font-semibold">Your Fitness Stats</Text>
            <View className="pb-4 flex-row justify-center items-center border-b border-gray-300">
              <StatsItem
                value={workouts.length}
                text1="Total"
                text2="Workouts"
              />
              <StatsItem
                value={totalDuration(workouts)}
                text1="Total"
                text2="Time"
              />
              <StatsItem value={joinDays} text1="Days" text2="Active" />
            </View>
            <View className="flex-row justify-between items-center">
              <Text className="text-gray-500">Average workout duration:</Text>
              <Text className="text-bold">{averageDuration(workouts)}</Text>
            </View>
          </View>

          {/* Account Settings */}
          <Text className="text-lg font-medium">Account Settings</Text>
          <View className="p-2 bg-white rounded-2xl" style={[styles.shadow4]}>
            <AccountSettingsItem
              icon="person-outline"
              color="blue"
              bg="bg-blue-200"
              text="Edit Profile"
              className="border-b"
            />
            <AccountSettingsItem
              icon="notifications-outline"
              color="green"
              bg="bg-green-200"
              text="Notificationse"
              className="border-b"
            />
            <AccountSettingsItem
              icon="settings-outline"
              color="purple"
              bg="bg-purple-200"
              text="Preferences"
              className="border-b"
            />
            <AccountSettingsItem
              icon="help-circle-outline"
              color="brown"
              bg="bg-orange-200"
              text="Help & Support"
            />
          </View>

          {/* Sign Out */}
          <TouchableOpacity
            onPress={handleSignOut}
            activeOpacity={0.8}
            className="p-4 bg-red-600 rounded-2xl"
          >
            <View className="gap-2 flex-row justify-center items-center">
              <Ionicons name="log-out-outline" size={20} color="white" />
              <Text className="text-lg font-semibold text-white">Sign Out</Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};
export default Profile;
