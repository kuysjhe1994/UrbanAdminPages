import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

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

type EditPlantDialogProps = {
  plant: Plant | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPlantUpdated: () => void;
};

export function EditPlantDialog({ plant, open, onOpenChange, onPlantUpdated }: EditPlantDialogProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    plant_name: "",
    scientific_name: "",
    care_difficulty: "",
    watering_frequency: "",
    light_requirements: "",
    soil_type: "",
    growth_rate: "",
    max_height: "",
    min_temp: "",
    max_temp: "",
    min_humidity: "",
    max_humidity: "",
    care_tips: "",
    common_issues: ""
  });

  const { toast } = useToast();

  useEffect(() => {
    if (plant) {
      setFormData({
        plant_name: plant.plant_name || "",
        scientific_name: plant.scientific_name || "",
        care_difficulty: plant.care_difficulty || "",
        watering_frequency: plant.watering_frequency || "",
        light_requirements: plant.light_requirements || "",
        soil_type: plant.soil_type || "",
        growth_rate: plant.growth_rate || "",
        max_height: plant.max_height || "",
        min_temp: plant.temperature_range?.min?.toString() || "",
        max_temp: plant.temperature_range?.max?.toString() || "",
        min_humidity: plant.humidity_range?.min?.toString() || "",
        max_humidity: plant.humidity_range?.max?.toString() || "",
        care_tips: plant.care_tips?.join(', ') || "",
        common_issues: plant.common_issues?.join(', ') || ""
      });
    }
  }, [plant]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plant || !formData.plant_name.trim()) {
      toast({
        title: "Error",
        description: "Plant name is required",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('plant_care_data')
        .update({
          plant_name: formData.plant_name.trim(),
          scientific_name: formData.scientific_name.trim() || null,
          care_difficulty: formData.care_difficulty || null,
          watering_frequency: formData.watering_frequency || null,
          light_requirements: formData.light_requirements || null,
          soil_type: formData.soil_type || null,
          growth_rate: formData.growth_rate || null,
          max_height: formData.max_height || null,
          temperature_range: formData.min_temp && formData.max_temp 
            ? { min: parseFloat(formData.min_temp), max: parseFloat(formData.max_temp) }
            : null,
          humidity_range: formData.min_humidity && formData.max_humidity 
            ? { min: parseFloat(formData.min_humidity), max: parseFloat(formData.max_humidity) }
            : null,
          care_tips: formData.care_tips ? formData.care_tips.split(',').map(tip => tip.trim()) : null,
          common_issues: formData.common_issues ? formData.common_issues.split(',').map(issue => issue.trim()) : null
        })
        .eq('id', plant.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Plant updated successfully",
      });

      onOpenChange(false);
      onPlantUpdated();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update plant",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Plant</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="plant_name">Plant Name *</Label>
              <Input
                id="plant_name"
                value={formData.plant_name}
                onChange={(e) => setFormData({ ...formData, plant_name: e.target.value })}
                placeholder="e.g., Monstera Deliciosa"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="scientific_name">Scientific Name</Label>
              <Input
                id="scientific_name"
                value={formData.scientific_name}
                onChange={(e) => setFormData({ ...formData, scientific_name: e.target.value })}
                placeholder="e.g., Monstera deliciosa"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="care_difficulty">Care Difficulty</Label>
              <Select value={formData.care_difficulty} onValueChange={(value) => setFormData({ ...formData, care_difficulty: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select difficulty" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="watering_frequency">Watering Frequency</Label>
              <Input
                id="watering_frequency"
                value={formData.watering_frequency}
                onChange={(e) => setFormData({ ...formData, watering_frequency: e.target.value })}
                placeholder="e.g., Weekly"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="light_requirements">Light Requirements</Label>
              <Input
                id="light_requirements"
                value={formData.light_requirements}
                onChange={(e) => setFormData({ ...formData, light_requirements: e.target.value })}
                placeholder="e.g., Bright indirect"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="soil_type">Soil Type</Label>
              <Input
                id="soil_type"
                value={formData.soil_type}
                onChange={(e) => setFormData({ ...formData, soil_type: e.target.value })}
                placeholder="e.g., Well-draining"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="growth_rate">Growth Rate</Label>
              <Input
                id="growth_rate"
                value={formData.growth_rate}
                onChange={(e) => setFormData({ ...formData, growth_rate: e.target.value })}
                placeholder="e.g., Fast"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="max_height">Max Height</Label>
              <Input
                id="max_height"
                value={formData.max_height}
                onChange={(e) => setFormData({ ...formData, max_height: e.target.value })}
                placeholder="e.g., 3 meters"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Temperature Range (°C)</Label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  value={formData.min_temp}
                  onChange={(e) => setFormData({ ...formData, min_temp: e.target.value })}
                  placeholder="Min"
                />
                <Input
                  type="number"
                  value={formData.max_temp}
                  onChange={(e) => setFormData({ ...formData, max_temp: e.target.value })}
                  placeholder="Max"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Humidity Range (%)</Label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  value={formData.min_humidity}
                  onChange={(e) => setFormData({ ...formData, min_humidity: e.target.value })}
                  placeholder="Min"
                />
                <Input
                  type="number"
                  value={formData.max_humidity}
                  onChange={(e) => setFormData({ ...formData, max_humidity: e.target.value })}
                  placeholder="Max"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="care_tips">Care Tips (comma-separated)</Label>
            <Textarea
              id="care_tips"
              value={formData.care_tips}
              onChange={(e) => setFormData({ ...formData, care_tips: e.target.value })}
              placeholder="e.g., Rotate weekly, Clean leaves monthly"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="common_issues">Common Issues (comma-separated)</Label>
            <Textarea
              id="common_issues"
              value={formData.common_issues}
              onChange={(e) => setFormData({ ...formData, common_issues: e.target.value })}
              placeholder="e.g., Yellowing leaves, Root rot"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Updating..." : "Update Plant"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}