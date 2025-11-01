import { useState, useEffect } from "react";
import { Search, Edit, Trash2, Plus, Leaf } from "lucide-react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { AdminButton } from "@/components/AdminButton";
import { AdminCard, AdminCardContent, AdminCardHeader, AdminCardTitle } from "@/components/AdminCard";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { AddPlantDialog } from "@/components/AddPlantDialog";
import { EditPlantDialog } from "@/components/EditPlantDialog";

type Plant = {
  id: string;
  plant_name: string;
  scientific_name: string | null;
  temperature_range: any;
  humidity_range: any;
  light_requirements: string | null;
  watering_frequency: string | null;
  care_difficulty: string | null;
  soil_type: string | null;
  growth_rate: string | null;
  max_height: string | null;
  care_tips: string[] | null;
  common_issues: string[] | null;
};

export default function ManagePlants() {
  const [searchTerm, setSearchTerm] = useState("");
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPlant, setEditingPlant] = useState<Plant | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchPlants();
  }, []);

  const fetchPlants = async () => {
    try {
      const { data, error } = await supabase
        .from('plant_care_data')
        .select('*')
        .order('plant_name');

      if (error) throw error;
      setPlants(data || []);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch plants",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  
  const filteredPlants = plants.filter(
    plant =>
      plant.plant_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      plant.scientific_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      plant.light_requirements?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEdit = (plantId: string) => {
    const plant = plants.find(p => p.id === plantId);
    if (plant) {
      setEditingPlant(plant);
      setEditDialogOpen(true);
    }
  };

  const handleDelete = async (plantId: string) => {
    if (!confirm("Are you sure you want to delete this plant?")) return;

    try {
      const { error } = await supabase
        .from('plant_care_data')
        .delete()
        .eq('id', plantId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Plant deleted successfully",
      });

      fetchPlants(); // Refresh the list
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete plant",
        variant: "destructive",
      });
    }
  };

  const handleAddPlant = () => {
    // This is handled by the AddPlantDialog component
  };

  const formatTemperatureRange = (tempRange: any) => {
    if (!tempRange) return "N/A";
    if (typeof tempRange === 'object' && tempRange.min && tempRange.max) {
      return `${tempRange.min}-${tempRange.max}°C`;
    }
    return tempRange.toString();
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-background to-background/80">
      <AdminSidebar />
      
      <main className="flex-1 p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Enhanced Header */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-success/20 to-success/10 rounded-xl">
                <Leaf className="h-6 w-6 text-success" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
                  Plant Database
                </h1>
                <p className="text-muted-foreground">
                  Comprehensive plant catalog with detailed growing requirements and care instructions.
                </p>
              </div>
            </div>
            
            {/* Stats Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="bg-gradient-to-r from-card to-card/80 p-4 rounded-lg border border-border/50">
                <div className="text-2xl font-bold text-success">{plants.length}</div>
                <div className="text-sm text-muted-foreground">Total Plants</div>
              </div>
              <div className="bg-gradient-to-r from-card to-card/80 p-4 rounded-lg border border-border/50">
                <div className="text-2xl font-bold text-primary">{filteredPlants.length}</div>
                <div className="text-sm text-muted-foreground">Filtered Results</div>
              </div>
              <div className="bg-gradient-to-r from-card to-card/80 p-4 rounded-lg border border-border/50">
                <div className="text-2xl font-bold text-warning">
                  {plants.filter(p => p.care_difficulty === 'easy').length}
                </div>
                <div className="text-sm text-muted-foreground">Easy Care</div>
              </div>
              <div className="bg-gradient-to-r from-card to-card/80 p-4 rounded-lg border border-border/50">
                <div className="text-2xl font-bold text-destructive">
                  {plants.filter(p => p.care_difficulty === 'hard').length}
                </div>
                <div className="text-sm text-muted-foreground">Expert Level</div>
              </div>
            </div>
          </div>

          {/* Enhanced Plant Database Card */}
          <div className="bg-gradient-to-br from-card to-card/80 rounded-xl border border-border/50 shadow-soft hover:shadow-medium transition-all duration-300 backdrop-blur-sm">
            <div className="p-6 border-b border-border/50 bg-gradient-to-r from-card/50 to-transparent">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold text-card-foreground">Plant Catalog</h2>
                  <p className="text-sm text-muted-foreground">Manage plant species, care requirements, and growing conditions</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
                  <div className="relative flex-1 lg:flex-none">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground h-5 w-5" />
                    <Input
                      placeholder="Search plants, scientific names..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-12 w-full lg:w-80 h-12 text-base rounded-xl border-border/50 bg-background/50 backdrop-blur-sm focus:border-success/50 focus:ring-2 focus:ring-success/20"
                    />
                  </div>
                  <AddPlantDialog
                    onPlantAdded={fetchPlants}
                    trigger={
                      <AdminButton
                        variant="success"
                        className="h-12 px-6 rounded-xl hover:scale-105 transition-all duration-200 shadow-soft hover:shadow-medium"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Plant
                      </AdminButton>
                    }
                  />
                </div>
              </div>
            </div>
            
            <div className="p-6">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-16 space-y-4">
                  <div className="animate-spin rounded-full h-12 w-12 border-4 border-success/20 border-t-success"></div>
                  <p className="text-muted-foreground">Loading plant database...</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent border-border/50">
                        <TableHead className="font-semibold text-foreground">Plant Information</TableHead>
                        <TableHead className="font-semibold text-foreground">Growing Conditions</TableHead>
                        <TableHead className="font-semibold text-foreground">Care Requirements</TableHead>
                        <TableHead className="font-semibold text-foreground">Difficulty</TableHead>
                        <TableHead className="text-right font-semibold text-foreground">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredPlants.map((plant, index) => (
                        <TableRow 
                          key={plant.id} 
                          className="hover:bg-gradient-to-r hover:from-muted/30 hover:to-transparent transition-all duration-200 border-border/30"
                          style={{ animationDelay: `${index * 50}ms` }}
                        >
                          <TableCell className="py-6">
                            <div className="space-y-2">
                              <div className="font-semibold text-foreground text-lg">{plant.plant_name}</div>
                              <div className="text-sm text-muted-foreground italic">
                                {plant.scientific_name || "Scientific name not available"}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="py-6">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-warning rounded-full"></div>
                                <span className="text-sm">
                                  <strong>Temperature:</strong> {formatTemperatureRange(plant.temperature_range)}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-primary rounded-full"></div>
                                <span className="text-sm">
                                  <strong>Light:</strong> {plant.light_requirements || "Not specified"}
                                </span>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="py-6">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-info rounded-full"></div>
                              <span className="text-sm">
                                <strong>Watering:</strong> {plant.watering_frequency || "Not specified"}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="py-6">
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                              plant.care_difficulty === 'easy' ? 'bg-success/20 text-success' :
                              plant.care_difficulty === 'medium' ? 'bg-warning/20 text-warning' :
                              plant.care_difficulty === 'hard' ? 'bg-destructive/20 text-destructive' :
                              'bg-muted/50 text-muted-foreground'
                            }`}>
                              {plant.care_difficulty || 'Not rated'}
                            </span>
                          </TableCell>
                          <TableCell className="text-right py-6">
                            <div className="flex justify-end gap-2">
                              <AdminButton
                                variant="edit"
                                size="sm"
                                onClick={() => handleEdit(plant.id)}
                                className="hover:scale-105 transition-transform duration-200"
                              >
                                <Edit className="h-3 w-3 mr-1" />
                                Edit
                              </AdminButton>
                              <AdminButton
                                variant="delete"
                                size="sm"
                                onClick={() => handleDelete(plant.id)}
                                className="hover:scale-105 transition-transform duration-200"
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
                </div>
              )}
              
              {!loading && filteredPlants.length === 0 && (
                <div className="text-center py-16 space-y-4">
                  <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto">
                    <Leaf className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">No plants found</h3>
                    <p className="text-muted-foreground">Try adjusting your search terms or add new plants to the database.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      
      <EditPlantDialog
        plant={editingPlant}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        onPlantUpdated={fetchPlants}
      />
    </div>
  );
}