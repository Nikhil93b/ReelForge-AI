import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/components/card";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { Badge } from "@/ui/components/badge";
import { Search, MoreVertical, Ban, CreditCard } from "lucide-react";

export default function UsersPage() {
  // TODO: Fetch from API
  const users = [
    {
      id: "1",
      name: "John Doe",
      email: "john@example.com",
      plan: "Pro",
      status: "active",
      credits: 75,
      joined: "May 26, 2026",
      lastActive: "2 hours ago",
    },
    {
      id: "2",
      name: "Jane Smith",
      email: "jane@example.com",
      plan: "Starter",
      status: "active",
      credits: 3,
      joined: "May 25, 2026",
      lastActive: "1 day ago",
    },
    {
      id: "3",
      name: "Bob Johnson",
      email: "bob@example.com",
      plan: "Enterprise",
      status: "active",
      credits: -1, // unlimited
      joined: "May 24, 2026",
      lastActive: "5 hours ago",
    },
    {
      id: "4",
      name: "Alice Brown",
      email: "alice@example.com",
      plan: "Pro",
      status: "past_due",
      credits: 0,
      joined: "May 20, 2026",
      lastActive: "3 days ago",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Users</h1>
          <p className="text-muted-foreground">Manage user accounts and subscriptions</p>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search users by name or email..." className="pl-10" />
            </div>
            <Button variant="outline">Filter by Plan</Button>
            <Button variant="outline">Filter by Status</Button>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Users</CardTitle>
          <CardDescription>{users.length} users total</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {users.map((user) => (
              <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="font-semibold text-primary">
                        {user.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium">{user.name}</p>
                      <p className="text-sm text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <p className="text-sm font-medium">{user.plan}</p>
                    <Badge
                      variant={user.status === "active" ? "default" : "destructive"}
                      className={user.status === "active" ? "bg-green-500" : ""}
                    >
                      {user.status}
                    </Badge>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium">
                      {user.credits === -1 ? "Unlimited" : `${user.credits} credits`}
                    </p>
                    <p className="text-xs text-muted-foreground">Balance</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm">{user.joined}</p>
                    <p className="text-xs text-muted-foreground">Joined</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm">{user.lastActive}</p>
                    <p className="text-xs text-muted-foreground">Last Active</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <CreditCard className="h-4 w-4 mr-2" />
                      Credits
                    </Button>
                    <Button variant="outline" size="sm">
                      View
                    </Button>
                    <Button variant="destructive" size="sm">
                      <Ban className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
