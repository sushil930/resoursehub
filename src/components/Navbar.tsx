"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { TopNav, TopNavHeading, TopNavItem } from "@astryxdesign/core/TopNav";
import { NavIcon } from "@astryxdesign/core/NavIcon";
import { TextInput } from "@astryxdesign/core/TextInput";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { HStack } from "@astryxdesign/core/HStack";
import { StackItem } from "@astryxdesign/core/Stack";
import { Kbd } from "@astryxdesign/core/Kbd";
import {
  BookOpenIcon,
  BookmarkIcon,
  MagnifyingGlassIcon,
  MoonIcon,
  SunIcon,
} from "@heroicons/react/24/outline";
import { useThemeMode } from "@/components/AppProviders";

interface NavbarProps {
  search?: string;
  onSearchChange?: (value: string) => void;
  darkMode?: boolean;
  onToggleDark?: () => void;
}

export default function Navbar({
  search,
  onSearchChange,
  onToggleDark,
}: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { isDark, toggleMode } = useThemeMode();
  const [routeSearch, setRouteSearch] = useState("");
  const searchWrapperRef = useRef<HTMLElement>(null);

  const isControlled = typeof onSearchChange === "function";
  const currentValue = isControlled ? (search ?? "") : routeSearch;

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key !== "/") return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable
      ) {
        return;
      }
      const input = searchWrapperRef.current?.querySelector("input");
      if (input) {
        e.preventDefault();
        input.focus();
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  const handleChange = (val: string) => {
    if (onSearchChange) {
      onSearchChange(val);
    } else {
      setRouteSearch(val);
    }
  };

  const handleEnter = () => {
    if (onSearchChange) return;
    const trimmed = routeSearch.trim();
    router.push(trimmed ? `/?q=${encodeURIComponent(trimmed)}` : "/");
  };

  const handleToggleTheme = () => {
    if (onToggleDark) {
      onToggleDark();
    } else {
      toggleMode();
    }
  };

  return (
    <TopNav
      label="Main navigation"
      heading={
        <TopNavHeading
          heading="GGV PYQ Hub"
          headingHref="/"
          logo={<NavIcon icon={<Icon icon={BookOpenIcon} size="sm" />} />}
        />
      }
      startContent={
        <>
          <TopNavItem label="Browse" href="/" isSelected={pathname === "/"} />
          <TopNavItem
            label="Saved"
            href="/saved"
            isSelected={pathname === "/saved"}
          />
          <TopNavItem
            label="Contributors"
            href="/contributions"
            isSelected={pathname === "/contributions"}
          />
        </>
      }
      centerContent={
        <HStack gap={1.5} vAlign="center" className="w-full max-w-md">
          <StackItem size="fill" ref={searchWrapperRef}>
            <TextInput
              type="search"
              label="Search papers"
              isLabelHidden
              size="sm"
              width="100%"
              value={currentValue}
              onChange={handleChange}
              onEnter={handleEnter}
              startIcon={MagnifyingGlassIcon}
              hasClear
              placeholder="Search subject, department, year or topic…"
            />
          </StackItem>
          <Kbd keys="/" className="hidden sm:inline-flex" />
        </HStack>
      }
      endContent={
        <HStack gap={1} vAlign="center">
          <IconButton
            label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            tooltip={isDark ? "Light mode" : "Dark mode"}
            variant="ghost"
            size="sm"
            icon={<Icon icon={isDark ? SunIcon : MoonIcon} />}
            onClick={handleToggleTheme}
          />
          <IconButton
            label="View saved papers"
            tooltip="Saved papers"
            variant="ghost"
            size="sm"
            href="/saved"
            icon={<Icon icon={BookmarkIcon} />}
          />
        </HStack>
      }
    />
  );
}
