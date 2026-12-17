"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { AppShell } from "@astryxdesign/core/AppShell";
import { TopNav } from "@astryxdesign/core/TopNav";
import {
  SideNav,
  SideNavCollapseButton,
  SideNavHeading,
  SideNavItem,
  SideNavSection,
} from "@astryxdesign/core/SideNav";
import { NavIcon } from "@astryxdesign/core/NavIcon";
import { Breadcrumbs, BreadcrumbItem } from "@astryxdesign/core/Breadcrumbs";
import { HStack } from "@astryxdesign/core/HStack";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { Avatar } from "@astryxdesign/core/Avatar";
import { Token } from "@astryxdesign/core/Token";
import {
  ArrowRightStartOnRectangleIcon,
  ArrowTopRightOnSquareIcon,
  ArrowUpTrayIcon,
  BookOpenIcon,
  ChatBubbleLeftRightIcon,
  Cog6ToothIcon,
  DocumentTextIcon,
  HeartIcon,
  MoonIcon,
  Squares2X2Icon,
  SunIcon,
} from "@heroicons/react/24/outline";
import { auth } from "@/lib/firebase";
import { isAdmin } from "@/lib/admin-auth";
import { AdminPapersProvider } from "@/lib/admin-context";
import {
  USE_MOCK_DATA,
  isMockAdminSignedIn,
  setMockAdminSignedIn,
} from "@/lib/mock-data";
import { useThemeMode } from "@/components/AppProviders";

const NAV_ITEMS = [
  { href: "/admin/dashboard", label: "Dashboard", icon: Squares2X2Icon },
  { href: "/admin/papers", label: "Manage Papers", icon: DocumentTextIcon },
  { href: "/admin/upload", label: "Upload Paper", icon: ArrowUpTrayIcon },
  { href: "/admin/requests", label: "Requests", icon: ChatBubbleLeftRightIcon },
  { href: "/admin/contributors", label: "Contributors", icon: HeartIcon },
  { href: "/admin/settings", label: "Settings", icon: Cog6ToothIcon },
];

const MOCK_AUTH_EVENT = "ggv-mock-auth-change";

function subscribeMockAuth(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(MOCK_AUTH_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(MOCK_AUTH_EVENT, handler);
  };
}

function getMockAuthSnapshot(): boolean {
  return USE_MOCK_DATA && isMockAdminSignedIn();
}

function getServerMockAuthSnapshot(): boolean {
  return false;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [firebaseAuthorized, setFirebaseAuthorized] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { isDark, toggleMode } = useThemeMode();
  const mockSignedIn = useSyncExternalStore(
    subscribeMockAuth,
    getMockAuthSnapshot,
    getServerMockAuthSnapshot
  );

  useEffect(() => {
    if (USE_MOCK_DATA) {
      if (!mockSignedIn && pathname !== "/admin/login") {
        router.replace("/admin/login");
      }
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setFirebaseAuthorized(false);
        if (pathname !== "/admin/login") {
          router.replace("/admin/login");
        }
        return;
      }

      const authorized = user.email ? await isAdmin(user.email) : false;
      if (authorized) {
        setFirebaseAuthorized(true);
      } else {
        setFirebaseAuthorized(false);
        await signOut(auth);
        if (pathname !== "/admin/login") {
          router.replace("/admin/login");
        }
      }
    });

    return () => unsubscribe();
  }, [mockSignedIn, pathname, router]);

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const ready = USE_MOCK_DATA ? mockSignedIn : firebaseAuthorized;
  if (!ready) return null;

  const handleLogout = async () => {
    if (USE_MOCK_DATA) {
      setMockAdminSignedIn(false);
      window.dispatchEvent(new Event(MOCK_AUTH_EVENT));
      router.push("/admin/login");
      return;
    }

    try {
      setFirebaseAuthorized(false);
      await signOut(auth);
      router.push("/admin/login");
    } catch (error) {
      console.error("Error signing out: ", error);
    }
  };

  const collapsibleConfig = {
    isCollapsed,
    onCollapsedChange: setIsCollapsed,
  };

  const currentLabel =
    NAV_ITEMS.find((item) => pathname.startsWith(item.href))?.label ?? "Dashboard";

  return (
    <AdminPapersProvider>
      <AppShell
        height="fill"
        variant="elevated"
        contentPadding={6}
        topNav={
          <TopNav
            label="Admin top bar"
            startContent={
              <HStack gap={2} vAlign="center">
                <SideNavCollapseButton collapsible={collapsibleConfig} />
                <Breadcrumbs label="Admin navigation trail">
                  <BreadcrumbItem href="/admin/dashboard">Admin</BreadcrumbItem>
                  <BreadcrumbItem isCurrent>{currentLabel}</BreadcrumbItem>
                </Breadcrumbs>
              </HStack>
            }
            endContent={
              <HStack gap={2} vAlign="center">
                <IconButton
                  label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                  tooltip={isDark ? "Light mode" : "Dark mode"}
                  variant="ghost"
                  size="sm"
                  icon={<Icon icon={isDark ? SunIcon : MoonIcon} />}
                  onClick={toggleMode}
                />
                <Token
                  label={USE_MOCK_DATA ? "admin (mock)" : "admin"}
                  size="sm"
                  icon={<Avatar name="Admin" size="xsm" />}
                />
              </HStack>
            }
          />
        }
        sideNav={
          <SideNav
            collapsible={collapsibleConfig}
            header={
              <SideNavHeading
                heading="GGV Admin"
                subheading="Control Panel"
                headingHref="/admin/dashboard"
                icon={<NavIcon icon={<Icon icon={BookOpenIcon} size="sm" />} />}
              />
            }
            footer={
              <SideNavItem
                label="Logout"
                icon={<Icon icon={ArrowRightStartOnRectangleIcon} />}
                onClick={handleLogout}
              />
            }
          >
            <SideNavSection title="Manage">
              {NAV_ITEMS.map(({ href, label, icon }) => (
                <SideNavItem
                  key={href}
                  label={label}
                  href={href}
                  isSelected={pathname.startsWith(href)}
                  icon={<Icon icon={icon} />}
                />
              ))}
            </SideNavSection>

            <SideNavSection title="Public Site">
              <SideNavItem
                label="View Site"
                href="/"
                icon={<Icon icon={ArrowTopRightOnSquareIcon} />}
              />
            </SideNavSection>
          </SideNav>
        }
      >
        {children}
      </AppShell>
    </AdminPapersProvider>
  );
}
