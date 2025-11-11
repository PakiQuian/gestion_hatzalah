"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  NavbarMenu,
  NavbarMenuItem,
  NavbarMenuToggle,
  Avatar,
  Button,
  Chip,
} from "@heroui/react";

function DoctorIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <circle cx="12" cy="7" r="3" />
      <path d="M6 20v-1a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v1" />
      <path d="M14 12a3 3 0 0 1-6 0" />
    </svg>
  );
}

function SunIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM18.894 6.166a.75.75 0 00-1.06-1.06l-1.591 1.59a.75.75 0 101.06 1.061l1.591-1.59zM21.75 12a.75.75 0 01-.75.75h-2.25a.75.75 0 010-1.5H21a.75.75 0 01.75.75zM17.834 18.894a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 10-1.061 1.06l1.59 1.591zM12 18a.75.75 0 01.75.75V21a.75.75 0 01-1.5 0v-2.25A.75.75 0 0112 18zM7.758 17.303a.75.75 0 00-1.061-1.06l-1.591 1.59a.75.75 0 001.06 1.061l1.591-1.59zM6 12a.75.75 0 01-.75.75H3a.75.75 0 010-1.5h2.25A.75.75 0 016 12zM6.697 7.757a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 00-1.061 1.06l1.59 1.591z" />
    </svg>
  );
}

function MoonIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path
        fillRule="evenodd"
        d="M9.528 1.718a.75.75 0 01.162.819A8.97 8.97 0 009 6a9 9 0 009 9 8.97 8.97 0 003.463-.69.75.75 0 01.981.98 10.503 10.503 0 01-9.694 6.46c-5.799 0-10.5-4.701-10.5-10.5 0-4.368 2.667-8.112 6.46-9.694a.75.75 0 01.818.162z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export default function AppNavbar() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const pathname = usePathname();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const menuItems = [
    { href: "/", label: "Inicio", icon: "🏠" },
    { href: "/voluntarios", label: "Voluntarios", icon: "👥" },
    { href: "/emergencias", label: "Emergencias", icon: "🚨" },
    // { href: "/insumos", label: "Insumos", icon: "🩺" },
    { href: "/reportes", label: "Reportes", icon: "📊" },
  ];

  const user = {
    name: "Juan Pérez",
    role: "Administrador",
    status: "Activo",
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <Navbar
      isBordered
      shouldHideOnScroll={false}
      maxWidth="full"
      className="bg-background/95 backdrop-blur-md border-b border-foreground/10 shadow-sm"
      isMenuOpen={isMenuOpen}
      onMenuOpenChange={setIsMenuOpen}
      height="4rem"
    >
      {/* Left: Brand - Ocupa más espacio */}
      <NavbarContent className="basis-1/5" justify="start">
        <NavbarBrand className="max-w-fit">
          <Link
            href="/"
            className="flex items-center gap-3 hover:opacity-80 transition-opacity"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-600 text-white shadow-lg">
              <DoctorIcon className="h-5 w-5" />
            </div>
            <div className="flex flex-col items-start">
              <span className="font-bold text-xl leading-tight bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
                Hatzalah
              </span>
              <span className="text-xs text-foreground/60 font-medium">
                Gestión Integral
              </span>
            </div>
          </Link>
        </NavbarBrand>
      </NavbarContent>

      {/* Center: Navigation (Desktop) - Ocupa el espacio principal */}
      <NavbarContent
        className="hidden lg:flex gap-1 flex-1 justify-center"
        justify="center"
      >
        {menuItems.map((item) => (
          <NavbarItem key={item.href} isActive={isActive(item.href)}>
            <Button
              as={Link}
              href={item.href}
              variant={isActive(item.href) ? "solid" : "light"}
              color={isActive(item.href) ? "primary" : "default"}
              className={`font-medium transition-all duration-200 ${
                isActive(item.href) ? "shadow-md" : "hover:bg-foreground/5"
              }`}
              startContent={<span className="text-lg">{item.icon}</span>}
              radius="lg"
              size="md"
            >
              {item.label}
            </Button>
          </NavbarItem>
        ))}
      </NavbarContent>

      {/* Right: Actions - Ocupa espacio fijo */}
      <NavbarContent className="basis-1/5" justify="end">
        {/* Theme Toggle */}
        <NavbarItem>
          <Button
            isIconOnly
            variant="light"
            onPress={toggleTheme}
            aria-label="Toggle theme"
            className="text-foreground hover:bg-primary/20 hover:text-primary transition-colors"
            radius="lg"
            size="md"
          >
            {!mounted ? (
              <div className="h-5 w-5" />
            ) : theme === "dark" ? (
              <SunIcon className="h-5 w-5" />
            ) : (
              <MoonIcon className="h-5 w-5" />
            )}
          </Button>
        </NavbarItem>

        {/* User Profile (Desktop) */}
        <NavbarItem className="hidden lg:flex">
          <Button
            as={Link}
            href="/perfil"
            variant="light"
            className="hover:bg-foreground/5 transition-colors h-12 px-3"
            radius="lg"
          >
            <div className="flex items-center gap-3">
              <Avatar
                isBordered
                size="sm"
                color="primary"
                src="/api/placeholder/32/32"
                fallback={<DoctorIcon className="h-4 w-4" />}
                className="flex-shrink-0"
              />
              <div className="flex flex-col items-start max-w-32">
                <span className="text-sm font-semibold truncate">
                  {user.name}
                </span>
                <Chip
                  size="sm"
                  color="success"
                  variant="flat"
                  className="h-4 text-xs"
                >
                  {user.status}
                </Chip>
              </div>
            </div>
          </Button>
        </NavbarItem>

        {/* Mobile Menu Toggle */}
        <NavbarItem className="lg:hidden">
          <NavbarMenuToggle
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            className="text-foreground"
          />
        </NavbarItem>
      </NavbarContent>

      {/* Mobile Menu */}
      <NavbarMenu className="bg-background/95 backdrop-blur-md pt-6">
        <div className="mx-4 flex flex-col gap-2">
          {menuItems.map((item) => (
            <NavbarMenuItem key={item.href}>
              <Button
                as={Link}
                href={item.href}
                variant={isActive(item.href) ? "solid" : "light"}
                color={isActive(item.href) ? "primary" : "default"}
                className="w-full justify-start font-medium"
                startContent={<span className="text-xl">{item.icon}</span>}
                size="lg"
                radius="lg"
                onPress={() => setIsMenuOpen(false)}
              >
                {item.label}
              </Button>
            </NavbarMenuItem>
          ))}

          {/* User Info in Mobile Menu */}
          <div className="border-t border-foreground/10 mt-4 pt-4">
            <NavbarMenuItem>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-foreground/5">
                <Avatar
                  isBordered
                  size="md"
                  color="primary"
                  src="/api/placeholder/40/40"
                  fallback={<DoctorIcon className="h-5 w-5" />}
                />
                <div className="flex flex-col items-start flex-1">
                  <span className="font-semibold">{user.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-foreground/60">
                      {user.role}
                    </span>
                    <Chip
                      size="sm"
                      color="success"
                      variant="flat"
                      className="h-5 text-xs"
                    >
                      {user.status}
                    </Chip>
                  </div>
                </div>
              </div>
            </NavbarMenuItem>
            <NavbarMenuItem className="mt-2">
              <Button
                as={Link}
                href="/perfil"
                variant="flat"
                className="w-full justify-center"
                size="md"
                radius="lg"
                onPress={() => setIsMenuOpen(false)}
              >
                Ver Perfil
              </Button>
            </NavbarMenuItem>
          </div>
        </div>
      </NavbarMenu>
    </Navbar>
  );
}
