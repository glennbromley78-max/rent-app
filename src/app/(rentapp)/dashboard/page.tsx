import { requireAuth } from "@/lib/auth/session";
import {
  getTenantLeases,
  getTenantPayments,
  getOpenMaintenanceRequests,
  getUnreadNotificationCount,
} from "@/lib/db/queries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  CreditCard,
  CalendarDays,
  Wrench,
  AlertCircle,
  CheckCircle2,
  Clock,
} from "lucide-react";

export default async function TenantDashboard() {
  const user = await requireAuth();

  // Fetch tenant data
  const leases = await getTenantLeases(user.id);
  const recentPayments = await getTenantPayments(user.id, 5);
  const maintenanceRequests = await getOpenMaintenanceRequests(user.id);
  const maintenanceCount = maintenanceRequests.length;
  const unreadCount = await getUnreadNotificationCount(user.id);

  const activeLease = leases?.[0];
  const nextPayment = recentPayments?.find((p) => p.status === "pending");

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome back, {user.email}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Next Payment
            </CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {nextPayment
                ? `$${Number(nextPayment.amount).toLocaleString()}`
                : "--"}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {nextPayment
                ? `Due ${new Date(nextPayment.dueDate).toLocaleDateString()}`
                : "No pending payments"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Lease Status
            </CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {activeLease ? (
                <Badge variant="default" className="text-sm">
                  Active
                </Badge>
              ) : (
                <Badge variant="secondary" className="text-sm">
                  No Lease
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {activeLease
                ? `Expires ${new Date(activeLease.endDate).toLocaleDateString()}`
                : "Contact your landlord"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Open Requests
            </CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{maintenanceCount || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Maintenance requests pending
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Notifications
            </CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{unreadCount || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Unread alerts</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Payments */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recent Payments</CardTitle>
          </CardHeader>
          <CardContent>
            {!recentPayments || recentPayments.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                No payment history yet
              </p>
            ) : (
              <div className="space-y-3">
                {recentPayments.map((payment) => (
                  <div
                    key={payment.id}
                    className="flex items-center justify-between py-2 border-b last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      {payment.status === "paid" ? (
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                      ) : payment.status === "overdue" ? (
                        <AlertCircle className="h-4 w-4 text-red-500" />
                      ) : (
                        <Clock className="h-4 w-4 text-yellow-500" />
                      )}
                      <div>
                        <p className="text-sm font-medium">
                          ${Number(payment.amount).toLocaleString()}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(payment.dueDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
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
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Maintenance Requests */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Open Maintenance Requests</CardTitle>
          </CardHeader>
          <CardContent>
            {!maintenanceRequests || maintenanceRequests.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                No open maintenance requests
              </p>
            ) : (
              <div className="space-y-3">
                {maintenanceRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex items-center justify-between py-2 border-b last:border-0"
                  >
                    <div>
                      <p className="text-sm font-medium">{req.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(req.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          req.priority === "high" || req.priority === "emergency"
                            ? "destructive"
                            : "secondary"
                        }
                      >
                        {req.priority}
                      </Badge>
                      <Badge variant="outline">{req.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
