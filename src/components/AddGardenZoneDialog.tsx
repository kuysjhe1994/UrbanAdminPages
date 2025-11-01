import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Plus } from "lucide-react";

type AddGardenZoneDialogProps = {
  onZoneAdded: () => void;
  trigger?: React.ReactNode;
};

export function AddGardenZoneDialog({ onZoneAdded, trigger }: AddGardenZoneDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    status: "good",
    temperature: "",
    humidity: "",
    soil_moisture: "",
    light_hours: "",
    plants_count: ""
  });

  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast({
        title: "Error",
        description: "Zone name is required",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      const { error } = await supabase.from('garden_zones').insert({
        name: formData.name.trim(),
        user_id: user.id,
        status: formData.status,
        temperature: formData.temperature ? parseFloat(formData.temperature) : null,
        humidity: formData.humidity ? parseFloat(formData.humidity) : null,
        soil_moisture: formData.soil_moisture ? parseFloat(formData.soil_moisture) : null,
        light_hours: formData.light_hours ? parseFloat(formData.light_hours) : null,
        plants_count: formData.plants_count ? parseInt(formData.plants_count) : 0
      });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Garden zone added successfully",
      });

      setFormData({
        name: "",
        status: "good",
        temperature: "",
        humidity: "",
        soil_moisture: "",
        light_hours: "",
        plants_count: ""
      });
      setOpen(false);
      onZoneAdded();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add garden zone",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Zone
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Add New Garden Zone</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Zone Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Front Garden, Balcony"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="good">Good</SelectItem>
                <SelectItem value="warning">Warning</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="temperature">Temperature (°C)</Label>
              <Input
                id="temperature"
                type="number"
                value={formData.temperature}
                onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
                placeholder="25"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="humidity">Humidity (%)</Label>
              <Input
                id="humidity"
                type="number"
                value={formData.humidity}
                onChange={(e) => setFormData({ ...formData, humidity: e.target.value })}
                placeholder="60"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="soil_moisture">Soil Moisture (%)</Label>
              <Input
                id="soil_moisture"
                type="number"
                value={formData.soil_moisture}
                onChange={(e) => setFormData({ ...formData, soil_moisture: e.target.value })}
                placeholder="40"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="light_hours">Light Hours</Label>
              <Input
                id="light_hours"
                type="number"
                value={formData.light_hours}
                onChange={(e) => setFormData({ ...formData, light_hours: e.target.value })}
                placeholder="8"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="plants_count">Plants Count</Label>
            <Input
              id="plants_count"
              type="number"
              value={formData.plants_count}
              onChange={(e) => setFormData({ ...formData, plants_count: e.target.value })}
              placeholder="0"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Adding..." : "Add Zone"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}