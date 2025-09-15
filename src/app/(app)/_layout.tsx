import { useAuth } from "@clerk/clerk-expo";
import { Stack } from "expo-router";
import { ActivityIndicator } from "react-native";

const AppLayout = () => {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded)
    return (
      <ActivityIndicator
        size="large"
        color="blue"
        className="flex-1 items-center justify-center"
      />
    );

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={isSignedIn}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="exercise-detail"
          options={{
            presentation: "modal",
            gestureEnabled: true,
            animationTypeForReplace: "push",
          }}
        />
      </Stack.Protected>

      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="sign-in" />
        <Stack.Screen name="sign-up" />
      </Stack.Protected>
    </Stack>
  );
};
export default AppLayout;
