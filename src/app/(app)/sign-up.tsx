import { SafeAreaView } from "react-native-safe-area-context";
import {
  Alert,
  KeyboardAvoidingView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSignUp } from "@clerk/clerk-expo";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import AuthHeader from "@/components/AuthHeader";
import { styles } from "@/styles";

const SignUp = () => {
  const { isLoaded, signUp, setActive } = useSignUp();
  const router = useRouter();

  const [emailAddress, setEmailAddress] = useState("");
  const [password, setPassword] = useState("");
  const [pendingVerification, setPendingVerification] = useState(false);
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Handle submission of sign-up form
  const onSignUpPress = async () => {
    if (!isLoaded) return;
    if (!emailAddress || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setIsLoading(true);

    // Start sign-up process using email and password provided
    try {
      await signUp.create({
        emailAddress,
        password,
      });

      // Send user an email with verification code
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });

      // Set 'pendingVerification' to true to display second form
      // and capture OTP code
      setPendingVerification(true);
    } catch (err) {
      // See https://clerk.com/docs/custom-flows/error-handling
      // for more info on error handling
      console.error(JSON.stringify(err, null, 2));
      Alert.alert(
        "Error",
        err.errors[0].message || "Sign up failed. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Send user an email with verification code
  const onResendPress = async () =>
    await signUp.prepareEmailAddressVerification({ strategy: "email_code" });

  // Handle submission of verification form
  const onVerifyPress = async () => {
    if (!isLoaded) return;
    if (!code) {
      Alert.alert("Error", "Please enter the verification code");
      return;
    }

    setIsLoading(true);

    try {
      // Use the code the user provided to attempt verification
      const signUpAttempt = await signUp.attemptEmailAddressVerification({
        code,
      });

      // If verification was completed, set the session to active
      // and redirect the user
      if (signUpAttempt.status === "complete") {
        await setActive({ session: signUpAttempt.createdSessionId });
        router.replace("/");
      } else {
        // If the status is not complete, check why. User may need to
        // complete further steps.
        console.error(JSON.stringify(signUpAttempt, null, 2));
        Alert.alert("Error", "Verification failed. Please try again.");
      }
    } catch (err) {
      // See https://clerk.com/docs/custom-flows/error-handling
      // for more info on error handling
      console.error(JSON.stringify(err, null, 2));
      Alert.alert("Error", err.errors[0].message);
    } finally {
      setIsLoading(false);
    }
  };

  if (pendingVerification)
    return (
      <SafeAreaView className="flex-1">
        <KeyboardAvoidingView
          behavior="padding"
          className="px-8 flex-1 justify-center"
        >
          {/* Header */}
          <AuthHeader
            icon="mail"
            title="Check Your Email"
            subtitle={`We've sent a verification code to${"\n"}${emailAddress}`}
          />

          {/* Verification Form */}
          <View className="p-4 bg-white rounded-2xl" style={[styles.shadow4]}>
            <Text className="mb-4 text-center text-2xl font-semibold">
              Enter Verification Code
            </Text>

            {/* Verification Code */}
            <View className="gap-2 mb-3">
              <Text className="text-sm font-medium">Verification Code</Text>
              <View className="px-2 flex-row gap-2 items-center bg-gray-100 rounded-lg border border-gray-100">
                <Ionicons name="key-outline" size={20} />
                <TextInput
                  keyboardType="numeric"
                  maxLength={6}
                  editable={!isLoading}
                  value={code}
                  onChangeText={setCode}
                  placeholder="Enter 6-digit code"
                  className="flex-1 text-lg text-center tracking-widest"
                />
              </View>
            </View>

            {/* Verification Button */}
            <TouchableOpacity
              onPress={onVerifyPress}
              disabled={isLoading}
              activeOpacity={0.8}
              style={[styles.shadow4]}
              className={`my-4 p-4 rounded-xl ${
                isLoading ? "bg-gray-400" : "bg-green-600"
              }`}
            >
              <View className="gap-2 flex-row justify-center items-center">
                <Ionicons
                  name={isLoading ? "refresh" : "checkmark-circle-outline"}
                  size={20}
                  color="white"
                />
                <Text className="text-xl font-bold text-white">
                  {isLoading ? "Verifying..." : "Verify Email"}
                </Text>
              </View>
            </TouchableOpacity>

            {/* Resend Link */}
            <View className="flex-row justify-center items-center">
              <Text className="text-gray-600">Didn't receive the code? </Text>
              <TouchableOpacity onPress={onResendPress}>
                <Text className="text-blue-600 font-semibold">Resend</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>

        {/* Footer */}
        <Text className="text-center text-sm text-gray-500">
          Almost there! Just one more step
        </Text>
      </SafeAreaView>
    );

  return (
    <SafeAreaView className="flex-1">
      <KeyboardAvoidingView
        behavior="padding"
        className="px-8 flex-1 justify-center"
      >
        {/* Header */}
        <AuthHeader
          icon="fitness"
          title="Join FitTracker"
          subtitle={`Start your fitness journey${"\n"}and achieve your goals`}
        />

        {/* Sign In Form */}
        <View className="p-4 bg-white rounded-2xl" style={[styles.shadow4]}>
          <Text className="mb-4 text-center text-2xl font-semibold">
            Sign Up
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
            <Text className="text-xs text-gray-500">
              Must be at least 8 characters
            </Text>
          </View>

          {/* Sign Up Button */}
          <TouchableOpacity
            onPress={onSignUpPress}
            disabled={isLoading}
            activeOpacity={0.8}
            style={[styles.shadow4]}
            className={`my-4 p-4 rounded-xl ${
              isLoading ? "bg-gray-400" : "bg-blue-600"
            }`}
          >
            <View className="gap-2 flex-row justify-center items-center">
              <Ionicons
                name={isLoading ? "refresh" : "person-add-outline"}
                size={20}
                color="white"
              />
              <Text className="text-xl font-bold text-white">
                {isLoading ? "Creating Account..." : "Create Account"}
              </Text>
            </View>
          </TouchableOpacity>

          {/* Terms */}
          <Text className="mb-4 text-center text-xs text-gray-500">
            By signing up, you agree to our Terms of Service and Privacy Policy
          </Text>
        </View>

        {/* Sign In Link */}
        <View className="mt-4 flex-row justify-center items-center">
          <Text className="text-gray-600">Already have an account? </Text>
          <Link href="/sign-in" asChild>
            <TouchableOpacity>
              <Text className="text-blue-600 font-semibold">Sign In</Text>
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
export default SignUp;
