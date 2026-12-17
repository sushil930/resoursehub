"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { signInWithPopup, GoogleAuthProvider, signOut } from "firebase/auth";
import { Center } from "@astryxdesign/core/Center";
import { VStack } from "@astryxdesign/core/VStack";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Banner } from "@astryxdesign/core/Banner";
import { NavIcon } from "@astryxdesign/core/NavIcon";
import { Icon } from "@astryxdesign/core/Icon";
import { BookOpenIcon } from "@heroicons/react/24/outline";
import { auth } from "@/lib/firebase";
import { isAdmin, ensureSuperAdmin } from "@/lib/admin-auth";
import { USE_MOCK_DATA, setMockAdminSignedIn } from "@/lib/mock-data";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setError("");
    setLoading(true);

    if (USE_MOCK_DATA) {
      setMockAdminSignedIn(true);
      window.dispatchEvent(new Event("ggv-mock-auth-change"));
      await ensureSuperAdmin();
      router.push("/admin/dashboard");
      return;
    }

    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const email = result.user.email;

      if (!email) {
        await signOut(auth);
        setError("Could not retrieve email from Google account.");
        setLoading(false);
        return;
      }

      await ensureSuperAdmin();

      const authorized = await isAdmin(email);
      if (!authorized) {
        await signOut(auth);
        setError("Unauthorized. Your account is not an admin.");
        setLoading(false);
        return;
      }

      router.push("/admin/dashboard");
    } catch (err: unknown) {
      console.error("Login failed:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Authentication failed. Please try again."
      );
      setLoading(false);
    }
  };

  return (
    <Center minHeight="100vh" padding={6}>
      <VStack gap={5} width="100%" maxWidth={400} hAlign="center">
        <VStack gap={2} hAlign="center">
          <NavIcon icon={<Icon icon={BookOpenIcon} size="md" />} />
          <Heading level={1}>GGV Admin</Heading>
          <Text type="supporting" color="secondary">
            Sign in to access the control panel
          </Text>
        </VStack>

        <Card width="100%" padding={6} elevation="low">
          <VStack gap={4} hAlign="stretch">
            {error && <Banner status="error" title={error} />}

            <Button
              label={
                loading
                  ? "Signing in…"
                  : USE_MOCK_DATA
                  ? "Continue as Mock Admin"
                  : "Continue with Google"
              }
              variant="primary"
              width="100%"
              isLoading={loading}
              onClick={handleGoogleLogin}
            />
          </VStack>
        </Card>

        <Text type="supporting" color="secondary" justify="center">
          Authorized personnel only. Contact system administrator for access.
        </Text>
      </VStack>
    </Center>
  );
}
