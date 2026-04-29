import { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { cn } from "../ui/utils";
import { LucideIcon } from "lucide-react";

// Primary variant with title and children
interface DiagnosticCardPropsV1 {
  title: string;
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
  iconClassName?: string;
  label?: never;
  value?: never;
  variant?: never;
}

// Secondary variant with label and value (used in building synthesis)
interface DiagnosticCardPropsV2 {
  label: string;
  value: string;
  variant?: "default" | "success" | "info" | "warning";
  title?: never;
  icon?: never;
  children?: never;
  className?: string;
  iconClassName?: never;
}

type DiagnosticCardProps = DiagnosticCardPropsV1 | DiagnosticCardPropsV2;

export function DiagnosticCard(props: DiagnosticCardProps) {
  // V2: label + value variant (simple display card)
  if ('label' in props && props.label) {
    const { label, value, variant = "default", className } = props;
    
    const variantStyles = {
      default: "bg-gray-50 border-gray-200",
      success: "bg-emerald-50 border-emerald-200",
      info: "bg-blue-50 border-blue-200",
      warning: "bg-amber-50 border-amber-200",
    };
    
    return (
      <div className={cn(
        "p-4 rounded-lg border-2 transition-all hover:shadow-md",
        variantStyles[variant],
        className
      )}>
        <p className="text-xs font-semibold text-gray-600 uppercase mb-1">
          {label}
        </p>
        <p className="text-lg font-bold text-gray-900">
          {value}
        </p>
      </div>
    );
  }
  
  // V1: title + icon + children variant (full card)
  const { title, icon: Icon, children, className, iconClassName } = props;
  
  return (
    <Card className={cn("shadow-sm hover:shadow-md transition-shadow", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          {Icon && (
            <div
              className={cn(
                "w-10 h-10 rounded-lg flex items-center justify-center",
                "bg-gradient-to-br from-emerald-100 to-teal-100",
                iconClassName
              )}
            >
              <Icon className="w-5 h-5 text-emerald-700" />
            </div>
          )}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}