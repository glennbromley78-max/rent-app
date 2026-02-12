import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { properties, leases, payments, maintenanceRequests, units } from "@/lib/db/schema";
import { eq, and, inArray, sql } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Users, DollarSign, Wrench } from "lucide-react";

export default async function LandlordDashboard() {
  const user = await requireAuth();

  // Get all properties for this landlord
  const propertyList = await db.query.properties.findMany({
    where: eq(properties.landlordId, user.id),
  });

  const propertyCount = propertyList.length;

  // Count active tenants (active leases where this user is landlord)
  const activeLeases = await db.query.leases.findMany({
    where: and(
      eq(leases.landlordId, user.id),
      eq(leases.status, "active")
    ),
  });
  const tenantCount = activeLeases.length;

  // Get recent payments through leases where this user is landlord
  const landlordLeases = await db.query.leases.findMany({
    where: eq(leases.landlordId, user.id),
    with: {
      payments: true,
    },
  });

  const recentPayments = landlordLeases.flatMap((l) => l.payments);
  const totalRevenue =
    recentPayments
      .filter((p) => p.status === "paid")
      .reduce((sum, p) => sum + Number(p.amount), 0) || 0;

  // Count open maintenance requests for landlord's properties
  const propertyIds = propertyList.map((p) => p.id);
  let openRequestCount = 0;
  if (propertyIds.length > 0) {
    const landlordUnits = await db.query.units.findMany({
      where: inArray(units.propertyId, propertyIds),
      with: {
        maintenanceRequests: true,
      },
    });
    openRequestCount = landlordUnits
      .flatMap((u) => u.maintenanceRequests)
      .filter((r) => r.status === "open" || r.status === "in_progress").length;
  }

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
            <div className="text-2xl font-bold">{propertyCount}</div>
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
            <div className="text-2xl font-bold">{tenantCount}</div>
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
            <div className="text-2xl font-bold">{openRequestCount}</div>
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
          {propertyList.length === 0 ? (
            <div className="text-center py-8">
              <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">
                No properties yet. Add your first property to get started.
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {propertyList.map((property) => (
                <Card key={property.id}>
                  <CardContent className="pt-4">
                    <h3 className="font-semibold">{property.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {property.addressLine1}, {property.city},{" "}
                      {property.state} {property.zipCode}
                    </p>
                    <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground">
                      <span className="capitalize">
                        {property.propertyType}
                      </span>
                      <span>{property.unitCount} units</span>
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
