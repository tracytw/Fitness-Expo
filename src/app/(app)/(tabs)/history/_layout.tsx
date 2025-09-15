import { Stack } from "expo-router";

const HistoryLayout = () => {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" options={{ title: "History" }} />
      <Stack.Screen
        name="workout-record"
        options={{
          title: "Workout Record",
          headerShown: true,
        }}
      />
    </Stack>
  );
};
export default HistoryLayout;
