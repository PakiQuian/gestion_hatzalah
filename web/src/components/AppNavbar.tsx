"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useAuthStore } from "@/stores/authStore";
import { logout as logoutService } from "@/services/auth";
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
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
} from "@heroui/react";
import {
  FaUsers,
  FaAmbulance,
  FaCalendarAlt,
  FaChartBar,
  FaUserMd,
  FaSun,
  FaMoon,
  FaSignOutAlt,
  FaUser,
  FaBoxes,
  FaBuilding,
  FaUserGraduate,
} from "react-icons/fa";

export default function AppNavbar() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, roles, accessToken, clearAuth } = useAuthStore();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Don't show navbar on login page
  if (pathname === "/login") {
    return null;
  }

  const allMenuItems = [
    { href: "/voluntarios", label: "Usuarios", icon: FaUsers, allowedRoles: ["admin"] },
    { href: "/incorporacion", label: "Incorporación", icon: FaUserGraduate, allowedRoles: ["admin", "volunteer_admin"] },
    { href: "/emergencias", label: "Emergencias", icon: FaAmbulance, allowedRoles: ["admin", "emergency_admin"] },
    { href: "/eventos", label: "Eventos", icon: FaCalendarAlt, allowedRoles: ["admin", "event_admin", "volunteer"] },
    { href: "/insumos", label: "Insumos", icon: FaBoxes, allowedRoles: ["admin", "inventory_admin", "volunteer"] },
    { href: "/sedes", label: "Sedes", icon: FaBuilding, allowedRoles: ["admin"] },
    { href: "/reportes", label: "Reportes", icon: FaChartBar, allowedRoles: ["admin", "emergency_admin", "volunteer"] },
  ];

  const menuItems = allMenuItems.filter((item) =>
    item.allowedRoles.some((r) => roles.includes(r))
  );

  const handleLogout = async () => {
    try {
      if (accessToken) {
        await logoutService(accessToken);
      }
    } catch (error) {
      console.error("Error during logout:", error);
    } finally {
      clearAuth();
      router.push("/login");
    }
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
            <div className="flex h-10 w-10 items-center justify-center rounded-xl overflow-hidden shadow-md border-2 border-foreground/20">
              <Image
                src="/logo.png"
                alt="Hatzalah Logo"
                width={40}
                height={40}
                className="object-contain"
                priority
              />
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
          <Dropdown placement="bottom-end">
            <DropdownTrigger>
              <Button
                variant="light"
                className="hover:bg-foreground/5 transition-colors h-12 px-3"
                radius="lg"
              >
                <div className="flex items-center gap-3">
                  <Avatar
                    isBordered
                    size="sm"
                    color="primary"
                    fallback={<FaUserMd size={16} />}
                    className="flex-shrink-0"
                  />
                  <div className="flex flex-col items-start max-w-32">
                    <span className="text-sm font-semibold truncate">
                      {user?.name} {user?.lastName}
                    </span>
                    <span className="text-xs text-foreground/60">
                      {user?.email}
                    </span>
                  </div>
                </div>
              </Button>
            </DropdownTrigger>
            <DropdownMenu aria-label="User menu actions">
              <DropdownItem
                key="profile"
                startContent={<FaUser />}
                as={Link}
                href="/profile"
              >
                Mi Perfil
              </DropdownItem>
              <DropdownItem
                key="logout"
                color="danger"
                startContent={<FaSignOutAlt />}
                onPress={handleLogout}
              >
                Cerrar Sesión
              </DropdownItem>
            </DropdownMenu>
          </Dropdown>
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
                  fallback={<FaUserMd size={20} />}
                />
                <div className="flex flex-col items-start flex-1">
                  <span className="font-semibold">
                    {user?.name} {user?.lastName}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-foreground/60 truncate">
                      {user?.email}
                    </span>
                  </div>
                </div>
              </div>
            </NavbarMenuItem>
            <NavbarMenuItem className="mt-2">
              <Button
                as={Link}
                href="/profile"
                variant="flat"
                className="w-full justify-center"
                size="md"
                radius="lg"
                onPress={() => setIsMenuOpen(false)}
              >
                Ver Perfil
              </Button>
            </NavbarMenuItem>
            <NavbarMenuItem className="mt-2">
              <Button
                color="danger"
                variant="flat"
                className="w-full justify-center"
                size="md"
                radius="lg"
                onPress={handleLogout}
                startContent={<FaSignOutAlt />}
              >
                Cerrar Sesión
              </Button>
            </NavbarMenuItem>
          </div>
        </div>
      </NavbarMenu>
    </Navbar>
  );
}
