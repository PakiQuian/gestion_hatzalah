"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input, Card, CardBody, CardHeader } from "@heroui/react";
import { useAuthStore } from "@/stores/authStore";
import { login as loginService } from "@/services/auth";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await loginService(email, password);
      setAuth(response.accessToken, response.refreshToken, response.user);
      router.push("/");
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
          "Error al iniciar sesión. Verifica tus credenciales."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-gray-900 dark:to-gray-800 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="flex flex-col gap-1 items-center pb-6">
          <h1 className="text-3xl font-bold">Hatzalah</h1>
          <p className="text-sm text-foreground/60">
            Sistema de Gestión de Emergencias
          </p>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              type="email"
              label="Correo electrónico"
              placeholder="tu@email.com"
              value={email}
              onValueChange={setEmail}
              isRequired
              radius="lg"
              autoFocus
            />
            <Input
              type="password"
              label="Contraseña"
              placeholder="Ingresa tu contraseña"
              value={password}
              onValueChange={setPassword}
              isRequired
              radius="lg"
            />
            {error && (
              <div className="text-danger text-sm bg-danger-50 p-3 rounded-lg">
                {error}
              </div>
            )}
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
    </div>
  );
}
