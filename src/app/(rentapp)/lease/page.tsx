import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { leases } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, CalendarDays, Building2, DollarSign } from "lucide-react";

export default async function LeasePage() {
  const user = await requireAuth();

  const leaseList = await db.query.leases.findMany({
    where: eq(leases.tenantId, user.id),
    orderBy: [desc(leases.startDate)],
    with: {
      unit: {
        with: {
          property: true,
        },
      },
    },
  });

  const activeLease = leaseList.find((l) => l.status === "active");

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Lease Details</h1>
        <p className="text-muted-foreground mt-1">
          View your lease information
        </p>
      </div>

      {!activeLease ? (
        <Card className="text-center py-12">
          <CardContent>
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">No Active Lease</h3>
            <p className="text-muted-foreground">
              Contact your landlord about setting up a lease
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Lease Overview */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Lease Overview</CardTitle>
                <Badge>{activeLease.status}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b">
                <Building2 className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Property</p>
                  <p className="text-sm text-muted-foreground">
                    {activeLease.unit?.property?.name || "N/A"}
                    {" - Unit "}
                    {activeLease.unit?.unitNumber || "N/A"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 pb-3 border-b">
                <CalendarDays className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Lease Term</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(activeLease.startDate).toLocaleDateString()} -{" "}
                    {new Date(activeLease.endDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <DollarSign className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Monthly Rent</p>
                  <p className="text-2xl font-bold">
                    ${Number(activeLease.monthlyRent).toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Additional Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Additional Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Security Deposit
                  </p>
                  <p className="font-medium">
                    ${Number(activeLease.securityDeposit).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Bedrooms</p>
                  <p className="font-medium">
                    {activeLease.unit?.bedrooms || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Bathrooms</p>
                  <p className="font-medium">
                    {activeLease.unit?.bathrooms || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Square Feet</p>
                  <p className="font-medium">
                    {activeLease.unit?.squareFeet
                      ? `${activeLease.unit.squareFeet} sq ft`
                      : "N/A"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Past Leases */}
          {leaseList.length > 1 && (
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg">Lease History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {leaseList
                    .filter((l) => l.status !== "active")
                    .map((lease) => (
                      <div
                        key={lease.id}
                        className="flex items-center justify-between py-2 border-b last:border-0"
                      >
                        <div>
                          <p className="text-sm font-medium">
                            ${Number(lease.monthlyRent).toLocaleString()}/mo
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(lease.startDate).toLocaleDateString()} -{" "}
                            {new Date(lease.endDate).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge variant="secondary">{lease.status}</Badge>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
