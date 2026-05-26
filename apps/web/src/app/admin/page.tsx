import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/components/card";
import { Users, DollarSign, Video, AlertCircle } from "lucide-react";

export default function AdminDashboard() {
  // TODO: Fetch from API
  const stats = {
    totalUsers: 1234,
    activeSubscriptions: 456,
    monthlyRevenue: 13240,
    totalRenders: 7890,
    failedJobs: 23,
  };

  const recentUsers = [
    { id: "1", name: "John Doe", email: "john@example.com", plan: "Pro", joined: "May 26, 2026" },
    { id: "2", name: "Jane Smith", email: "jane@example.com", plan: "Starter", joined: "May 25, 2026" },
    { id: "3", name: "Bob Johnson", email: "bob@example.com", plan: "Enterprise", joined: "May 24, 2026" },
  ];

  const failedJobs = [
    { id: "1", type: "transcription", userId: "user123", error: "Audio extraction failed", time: "2 hours ago" },
    { id: "2", type: "render", userId: "user456", error: "FFmpeg error", time: "5 hours ago" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-muted-foreground">Monitor and manage your platform</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
            <p className="text-xs text-muted-foreground">+12% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeSubscriptions}</div>
            <p className="text-xs text-muted-foreground">+8% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.monthlyRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">+15% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Renders</CardTitle>
            <Video className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalRenders}</div>
            <p className="text-xs text-muted-foreground">+20% from last month</p>
          </CardContent>
        </Card>
      </div>

      {/* Failed Jobs Alert */}
      {stats.failedJobs > 0 && (
        <Card className="border-red-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-500">
              <AlertCircle className="h-5 w-5" />
              Failed Jobs
            </CardTitle>
            <CardDescription>{stats.failedJobs} jobs failed recently</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {failedJobs.map((job) => (
                <div key={job.id} className="flex items-start justify-between p-3 bg-red-50 dark:bg-red-950 rounded-lg">
                  <div>
                    <p className="font-medium">{job.type}</p>
                    <p className="text-sm text-muted-foreground">{job.error}</p>
                    <p className="text-xs text-muted-foreground">User: {job.userId}</p>
                  </div>
                  <p className="text-xs text-muted-foreground">{job.time}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Users */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Users</CardTitle>
          <CardDescription>New users who joined recently</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentUsers.map((user) => (
              <div key={user.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium">{user.name}</p>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">{user.plan}</p>
                  <p className="text-xs text-muted-foreground">{user.joined}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
