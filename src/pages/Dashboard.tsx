import { Users, Radio, UserPlus, Leaf, BarChart, Users as UsersIcon } from "lucide-react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { StatCard } from "@/components/StatCard";
import { AdminButton } from "@/components/AdminButton";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPlants: 0,
    gardenZones: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Get total users count
      const { count: usersCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      // Get total plants count
      const { count: plantsCount } = await supabase
        .from('plant_care_data')
        .select('*', { count: 'exact', head: true });

      // Get total garden zones
      const { count: zonesCount } = await supabase
        .from('garden_zones')
        .select('*', { count: 'exact', head: true });

      setStats({
        totalUsers: usersCount || 0,
        totalPlants: plantsCount || 0,
        gardenZones: zonesCount || 0
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-background to-background/80">
      <AdminSidebar />
      
      <main className="flex-1 p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header with enhanced styling */}
          <div className="text-center lg:text-left space-y-4">
            <div className="inline-flex items-center gap-3 px-4 py-2 bg-primary/10 rounded-full border border-primary/20">
              <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-primary">System Active</span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
              Dashboard Overview
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl">
              Welcome back! Monitor your Urban Grow ecosystem with real-time insights and comprehensive management tools.
            </p>
          </div>

          {/* Enhanced Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            <div className="transform hover:scale-105 transition-all duration-300">
              <StatCard
                title="Total Users"
                value={stats.totalUsers.toString()}
                icon={Users}
                trend={{ value: 12, isPositive: true }}
              />
            </div>
            <div className="transform hover:scale-105 transition-all duration-300">
              <StatCard
                title="Garden Zones"
                value={stats.gardenZones.toString()}
                icon={Radio}
                trend={{ value: 8, isPositive: true }}
              />
            </div>
            <div className="transform hover:scale-105 transition-all duration-300">
              <StatCard
                title="Plant Database"
                value={stats.totalPlants.toString()}
                icon={UserPlus}
                trend={{ value: 15, isPositive: true }}
              />
            </div>
          </div>

          {/* Quick Actions Section */}
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent flex-1"></div>
              <h2 className="text-xl font-semibold text-foreground px-4">Quick Actions</h2>
              <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent flex-1"></div>
            </div>
            
            {/* Enhanced Action Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
              <div className="group bg-gradient-to-br from-card to-card/80 rounded-xl p-8 border border-border/50 hover:border-info/30 shadow-soft hover:shadow-strong transition-all duration-300 backdrop-blur-sm">
                <div className="flex items-start justify-between mb-6">
                  <div className="p-4 bg-gradient-to-br from-info/20 to-info/10 rounded-xl group-hover:from-info/30 group-hover:to-info/20 transition-all duration-300">
                    <UsersIcon className="h-8 w-8 text-info group-hover:scale-110 transition-transform duration-300" />
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <div className="w-2 h-2 bg-success rounded-full"></div>
                    Active
                  </div>
                </div>
                <div className="space-y-3 mb-6">
                  <h3 className="text-xl font-bold text-card-foreground group-hover:text-info transition-colors duration-300">
                    User Management
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Comprehensive user administration with detailed profiles, activity tracking, and role management capabilities.
                  </p>
                </div>
                <AdminButton
                  variant="edit"
                  size="lg"
                  className="w-full group-hover:shadow-medium transition-all duration-300"
                  onClick={() => navigate("/users")}
                >
                  <UsersIcon className="h-4 w-4 mr-2" />
                  Manage Users
                </AdminButton>
              </div>

              <div className="group bg-gradient-to-br from-card to-card/80 rounded-xl p-8 border border-border/50 hover:border-success/30 shadow-soft hover:shadow-strong transition-all duration-300 backdrop-blur-sm">
                <div className="flex items-start justify-between mb-6">
                  <div className="p-4 bg-gradient-to-br from-success/20 to-success/10 rounded-xl group-hover:from-success/30 group-hover:to-success/20 transition-all duration-300">
                    <Leaf className="h-8 w-8 text-success group-hover:scale-110 transition-transform duration-300" />
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <div className="w-2 h-2 bg-success rounded-full"></div>
                    Updated
                  </div>
                </div>
                <div className="space-y-3 mb-6">
                  <h3 className="text-xl font-bold text-card-foreground group-hover:text-success transition-colors duration-300">
                    Plant Database
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Curate and maintain comprehensive plant information, care instructions, and growing requirements for optimal results.
                  </p>
                </div>
                <AdminButton
                  variant="success"
                  size="lg"
                  className="w-full group-hover:shadow-medium transition-all duration-300"
                  onClick={() => navigate("/plants")}
                >
                  <Leaf className="h-4 w-4 mr-2" />
                  Manage Plants
                </AdminButton>
              </div>

              <div className="group bg-gradient-to-br from-card to-card/80 rounded-xl p-8 border border-border/50 hover:border-primary/30 shadow-soft hover:shadow-strong transition-all duration-300 backdrop-blur-sm">
                <div className="flex items-start justify-between mb-6">
                  <div className="p-4 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl group-hover:from-primary/30 group-hover:to-primary/20 transition-all duration-300">
                    <BarChart className="h-8 w-8 text-primary group-hover:scale-110 transition-transform duration-300" />
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <div className="w-2 h-2 bg-warning rounded-full animate-pulse"></div>
                    Live
                  </div>
                </div>
                <div className="space-y-3 mb-6">
                  <h3 className="text-xl font-bold text-card-foreground group-hover:text-primary transition-colors duration-300">
                    Analytics & Reports
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Real-time insights and comprehensive reporting tools to track system performance and user engagement metrics.
                  </p>
                </div>
                <AdminButton
                  variant="primary"
                  size="lg"
                  className="w-full group-hover:shadow-medium transition-all duration-300"
                  onClick={() => navigate("/reports")}
                >
                  <BarChart className="h-4 w-4 mr-2" />
                  View Reports
                </AdminButton>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}