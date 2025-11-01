import { useState, useEffect } from "react";
import { Search, Edit, Trash2, Plus } from "lucide-react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { AdminButton } from "@/components/AdminButton";
import { AdminCard, AdminCardContent, AdminCardHeader, AdminCardTitle } from "@/components/AdminCard";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { AddUserDialog } from "@/components/AddUserDialog";
import { EditUserDialog } from "@/components/EditUserDialog";

type User = {
  id: string;
  full_name: string | null;
  email: string;
  garden_zones: number | null;
  total_plants: number | null;
  experience_level: string | null;
};

export default function ManageUsers() {
  const [searchTerm, setSearchTerm] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select(`
          id,
          full_name,
          garden_zones,
          total_plants,
          experience_level,
          user_id
        `);

      if (error) throw error;

      // Get emails from auth.users via a join query or RPC function
      const usersWithEmails = await Promise.all(
        (data || []).map(async (profile) => {
          // For now, we'll use a placeholder email since we can't directly query auth.users
          return {
            id: profile.id,
            full_name: profile.full_name || 'Unknown',
            email: `user-${profile.user_id.slice(0, 8)}@urbangrow.app`, // Placeholder
            garden_zones: profile.garden_zones || 0,
            total_plants: profile.total_plants || 0,
            experience_level: profile.experience_level || 'beginner'
          };
        })
      );

      setUsers(usersWithEmails);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch users",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  
  const filteredUsers = users.filter(
    user =>
      user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.experience_level?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEdit = (userId: string) => {
    // This will be handled by the EditUserDialog component
  };

  const handleDelete = async (userId: string) => {
    if (!confirm("Are you sure you want to delete this user?")) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', userId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "User deleted successfully",
      });

      fetchUsers(); // Refresh the list
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete user",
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
              <div className="p-3 bg-gradient-to-br from-info/20 to-info/10 rounded-xl">
                <Search className="h-6 w-6 text-info" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
                  User Management
                </h1>
                <p className="text-muted-foreground">
                  Comprehensive user administration and profile management for Urban Grow ecosystem.
                </p>
              </div>
            </div>
            
            {/* Stats Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-gradient-to-r from-card to-card/80 p-4 rounded-lg border border-border/50">
                <div className="text-2xl font-bold text-primary">{users.length}</div>
                <div className="text-sm text-muted-foreground">Total Users</div>
              </div>
              <div className="bg-gradient-to-r from-card to-card/80 p-4 rounded-lg border border-border/50">
                <div className="text-2xl font-bold text-success">{filteredUsers.length}</div>
                <div className="text-sm text-muted-foreground">Filtered Results</div>
              </div>
              <div className="bg-gradient-to-r from-card to-card/80 p-4 rounded-lg border border-border/50">
                <div className="text-2xl font-bold text-warning">
                  {users.filter(u => u.experience_level === 'expert').length}
                </div>
                <div className="text-sm text-muted-foreground">Expert Users</div>
              </div>
            </div>
          </div>

          {/* Enhanced User Directory Card */}
          <div className="bg-gradient-to-br from-card to-card/80 rounded-xl border border-border/50 shadow-soft hover:shadow-medium transition-all duration-300 backdrop-blur-sm">
            <div className="p-6 border-b border-border/50 bg-gradient-to-r from-card/50 to-transparent">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold text-card-foreground">User Directory</h2>
                  <p className="text-sm text-muted-foreground">Manage user accounts, profiles, and permissions</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
                  <div className="relative flex-1 lg:flex-none">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground h-5 w-5" />
                    <Input
                      placeholder="Search by name, email, or experience level..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-12 w-full lg:w-80 h-12 text-base rounded-xl border-border/50 bg-background/50 backdrop-blur-sm focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <AddUserDialog
                    onUserAdded={fetchUsers}
                    trigger={
                      <AdminButton
                        variant="primary"
                        className="h-12 px-6 rounded-xl hover:scale-105 transition-all duration-200 shadow-soft hover:shadow-medium"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add User
                      </AdminButton>
                    }
                  />
                </div>
              </div>
            </div>
            
            <div className="p-6">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-16 space-y-4">
                  <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary/20 border-t-primary"></div>
                  <p className="text-muted-foreground">Loading users...</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent border-border/50">
                        <TableHead className="font-semibold text-foreground">Name</TableHead>
                        <TableHead className="font-semibold text-foreground">Email</TableHead>
                        <TableHead className="font-semibold text-foreground">Garden Zones</TableHead>
                        <TableHead className="font-semibold text-foreground">Plants</TableHead>
                        <TableHead className="font-semibold text-foreground">Experience</TableHead>
                        <TableHead className="text-right font-semibold text-foreground">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.map((user, index) => (
                        <TableRow 
                          key={user.id} 
                          className="hover:bg-gradient-to-r hover:from-muted/30 hover:to-transparent transition-all duration-200 border-border/30"
                          style={{ animationDelay: `${index * 50}ms` }}
                        >
                          <TableCell className="font-medium py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center">
                                <span className="text-sm font-semibold text-primary">
                                  {user.full_name?.charAt(0)?.toUpperCase() || 'U'}
                                </span>
                              </div>
                              <div>
                                <div className="font-medium text-foreground">{user.full_name}</div>
                                <div className="text-xs text-muted-foreground">ID: {user.id.slice(0, 8)}</div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="py-4">
                            <div className="text-sm text-muted-foreground">{user.email}</div>
                          </TableCell>
                          <TableCell className="py-4">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-success rounded-full"></div>
                              <span className="font-medium">{user.garden_zones}</span>
                            </div>
                          </TableCell>
                          <TableCell className="py-4">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-warning rounded-full"></div>
                              <span className="font-medium">{user.total_plants}</span>
                            </div>
                          </TableCell>
                          <TableCell className="py-4">
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                              user.experience_level === 'expert' ? 'bg-success/20 text-success' :
                              user.experience_level === 'intermediate' ? 'bg-warning/20 text-warning' :
                              'bg-info/20 text-info'
                            }`}>
                              {user.experience_level}
                            </span>
                          </TableCell>
                          <TableCell className="text-right py-4">
                            <div className="flex justify-end gap-2">
                              <EditUserDialog
                                user={user}
                                onUserUpdated={fetchUsers}
                                trigger={
                                  <AdminButton
                                    variant="edit"
                                    size="sm"
                                    className="hover:scale-105 transition-transform duration-200"
                                  >
                                    <Edit className="h-3 w-3 mr-1" />
                                    Edit
                                  </AdminButton>
                                }
                              />
                              <AdminButton
                                variant="delete"
                                size="sm"
                                onClick={() => handleDelete(user.id)}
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
              
              {!loading && filteredUsers.length === 0 && (
                <div className="text-center py-16 space-y-4">
                  <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto">
                    <Search className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">No users found</h3>
                    <p className="text-muted-foreground">Try adjusting your search terms or filters.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}