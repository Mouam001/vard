import { useState } from "react";
import { Link, useLocation } from "react-router";
import { 
  Home, 
  LayoutDashboard, 
  History, 
  Settings, 
  ChevronLeft,
  ChevronRight,
  LogOut,
  Sparkles
} from "lucide-react";
import { Button } from "../ui/button";
import { useAuth } from "../../contexts/AuthContext";
import { cn } from "../ui/utils";
import imagelogo from "../../assets/image-logo.png";
import logo from "../../assets/logo.png";

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ isCollapsed, onToggle }: SidebarProps) {
  const { user, logout } = useAuth();
  const location = useLocation();

  const navigation = [
    { name: "Accueil", icon: Home, href: "/" },
    { name: "Diagnostic", icon: Sparkles, href: "/diagnostic" },
    { name: "Tableau de bord", icon: LayoutDashboard, href: "/dashboard" },
    { name: "Historique", icon: History, href: "/history" },
    { name: "Paramètres", icon: Settings, href: "/settings" },
  ];

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen bg-white border-r border-gray-200 transition-all duration-300",
        isCollapsed ? "w-20" : "w-64"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 h-16">
        {!isCollapsed ? (
            <div className="flex items-center gap-2">
              <a href="/" className="flex items-center gap-2">
                <img src={logo} alt="VARD" className="h-10 w-auto"/>
              </a>
            </div>
        ) : (
            <div className="flex items-center gap-2">
              <a href="/" className="flex items-center gap-2">
                <img src={imagelogo} alt="VARD" className="h-5 w-auto"/>
              </a>
            </div>
        )}
        <Button
          onClick={onToggle}
          variant="ghost"
          size="icon"
          className={cn("h-8 w-8", isCollapsed && "mx-auto")}
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* User Info */}
      <div className="p-4 border-b border-gray-100">
        <div className={cn("flex items-center gap-3", isCollapsed && "justify-center")}>
          <div className="w-10 h-10 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-full flex items-center justify-center">
            <span className="text-emerald-700 font-semibold text-sm">
              {user?.name?.charAt(0).toUpperCase()}
            </span>
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user?.name}
              </p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        {navigation.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <Link key={item.name} to={item.href}>
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start gap-3 h-11",
                  isActive && "bg-emerald-50 text-emerald-700 hover:bg-emerald-100",
                  isCollapsed && "justify-center px-0"
                )}
              >
                <item.icon className={cn("h-5 w-5", isActive && "text-emerald-600")} />
                {!isCollapsed && <span>{item.name}</span>}
              </Button>
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-gray-100">
        <Button
          onClick={logout}
          variant="ghost"
          className={cn(
            "w-full justify-start gap-3 h-11 text-red-600 hover:bg-red-50 hover:text-red-700",
            isCollapsed && "justify-center px-0"
          )}
        >
          <LogOut className="h-5 w-5" />
          {!isCollapsed && <span>Déconnexion</span>}
        </Button>
      </div>
    </aside>
  );
}