import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Mail } from "lucide-react";

export default async function TenantsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: leases } = await supabase
    .from("leases")
    .select("*, profiles:tenant_id(email, full_name), units(unit_number, properties(name))")
    .eq("landlord_id", user!.id)
    .order("status", { ascending: true });

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Tenants</h1>
        <p className="text-muted-foreground mt-1">
          Manage your tenants and leases
        </p>
      </div>

      {!leases || leases.length === 0 ? (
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
          {leases.map((lease) => {
            const tenant = lease.profiles as Record<string, unknown> | null;
            const unit = lease.units as Record<string, unknown> | null;
            const property = unit?.properties as Record<string, unknown> | null;

            return (
              <Card key={lease.id}>
                <CardContent className="flex items-center justify-between py-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium text-primary">
                      {((tenant?.full_name as string) || (tenant?.email as string) || "T")[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium">
                        {(tenant?.full_name as string) || (tenant?.email as string) || "Unknown"}
                      </p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Mail className="h-3 w-3" />
                        {(tenant?.email as string) || "N/A"}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">
                      {(property?.name as string) || "N/A"} -{" "}
                      Unit {(unit?.unit_number as string) || "N/A"}
                    </p>
                    <div className="flex items-center gap-2 mt-1 justify-end">
                      <span className="text-sm text-muted-foreground">
                        ${Number(lease.monthly_rent).toLocaleString()}/mo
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
