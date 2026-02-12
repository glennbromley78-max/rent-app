import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { leases } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertCircle, Clock, DollarSign } from "lucide-react";

export default async function LandlordPaymentsPage() {
  const user = await requireAuth();

  // Get all leases for this landlord with payments, tenants, and property info
  const landlordLeases = await db.query.leases.findMany({
    where: eq(leases.landlordId, user.id),
    with: {
      payments: {
        with: {
          tenant: true,
        },
      },
      unit: {
        with: {
          property: true,
        },
      },
    },
  });

  // Flatten payments with their associated lease/unit/property info
  const allPayments = landlordLeases.flatMap((lease) =>
    lease.payments.map((payment) => ({
      ...payment,
      lease,
      unit: lease.unit,
      property: lease.unit?.property,
    }))
  );

  // Sort by due date descending
  allPayments.sort(
    (a, b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime()
  );

  const totalCollected =
    allPayments
      .filter((p) => p.status === "paid")
      .reduce((sum, p) => sum + Number(p.amount), 0) || 0;

  const totalPending =
    allPayments
      .filter((p) => p.status === "pending")
      .reduce((sum, p) => sum + Number(p.amount), 0) || 0;

  const totalOverdue =
    allPayments
      .filter((p) => p.status === "overdue")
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
          {allPayments.length === 0 ? (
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
                  {allPayments.map((payment) => (
                    <tr
                      key={payment.id}
                      className="border-b last:border-0"
                    >
                      <td className="py-3 px-2">
                        {payment.tenant?.fullName || payment.tenant?.email || "N/A"}
                      </td>
                      <td className="py-3 px-2 text-muted-foreground">
                        {payment.property?.name || "N/A"} - Unit{" "}
                        {payment.unit?.unitNumber || "N/A"}
                      </td>
                      <td className="py-3 px-2">
                        {new Date(payment.dueDate).toLocaleDateString()}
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
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
