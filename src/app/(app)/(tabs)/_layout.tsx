import { useUser } from "@clerk/clerk-react";
import { Tabs } from "expo-router";
import { AntDesign } from "@expo/vector-icons";
import { Image } from "expo-image";

const TabsLayout = () => {
  const { user } = useUser();

  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <AntDesign name="home" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="exercises"
        options={{
          title: "Exercises",
          tabBarIcon: ({ color, size }) => (
            <AntDesign name="book" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="workout"
        options={{
          title: "Workout",
          tabBarIcon: ({ color, size }) => (
            <AntDesign name="plus-circle" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="active-workout"
        options={{ href: null, tabBarStyle: { display: "none" } }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: "History",
          tabBarIcon: ({ color, size }) => (
            <AntDesign name="clock-circle" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => {
            if (!user) {
              return <AntDesign name="user" size={size} color={color} />;
            } else {
              return (
                <Image
                  source={user.imageUrl ?? user.externalAccounts[0].imageUrl}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 50,
                  }}
                />
              );
            }
          },
        }}
      />
    </Tabs>
  );
};
export default TabsLayout;
