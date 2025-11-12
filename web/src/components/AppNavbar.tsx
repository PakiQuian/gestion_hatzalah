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
import { 
  FaHome, 
  FaUsers, 
  FaAmbulance, 
  FaChartBar, 
  FaUserMd, 
  FaSun, 
  FaMoon 
} from "react-icons/fa";

export default function AppNavbar() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const pathname = usePathname();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const menuItems = [
    { href: "/", label: "Inicio", icon: FaHome },
    { href: "/voluntarios", label: "Voluntarios", icon: FaUsers },
    { href: "/emergencias", label: "Emergencias", icon: FaAmbulance },
    // { href: "/insumos", label: "Insumos", icon: "🩺" },
    { href: "/reportes", label: "Reportes", icon: FaChartBar },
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
              <FaUserMd size={20} />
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
              startContent={<item.icon size={18} />}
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
              <FaSun size={20} />
            ) : (
              <FaMoon size={20} />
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
                fallback={<FaUserMd size={16} />}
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
                startContent={<item.icon size={20} />}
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
                  fallback={<FaUserMd size={20} />}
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
