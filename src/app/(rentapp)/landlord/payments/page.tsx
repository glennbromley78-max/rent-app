import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertCircle, Clock, DollarSign } from "lucide-react";

export default async function LandlordPaymentsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: payments } = await supabase
    .from("payments")
    .select(
      "*, leases!inner(landlord_id, units(unit_number, properties(name))), profiles:tenant_id(email, full_name)"
    )
    .eq("leases.landlord_id", user!.id)
    .order("due_date", { ascending: false });

  const totalCollected =
    payments
      ?.filter((p) => p.status === "paid")
      .reduce((sum, p) => sum + Number(p.amount), 0) || 0;

  const totalPending =
    payments
      ?.filter((p) => p.status === "pending")
      .reduce((sum, p) => sum + Number(p.amount), 0) || 0;

  const totalOverdue =
    payments
      ?.filter((p) => p.status === "overdue")
      .reduce((sum, p) => sum + Number(p.amount), 0) || 0;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Payment Management</h1>
        <p className="text-muted-foreground mt-1">
          Track rent payments across all properties
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Collected
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ${totalCollected.toLocaleString()}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pending
            </CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              ${totalPending.toLocaleString()}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Overdue
            </CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              ${totalOverdue.toLocaleString()}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payment Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Payments</CardTitle>
        </CardHeader>
        <CardContent>
          {!payments || payments.length === 0 ? (
            <div className="text-center py-8">
              <DollarSign className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No payments recorded yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">
                      Tenant
                    </th>
                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">
                      Property
                    </th>
                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">
                      Due Date
                    </th>
                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">
                      Amount
                    </th>
                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => {
                    const tenant = payment.profiles as Record<string, unknown> | null;
                    const lease = payment.leases as Record<string, unknown>;
                    const unit = lease?.units as Record<string, unknown> | null;
                    const property = unit?.properties as Record<string, unknown> | null;

                    return (
                      <tr
                        key={payment.id}
                        className="border-b last:border-0"
                      >
                        <td className="py-3 px-2">
                          {(tenant?.full_name as string) || (tenant?.email as string) || "N/A"}
                        </td>
                        <td className="py-3 px-2 text-muted-foreground">
                          {(property?.name as string) || "N/A"} - Unit{" "}
                          {(unit?.unit_number as string) || "N/A"}
                        </td>
                        <td className="py-3 px-2">
                          {new Date(payment.due_date).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-2 font-medium">
                          ${Number(payment.amount).toLocaleString()}
                        </td>
                        <td className="py-3 px-2">
                          <Badge
                            variant={
                              payment.status === "paid"
                                ? "default"
                                : payment.status === "overdue"
                                  ? "destructive"
                                  : "secondary"
                            }
                          >
                            {payment.status}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
