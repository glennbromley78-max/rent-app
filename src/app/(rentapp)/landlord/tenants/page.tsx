import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { leases } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Mail } from "lucide-react";

export default async function TenantsPage() {
  const user = await requireAuth();

  const leaseList = await db.query.leases.findMany({
    where: eq(leases.landlordId, user.id),
    with: {
      tenant: true,
      unit: {
        with: {
          property: true,
        },
      },
    },
  });

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Tenants</h1>
        <p className="text-muted-foreground mt-1">
          Manage your tenants and leases
        </p>
      </div>

      {leaseList.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">No tenants yet</h3>
            <p className="text-muted-foreground">
              Add properties and units first, then create leases for your
              tenants.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {leaseList.map((lease) => {
            const tenant = lease.tenant;
            const unit = lease.unit;
            const property = unit?.property;

            return (
              <Card key={lease.id}>
                <CardContent className="flex items-center justify-between py-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium text-primary">
                      {(tenant?.fullName || tenant?.email || "T")[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium">
                        {tenant?.fullName || tenant?.email || "Unknown"}
                      </p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Mail className="h-3 w-3" />
                        {tenant?.email || "N/A"}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">
                      {property?.name || "N/A"} -{" "}
                      Unit {unit?.unitNumber || "N/A"}
                    </p>
                    <div className="flex items-center gap-2 mt-1 justify-end">
                      <span className="text-sm text-muted-foreground">
                        ${Number(lease.monthlyRent).toLocaleString()}/mo
                      </span>
                      <Badge
                        variant={
                          lease.status === "active" ? "default" : "secondary"
                        }
                      >
                        {lease.status}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
