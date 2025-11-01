import { useState, useEffect } from "react";
import { Search, Edit, Trash2, Plus, Thermometer, Droplets, Sun, Sprout, Radio } from "lucide-react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { AdminButton } from "@/components/AdminButton";
import { AdminCard, AdminCardContent, AdminCardHeader, AdminCardTitle } from "@/components/AdminCard";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { AddGardenZoneDialog } from "@/components/AddGardenZoneDialog";
import { EditGardenZoneDialog } from "@/components/EditGardenZoneDialog";

type GardenZone = {
  id: string;
  name: string;
  user_id: string;
  plants_count: number;
  temperature: number | null;
  humidity: number | null;
  soil_moisture: number | null;
  light_hours: number | null;
  status: string;
  last_watered: string | null;
  created_at: string;
  user_profile?: {
    full_name: string | null;
  };
};

export default function ManageGardenZones() {
  const [searchTerm, setSearchTerm] = useState("");
  const [gardenZones, setGardenZones] = useState<GardenZone[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingZone, setEditingZone] = useState<GardenZone | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchGardenZones();
  }, []);

  const fetchGardenZones = async () => {
    try {
      const { data, error } = await supabase
        .from('garden_zones')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Get user profiles separately
      const userIds = [...new Set(data?.map(zone => zone.user_id) || [])];
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('user_id, full_name')
        .in('user_id', userIds);

      const zonesWithProfile = data?.map(zone => ({
        ...zone,
        user_profile: profilesData?.find(p => p.user_id === zone.user_id) || { full_name: null }
      })) || [];

      setGardenZones(zonesWithProfile);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch garden zones",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredZones = gardenZones.filter(
    zone =>
      zone.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      zone.user_profile?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      zone.status?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEdit = (zoneId: string) => {
    const zone = gardenZones.find(z => z.id === zoneId);
    if (zone) {
      setEditingZone(zone);
      setEditDialogOpen(true);
    }
  };

  const handleDelete = async (zoneId: string) => {
    if (!confirm("Are you sure you want to delete this garden zone?")) return;

    try {
      const { error } = await supabase
        .from('garden_zones')
        .delete()
        .eq('id', zoneId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Garden zone deleted successfully",
      });

      fetchGardenZones();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete garden zone",
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "destructive" | "secondary"> = {
      healthy: "default",
      good: "default", 
      warning: "secondary",
      critical: "destructive"
    };
    return variants[status] || "secondary";
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Never";
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar />
      
      <main className="flex-1 p-6 lg:p-8 pt-16 lg:pt-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Manage Garden Zones
            </h1>
            <p className="text-muted-foreground">
              Monitor and manage all garden zones from your mobile app users.
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-card rounded-lg p-4 border border-border">
              <div className="flex items-center">
                <Sprout className="h-8 w-8 text-primary mr-3" />
                <div>
                  <p className="text-sm text-muted-foreground">Total Zones</p>
                  <p className="text-2xl font-bold">{gardenZones.length}</p>
                </div>
              </div>
            </div>
            <div className="bg-card rounded-lg p-4 border border-border">
              <div className="flex items-center">
                <Thermometer className="h-8 w-8 text-orange-500 mr-3" />
                <div>
                  <p className="text-sm text-muted-foreground">Avg Temperature</p>
                  <p className="text-2xl font-bold">
                    {Math.round(gardenZones.reduce((acc, zone) => acc + (zone.temperature || 0), 0) / gardenZones.length || 0)}°C
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-card rounded-lg p-4 border border-border">
              <div className="flex items-center">
                <Droplets className="h-8 w-8 text-blue-500 mr-3" />
                <div>
                  <p className="text-sm text-muted-foreground">Avg Humidity</p>
                  <p className="text-2xl font-bold">
                    {Math.round(gardenZones.reduce((acc, zone) => acc + (zone.humidity || 0), 0) / gardenZones.length || 0)}%
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-card rounded-lg p-4 border border-border">
              <div className="flex items-center">
                <Sun className="h-8 w-8 text-yellow-500 mr-3" />
                <div>
                  <p className="text-sm text-muted-foreground">Total Plants</p>
                  <p className="text-2xl font-bold">
                    {gardenZones.reduce((acc, zone) => acc + (zone.plants_count || 0), 0)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <AdminCard>
            <AdminCardHeader>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <AdminCardTitle>Garden Zones Directory</AdminCardTitle>
                <div className="flex gap-3 w-full sm:w-auto">
                  <div className="relative flex-1 sm:flex-none">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input
                      placeholder="Search zones..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 w-full sm:w-64"
                    />
                  </div>
                  <AddGardenZoneDialog
                    onZoneAdded={fetchGardenZones}
                    trigger={
                      <AdminButton variant="primary">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Zone
                      </AdminButton>
                    }
                  />
                </div>
              </div>
            </AdminCardHeader>
            <AdminCardContent>
              <div className="overflow-x-auto">
                {loading ? (
                  <div className="text-center py-8 text-muted-foreground">
                    Loading garden zones...
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Zone Name</TableHead>
                        <TableHead>Owner</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Plants</TableHead>
                        <TableHead>Temperature</TableHead>
                        <TableHead>Humidity</TableHead>
                        <TableHead>Soil Moisture</TableHead>
                        <TableHead>Last Watered</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredZones.map((zone) => (
                        <TableRow key={zone.id} className="hover:bg-muted/50">
                          <TableCell className="font-medium">{zone.name}</TableCell>
                          <TableCell>{zone.user_profile?.full_name || 'Unknown User'}</TableCell>
                          <TableCell>
                            <Badge variant={getStatusBadge(zone.status)}>
                              {zone.status}
                            </Badge>
                          </TableCell>
                          <TableCell>{zone.plants_count || 0}</TableCell>
                          <TableCell>{zone.temperature ? `${zone.temperature}°C` : 'N/A'}</TableCell>
                          <TableCell>{zone.humidity ? `${zone.humidity}%` : 'N/A'}</TableCell>
                          <TableCell>{zone.soil_moisture ? `${zone.soil_moisture}%` : 'N/A'}</TableCell>
                          <TableCell>{formatDate(zone.last_watered)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <AdminButton
                                variant="edit"
                                size="sm"
                                onClick={() => handleEdit(zone.id)}
                              >
                                <Edit className="h-3 w-3 mr-1" />
                                Edit
                              </AdminButton>
                              <AdminButton
                                variant="delete"
                                size="sm"
                                onClick={() => handleDelete(zone.id)}
                              >
                                <Trash2 className="h-3 w-3 mr-1" />
                                Delete
                              </AdminButton>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </div>
              
              {filteredZones.length === 0 && !loading && (
                <div className="text-center py-8 text-muted-foreground">
                  No garden zones found matching your search.
                </div>
              )}
            </AdminCardContent>
          </AdminCard>
        </div>
      </main>
      
      <EditGardenZoneDialog
        zone={editingZone}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        onZoneUpdated={fetchGardenZones}
      />
    </div>
  );
}
