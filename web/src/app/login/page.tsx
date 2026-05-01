"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import { Button, Input, Card, CardBody } from "@heroui/react";
import { FaExclamationCircle } from "react-icons/fa";
import { useAuthStore } from "@/stores/authStore";
import { login as loginService } from "@/services/auth";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await loginService(email, password);
      setAuth(response.accessToken, response.refreshToken, response.user, response.roles ?? []);
      router.push("/");
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { error?: string } } };
      const errorMessage =
        apiError.response?.data?.error ||
        "Error al iniciar sesión. Verifica tus credenciales.";

      // User-friendly error messages
      let displayError = errorMessage;
      if (errorMessage.includes("401") || errorMessage.includes("Unauthorized") ||
          errorMessage.includes("invalid credentials") || errorMessage.includes("credentials")) {
        displayError = "Credenciales incorrectas. Por favor verifica tu email y contraseña.";
      } else if (errorMessage.includes("Network") || errorMessage.includes("connection")) {
        displayError = "Error de conexión. Por favor verifica tu conexión a internet.";
      } else if (errorMessage.includes("timeout")) {
        displayError = "Tiempo de espera agotado. Por favor intenta nuevamente.";
      }

      setError(displayError);
    } finally {
      setIsLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    },
  };

  const logoVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    },
  };

  if (!mounted) {
    return null;
  }

  return (
    <div className="fixed inset-0 w-full h-full flex items-center justify-center p-4 overflow-hidden">
      {/* Gradient Background - Full width */}
      <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-primary-50 via-background to-secondary-50 dark:from-primary-950 dark:via-background dark:to-secondary-950" />

      {/* Animated background elements */}
      <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-200/20 dark:bg-primary-800/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary-200/20 dark:bg-secondary-800/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
      </div>

      <motion.div
        className="w-full max-w-md relative z-10"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="flex flex-col items-center space-y-8">
          {/* Logo */}
          <motion.div
            variants={logoVariants}
            className="relative"
          >
            <div className="w-32 h-32 rounded-full bg-background shadow-2xl border-4 border-primary-200/50 dark:border-primary-800/50 flex items-center justify-center overflow-hidden">
              <Image
                src="/logo.png"
                alt="Hatzalah Logo"
                width={120}
                height={120}
                className="object-contain p-2"
                priority
              />
            </div>
            <div className="absolute inset-0 rounded-full bg-primary-500/10 blur-xl -z-10" />
          </motion.div>

          {/* Welcome Text */}
          <motion.div variants={itemVariants} className="text-center space-y-2">
            <h1 className="text-5xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 dark:from-primary-400 dark:to-secondary-400 bg-clip-text text-transparent">
              ¡Bienvenido!
            </h1>
            <p className="text-lg text-foreground/70 font-medium">
              Gestión Hatzalah
            </p>
          </motion.div>

          {/* Login Card */}
          <motion.div variants={itemVariants} className="w-full">
            <Card className="bg-background/95 backdrop-blur-md border border-foreground/10 shadow-2xl">
              <CardBody className="p-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Error Message */}
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex items-start gap-3 p-4 rounded-xl bg-danger-50 dark:bg-danger-950/50 border border-danger-200 dark:border-danger-800"
                    >
                      <FaExclamationCircle className="text-danger-500 dark:text-danger-400 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-danger-700 dark:text-danger-300">
                        {error}
                      </p>
                    </motion.div>
                  )}

                  {/* Email Input */}
                  <Input
                    type="email"
                    label="Correo electrónico"
                    value={email}
                    onValueChange={setEmail}
                    isRequired
                    isDisabled={isLoading}
                    radius="lg"
                    autoFocus
                  />

                  {/* Password Input */}
                  <Input
                    type="password"
                    label="Contraseña"
                    value={password}
                    onValueChange={setPassword}
                    isRequired
                    isDisabled={isLoading}
                    radius="lg"
                  />

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    color="primary"
                    className="w-full"
                    size="lg"
                    radius="lg"
                    isLoading={isLoading}
                  >
                    Iniciar sesión
                  </Button>
                </form>
              </CardBody>
            </Card>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
