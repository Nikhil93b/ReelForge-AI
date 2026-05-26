import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/components/card";
import { TrendingUp, Users, Video, DollarSign, Clock, Activity } from "lucide-react";

export default function AnalyticsPage() {
  // TODO: Fetch from API
  const metrics = {
    totalRevenue: 158880,
    monthlyRevenue: 13240,
    totalUsers: 1234,
    activeUsers: 789,
    totalRenders: 7890,
    averageRenderTime: 4.5, // minutes
    conversionRate: 12.5, // percentage
    churnRate: 2.3, // percentage
  };

  const monthlyData = [
    { month: "Jan", revenue: 8500, users: 980, renders: 5200 },
    { month: "Feb", revenue: 9200, users: 1050, renders: 5800 },
    { month: "Mar", revenue: 10100, users: 1120, renders: 6400 },
    { month: "Apr", revenue: 11800, users: 1180, renders: 7100 },
    { month: "May", revenue: 13240, users: 1234, renders: 7890 },
  ];

  const topFeatures = [
    { feature: "Smart Cropping", usage: 6543 },
    { feature: "Beat Detection", usage: 5432 },
    { feature: "Scene Detection", usage: 4876 },
    { feature: "Subtitle Generation", usage: 4321 },
    { feature: "Face Tracking", usage: 3876 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground">Track your platform performance and metrics</p>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${metrics.totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">+18% from last quarter</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${metrics.monthlyRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">+12% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.activeUsers}</div>
            <p className="text-xs text-muted-foreground">{((metrics.activeUsers / metrics.totalUsers) * 100).toFixed(1)}% of total users</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Renders</CardTitle>
            <Video className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalRenders}</div>
            <p className="text-xs text-muted-foreground">+20% from last month</p>
          </CardContent>
        </Card>
      </div>

      {/* Additional Metrics */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Render Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.averageRenderTime}m</div>
            <p className="text-xs text-muted-foreground">Per minute of video</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.conversionRate}%</div>
            <p className="text-xs text-muted-foreground">Free to paid</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Churn Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.churnRate}%</div>
            <p className="text-xs text-muted-foreground">Monthly churn</p>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Trends */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Trends</CardTitle>
          <CardDescription>Revenue, users, and renders over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {monthlyData.map((data) => (
              <div key={data.month} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <p className="font-medium">{data.month}</p>
                </div>
                <div className="flex items-center gap-8">
                  <div className="text-center">
                    <p className="text-sm font-medium">${data.revenue.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">Revenue</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium">{data.users}</p>
                    <p className="text-xs text-muted-foreground">Users</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium">{data.renders}</p>
                    <p className="text-xs text-muted-foreground">Renders</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Top Features */}
      <Card>
        <CardHeader>
          <CardTitle>Most Used Features</CardTitle>
          <CardDescription>Feature usage statistics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {topFeatures.map((item, index) => (
              <div key={item.feature} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="font-semibold text-primary text-sm">{index + 1}</span>
                  </div>
                  <p className="font-medium">{item.feature}</p>
                </div>
                <p className="text-sm font-medium">{item.usage.toLocaleString()} uses</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
