import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Users, DollarSign, Wrench } from "lucide-react";

export default async function LandlordDashboard() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: properties, count: propertyCount } = await supabase
    .from("properties")
    .select("*", { count: "exact" })
    .eq("landlord_id", user!.id);

  const { count: tenantCount } = await supabase
    .from("leases")
    .select("*", { count: "exact" })
    .eq("landlord_id", user!.id)
    .eq("status", "active");

  const { data: recentPayments } = await supabase
    .from("payments")
    .select("*, leases!inner(landlord_id)")
    .eq("leases.landlord_id", user!.id)
    .order("created_at", { ascending: false })
    .limit(10);

  const totalRevenue =
    recentPayments
      ?.filter((p) => p.status === "paid")
      .reduce((sum, p) => sum + Number(p.amount), 0) || 0;

  const { count: openRequests } = await supabase
    .from("maintenance_requests")
    .select("*, units!inner(properties!inner(landlord_id))", { count: "exact" })
    .eq("units.properties.landlord_id", user!.id)
    .in("status", ["open", "in_progress"]);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Landlord Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Manage your properties and tenants
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Properties
            </CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{propertyCount || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Total properties
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Tenants
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tenantCount || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Current tenants
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Revenue
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${totalRevenue.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Recent payments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Maintenance
            </CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{openRequests || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Open requests</p>
          </CardContent>
        </Card>
      </div>

      {/* Properties Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Your Properties</CardTitle>
        </CardHeader>
        <CardContent>
          {!properties || properties.length === 0 ? (
            <div className="text-center py-8">
              <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">
                No properties yet. Add your first property to get started.
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {properties.map((property) => (
                <Card key={property.id}>
                  <CardContent className="pt-4">
                    <h3 className="font-semibold">{property.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {property.address_line1}, {property.city},{" "}
                      {property.state} {property.zip_code}
                    </p>
                    <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground">
                      <span className="capitalize">
                        {property.property_type}
                      </span>
                      <span>{property.unit_count} units</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
