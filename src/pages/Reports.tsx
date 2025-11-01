import { useState, useEffect, useRef } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, LineChart, Line, ResponsiveContainer } from "recharts";
import { AdminSidebar } from "@/components/AdminSidebar";
import { AdminButton } from "@/components/AdminButton";
import { AdminCard, AdminCardContent, AdminCardHeader, AdminCardTitle } from "@/components/AdminCard";
import { Download, Users, Leaf } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { exportToCSV, exportToJSON, exportChartAsPNG, exportToPDF, exportToExcel, formatDataForExport } from "@/lib/exportUtils";

export default function Reports() {
  const [usageData, setUsageData] = useState<any[]>([]);
  const [environmentalData, setEnvironmentalData] = useState<any[]>([]);
  const [allData, setAllData] = useState<{
    users: any[];
    gardenZones: any[];
    plants: any[];
    arScans: any[];
  }>({ users: [], gardenZones: [], plants: [], arScans: [] });
  const [loading, setLoading] = useState(true);
  const usageChartRef = useRef<HTMLDivElement>(null);
  const environmentalChartRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchReportsData();
  }, []);

  const fetchReportsData = async () => {
    try {
      // Fetch all data for comprehensive exports
      const [profilesResult, gardenZonesResult, plantsResult, arScansResult] = await Promise.all([
        supabase.from('profiles').select('*').order('created_at'),
        supabase.from('garden_zones').select('*').order('created_at'),
        supabase.from('plant_care_data').select('*').order('created_at'),
        supabase.from('ar_scans').select('*').order('created_at')
      ]);

      const profiles = profilesResult.data || [];
      const gardenZones = gardenZonesResult.data || [];
      const plants = plantsResult.data || [];
      const arScans = arScansResult.data || [];

      // Store all data for exports
      setAllData({
        users: profiles,
        gardenZones: gardenZones,
        plants: plants,
        arScans: arScans
      });

      // Process usage data by month
      const monthlyData = generateMonthlyUsageData(profiles, gardenZones, arScans);
      setUsageData(monthlyData);

      // Process environmental data
      const envData = generateEnvironmentalData(gardenZones);
      setEnvironmentalData(envData);

    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch reports data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const generateMonthlyUsageData = (profiles: any[], zones: any[], scans: any[]) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();
    
    return months.map((month, index) => {
      const monthStart = new Date(currentYear, index, 1);
      const monthEnd = new Date(currentYear, index + 1, 0);
      
      const monthProfiles = profiles?.filter(p => {
        const date = new Date(p.created_at);
        return date >= monthStart && date <= monthEnd;
      }) || [];
      
      const monthZones = zones?.filter(z => {
        const date = new Date(z.created_at);
        return date >= monthStart && date <= monthEnd;
      }) || [];
      
      const monthScans = scans?.filter(s => {
        const date = new Date(s.created_at);
        return date >= monthStart && date <= monthEnd;
      }) || [];

      return {
        month,
        users: monthProfiles.length,
        gardenZones: monthZones.length,
        arScans: monthScans.length
      };
    });
  };

  const generateEnvironmentalData = (zones: any[]) => {
    if (!zones || zones.length === 0) {
      // Return sample data if no zones exist
      const hours = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'];
      return hours.map(time => ({
        time,
        temperature: Math.round(20 + Math.random() * 10),
        humidity: Math.round(50 + Math.random() * 20)
      }));
    }
    
    const hours = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'];
    
    return hours.map(time => {
      // Calculate averages from actual garden zone data
      const avgTemp = zones.reduce((acc, zone) => {
        return acc + (zone.temperature || 22);
      }, 0) / zones.length;
      
      const avgHumidity = zones.reduce((acc, zone) => {
        return acc + (zone.humidity || 55);
      }, 0) / zones.length;
      
      // Add realistic variance based on time of day
      const tempVariance = time === '12:00' ? 8 : time === '00:00' ? -5 : 
                          time === '08:00' ? 2 : time === '16:00' ? 5 : 0;
      const humidityVariance = time === '12:00' ? -15 : time === '00:00' ? 15 : 
                              time === '04:00' ? 10 : time === '20:00' ? 5 : 0;
      
      return {
        time,
        temperature: Math.round(Math.max(15, Math.min(35, avgTemp + tempVariance))),
        humidity: Math.round(Math.max(30, Math.min(90, avgHumidity + humidityVariance)))
      };
    });
  };

  const handleExport = async (type: string, format: 'pdf' | 'excel' = 'pdf') => {
    try {
      const timestamp = new Date().toISOString().split('T')[0];
      
      switch (type) {
        case "All Data":
          // Export comprehensive data package
          const allDataExport = {
            exportDate: new Date().toISOString(),
            summary: {
              totalUsers: allData.users.length,
              totalGardenZones: allData.gardenZones.length,
              totalPlants: allData.plants.length,
              totalArScans: allData.arScans.length
            },
            usageStatistics: usageData,
            environmentalData: environmentalData,
            users: formatDataForExport(allData.users, 'users'),
            gardenZones: formatDataForExport(allData.gardenZones, 'garden_zones'),
            plants: formatDataForExport(allData.plants, 'plants'),
            arScans: formatDataForExport(allData.arScans, 'ar_scans')
          };
          
          if (format === 'pdf') {
            // Create combined data for PDF
            const combinedData = [
              ...allDataExport.users.map(u => ({ ...u, type: 'User' })),
              ...allDataExport.gardenZones.map(g => ({ ...g, type: 'Garden Zone' })),
              ...allDataExport.plants.map(p => ({ ...p, type: 'Plant' })),
              ...allDataExport.arScans.map(a => ({ ...a, type: 'AR Scan' }))
            ];
            exportToPDF(combinedData, `urban-grow-complete-data-${timestamp}.pdf`, 'Urban Grow Complete Report');
          } else {
            exportToJSON(allDataExport, `urban-grow-complete-data-${timestamp}.json`);
          }
          break;

        case "Charts":
          // Export charts as images
          if (usageChartRef.current) {
            await exportChartAsPNG(usageChartRef.current, `usage-analytics-${timestamp}.png`);
          }
          if (environmentalChartRef.current) {
            await exportChartAsPNG(environmentalChartRef.current, `environmental-data-${timestamp}.png`);
          }
          break;

        case "Users":
          // Export user data
          const userData = formatDataForExport(allData.users, 'users');
          if (format === 'pdf') {
            exportToPDF(userData, `user-data-${timestamp}.pdf`, 'Users Report');
          } else {
            exportToExcel(userData, `user-data-${timestamp}.xlsx`, 'Users');
          }
          break;

        case "Environment":
          // Export environmental data
          const envData = formatDataForExport(allData.gardenZones, 'garden_zones');
          if (format === 'pdf') {
            exportToPDF(envData, `environmental-data-${timestamp}.pdf`, 'Environmental Data Report');
          } else {
            exportToExcel(envData, `environmental-data-${timestamp}.xlsx`, 'Environmental Data');
          }
          break;

        default:
          throw new Error(`Unknown export type: ${type}`);
      }

      toast({
        title: "Export Successful",
        description: `${type} exported as ${format.toUpperCase()} successfully`,
      });
    } catch (error: any) {
      toast({
        title: "Export Failed",
        description: error.message || "Failed to export data",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-background to-background/80">
      <AdminSidebar />
      
      <main className="flex-1 p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Enhanced Header */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl">
                <BarChart className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
                  Analytics & Reports
                </h1>
                <p className="text-muted-foreground">
                  Real-time insights and comprehensive analytics from your Urban Grow ecosystem.
                </p>
              </div>
            </div>
            
            {/* Live Status Indicators */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-gradient-to-r from-card to-card/80 p-4 rounded-lg border border-border/50">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-success">Live Data</span>
                </div>
                <div className="text-lg font-bold text-foreground">Real-time Sync</div>
              </div>
              <div className="bg-gradient-to-r from-card to-card/80 p-4 rounded-lg border border-border/50">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 bg-warning rounded-full"></div>
                  <span className="text-sm font-medium text-warning">Processing</span>
                </div>
                <div className="text-lg font-bold text-foreground">
                  {usageData.reduce((sum, item) => sum + item.users + item.gardenZones + item.arScans, 0)} Events
                </div>
              </div>
              <div className="bg-gradient-to-r from-card to-card/80 p-4 rounded-lg border border-border/50">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 bg-info rounded-full"></div>
                  <span className="text-sm font-medium text-info">Updated</span>
                </div>
                <div className="text-lg font-bold text-foreground">Just Now</div>
              </div>
            </div>
          </div>

          {/* Enhanced Charts */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            {/* Usage Statistics Chart */}
            <div className="bg-gradient-to-br from-card to-card/80 rounded-xl border border-border/50 shadow-soft hover:shadow-medium transition-all duration-300 backdrop-blur-sm">
              <div className="p-6 border-b border-border/50 bg-gradient-to-r from-card/50 to-transparent">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg">
                    <BarChart className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-xl font-bold text-card-foreground">Usage Analytics</h2>
                </div>
                <p className="text-sm text-muted-foreground">
                  Monthly trends for user registrations, garden zones creation, and AR interactions
                </p>
              </div>
              <div className="p-6">
                <div className="h-80" ref={usageChartRef}>
                  {loading ? (
                    <div className="h-full flex flex-col items-center justify-center space-y-4">
                      <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary/20 border-t-primary"></div>
                      <p className="text-muted-foreground">Loading analytics...</p>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={usageData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                        <XAxis 
                          dataKey="month" 
                          stroke="hsl(var(--muted-foreground))"
                          fontSize={12}
                          tick={{ fill: "hsl(var(--muted-foreground))" }}
                        />
                        <YAxis 
                          stroke="hsl(var(--muted-foreground))"
                          fontSize={12}
                          tick={{ fill: "hsl(var(--muted-foreground))" }}
                        />
                        <Tooltip 
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "12px",
                            boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
                          }}
                          labelStyle={{ color: "hsl(var(--foreground))" }}
                        />
                        <Bar 
                          dataKey="users" 
                          fill="hsl(var(--primary))" 
                          name="New Users"
                          radius={[6, 6, 0, 0]}
                        />
                        <Bar 
                          dataKey="gardenZones" 
                          fill="hsl(var(--success))" 
                          name="Garden Zones"
                          radius={[6, 6, 0, 0]}
                        />
                        <Bar 
                          dataKey="arScans" 
                          fill="hsl(var(--warning))" 
                          name="AR Scans"
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            </div>

            {/* Environmental Monitoring Chart */}
            <div className="bg-gradient-to-br from-card to-card/80 rounded-xl border border-border/50 shadow-soft hover:shadow-medium transition-all duration-300 backdrop-blur-sm">
              <div className="p-6 border-b border-border/50 bg-gradient-to-r from-card/50 to-transparent">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-gradient-to-br from-warning/20 to-warning/10 rounded-lg">
                    <div className="h-5 w-5 bg-gradient-to-br from-warning to-info rounded-full"></div>
                  </div>
                  <h2 className="text-xl font-bold text-card-foreground">Environmental Data</h2>
                </div>
                <p className="text-sm text-muted-foreground">
                  24-hour temperature and humidity patterns from connected garden zones
                </p>
              </div>
              <div className="p-6">
                <div className="h-80" ref={environmentalChartRef}>
                  {loading ? (
                    <div className="h-full flex flex-col items-center justify-center space-y-4">
                      <div className="animate-spin rounded-full h-12 w-12 border-4 border-warning/20 border-t-warning"></div>
                      <p className="text-muted-foreground">Loading environmental data...</p>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={environmentalData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                        <XAxis 
                          dataKey="time" 
                          stroke="hsl(var(--muted-foreground))"
                          fontSize={12}
                          tick={{ fill: "hsl(var(--muted-foreground))" }}
                        />
                        <YAxis 
                          stroke="hsl(var(--muted-foreground))"
                          fontSize={12}
                          tick={{ fill: "hsl(var(--muted-foreground))" }}
                        />
                        <Tooltip 
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "12px",
                            boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
                          }}
                          labelStyle={{ color: "hsl(var(--foreground))" }}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="temperature" 
                          stroke="hsl(var(--warning))" 
                          strokeWidth={4}
                          name="Temperature (°C)"
                          dot={{ fill: "hsl(var(--warning))", strokeWidth: 2, r: 6 }}
                          activeDot={{ r: 8, strokeWidth: 0 }}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="humidity" 
                          stroke="hsl(var(--info))" 
                          strokeWidth={4}
                          name="Humidity (%)"
                          dot={{ fill: "hsl(var(--info))", strokeWidth: 2, r: 6 }}
                          activeDot={{ r: 8, strokeWidth: 0 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Export Section */}
          <div className="bg-gradient-to-br from-card to-card/80 rounded-xl border border-border/50 shadow-soft hover:shadow-medium transition-all duration-300 backdrop-blur-sm">
            <div className="p-6 border-b border-border/50 bg-gradient-to-r from-card/50 to-transparent">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-gradient-to-br from-success/20 to-success/10 rounded-lg">
                  <Download className="h-5 w-5 text-success" />
                </div>
                <h2 className="text-xl font-bold text-card-foreground">Export & Sharing</h2>
              </div>
              <p className="text-sm text-muted-foreground">
                Download comprehensive reports and charts for external analysis and presentations
              </p>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <AdminButton
                    variant="success"
                    onClick={() => handleExport("All Data", "pdf")}
                    size="lg"
                    className="group hover:scale-105 transition-all duration-200 h-12 w-full"
                  >
                    <Download className="h-4 w-4 mr-2 group-hover:animate-bounce" />
                    <div className="text-left">
                      <div className="font-semibold">All Data (PDF)</div>
                    </div>
                  </AdminButton>
                  <AdminButton
                    variant="secondary"
                    onClick={() => handleExport("All Data", "excel")}
                    size="sm"
                    className="w-full h-8"
                  >
                    JSON Format
                  </AdminButton>
                </div>
                
                <AdminButton
                  variant="secondary"
                  onClick={() => handleExport("Charts")}
                  size="lg"
                  className="group hover:scale-105 transition-all duration-200 h-16"
                >
                  <BarChart className="h-5 w-5 mr-3 group-hover:animate-pulse" />
                  <div className="text-left">
                    <div className="font-semibold">Charts (PNG)</div>
                    <div className="text-xs opacity-80">Visual reports</div>
                  </div>
                </AdminButton>
                
                <div className="space-y-2">
                  <AdminButton
                    variant="edit"
                    onClick={() => handleExport("Users", "pdf")}
                    size="lg"
                    className="group hover:scale-105 transition-all duration-200 h-12 w-full"
                  >
                    <Users className="h-4 w-4 mr-2 group-hover:animate-pulse" />
                    <div className="text-left">
                      <div className="font-semibold">Users (PDF)</div>
                    </div>
                  </AdminButton>
                  <AdminButton
                    variant="secondary"
                    onClick={() => handleExport("Users", "excel")}
                    size="sm"
                    className="w-full h-8"
                  >
                    Excel Format
                  </AdminButton>
                </div>
                
                <div className="space-y-2">
                  <AdminButton
                    variant="primary"
                    onClick={() => handleExport("Environment", "pdf")}
                    size="lg"
                    className="group hover:scale-105 transition-all duration-200 h-12 w-full"
                  >
                    <Leaf className="h-4 w-4 mr-2 group-hover:animate-pulse" />
                    <div className="text-left">
                      <div className="font-semibold">Environment (PDF)</div>
                    </div>
                  </AdminButton>
                  <AdminButton
                    variant="secondary"
                    onClick={() => handleExport("Environment", "excel")}
                    size="sm"
                    className="w-full h-8"
                  >
                    Excel Format
                  </AdminButton>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}