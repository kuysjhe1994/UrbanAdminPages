import { AdminCard, AdminCardContent, AdminCardHeader, AdminCardTitle } from "./AdminCard";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
}

export function StatCard({ title, value, icon: Icon, trend }: StatCardProps) {
  return (
    <AdminCard className="hover:scale-105 transition-transform duration-200">
      <AdminCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <AdminCardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </AdminCardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </AdminCardHeader>
      <AdminCardContent>
        <div className="text-2xl font-bold text-card-foreground">{value}</div>
        {trend && (
          <p className={`text-xs ${trend.isPositive ? 'text-success' : 'text-destructive'}`}>
            {trend.isPositive ? '+' : ''}{trend.value}% from last month
          </p>
        )}
      </AdminCardContent>
    </AdminCard>
  );
}