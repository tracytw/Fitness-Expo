import { useSignIn } from "@clerk/clerk-react";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { styles } from "@/styles";
import GoogleSignIn from "@/components/GoogleSignIn";
import AuthHeader from "@/components/AuthHeader";

const SignIn = () => {
  const { signIn, setActive, isLoaded } = useSignIn();
  const router = useRouter();

  const [emailAddress, setEmailAddress] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Handle the submission of the sign-in form
  const onSignInPress = async () => {
    if (!isLoaded) return;
    if (!emailAddress || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setIsLoading(true);

    // Start the sign-in process using the email and password provided
    try {
      const signInAttempt = await signIn.create({
        identifier: emailAddress,
        password,
      });

      // If sign-in process is complete, set the created session as active
      // and redirect the user
      if (signInAttempt.status === "complete") {
        await setActive({ session: signInAttempt.createdSessionId });
        router.replace("/");
      } else {
        // If the status isn't complete, check why. User might need to
        // complete further steps.
        console.error(JSON.stringify(signInAttempt, null, 2));
        Alert.alert("Error", "Sign in failed. Please try again.");
      }
    } catch (err) {
      // See https://clerk.com/docs/custom-flows/error-handling
      // for more info on error handling
      console.error(JSON.stringify(err, null, 2));
      Alert.alert(
        "Error",
        err.errors[0].message || "😨Sign in failed. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1">
      <KeyboardAvoidingView
        behavior="padding"
        className="px-8 flex-1 justify-center"
      >
        {/* Header */}
        <AuthHeader
          icon="fitness"
          title="FitTracker"
          subtitle={`Track your fitness journey${"\n"}and reach your goals`}
        />

        {/* Sign In Form */}
        <View className="p-4 bg-white rounded-2xl" style={[styles.shadow4]}>
          <Text className="mb-4 text-center text-2xl font-semibold">
            Sign In
          </Text>

          {/* Email Input */}
          <View className="gap-2 mb-3">
            <Text className="text-sm font-medium">Email</Text>
            <View className="px-2 flex-row gap-2 items-center bg-gray-100 rounded-lg border border-gray-100">
              <Ionicons name="mail-outline" size={20} />
              <TextInput
                autoCapitalize="none"
                value={emailAddress}
                onChangeText={setEmailAddress}
                placeholder="Enter email"
                className="flex-1"
              />
            </View>
          </View>

          {/* Password */}
          <View className="gap-2 mb-3">
            <Text className="text-sm font-medium">Password</Text>
            <View className="px-2 flex-row gap-2 items-center bg-gray-100 rounded-lg border border-gray-100">
              <Ionicons name="lock-closed-outline" size={20} />
              <TextInput
                secureTextEntry={true}
                autoCapitalize="none"
                value={password}
                onChangeText={setPassword}
                placeholder="Enter password"
                className="flex-1"
              />
            </View>
          </View>
        </View>

        {/* Sign In Button */}
        <TouchableOpacity
          onPress={onSignInPress}
          disabled={isLoading}
          activeOpacity={0.8}
          style={[styles.shadow4]}
          className={`my-4 p-4 rounded-xl ${
            isLoading ? "bg-gray-400" : "bg-blue-600"
          }`}
        >
          <View className="gap-2 flex-row justify-center items-center">
            <Ionicons
              name={isLoading ? "refresh" : "log-in-outline"}
              size={20}
              color="white"
            />
            <Text className="text-xl font-bold text-white">
              {isLoading ? "Signing In..." : "Sign In"}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Divider */}
        <View className="gap-2 flex-row items-center">
          <View className="flex-1 border-b border-gray-400" />
          <Text className="text-gray-500">or</Text>
          <View className="flex-1 border-b border-gray-400" />
        </View>

        {/* Google Sign In */}
        <GoogleSignIn />

        {/* Sign Up Link */}
        <View className="flex-row justify-center items-center">
          <Text className="text-gray-600">Don't have an account? </Text>
          <Link href="/sign-up" asChild>
            <TouchableOpacity>
              <Text className="text-blue-600 font-semibold">Sign up</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </KeyboardAvoidingView>

      {/* Footer */}
      <Text className="text-center text-sm text-gray-500">
        Start your fitness journey today
      </Text>
    </SafeAreaView>
  );
};
export default SignIn;
