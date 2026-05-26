import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/components/card";
import { Button } from "@/ui/components/button";
import { Badge } from "@/ui/components/badge";
import { CreditCard, TrendingUp, Settings, History } from "lucide-react";
import Link from "next/link";

export default function BillingPage() {
  // TODO: Fetch from API
  const currentPlan = {
    name: "Pro",
    status: "active",
    creditsRemaining: 75,
    creditsTotal: 100,
    monthlyPrice: 29,
    renewalDate: "June 26, 2026",
  };

  const plans = [
    {
      name: "Starter",
      price: 0,
      credits: 5,
      quality: "720p",
      features: [
        "5 credits per month",
        "720p exports",
        "Basic AI features",
        "Email support",
      ],
      popular: false,
    },
    {
      name: "Pro",
      price: 29,
      credits: 100,
      quality: "1080p",
      features: [
        "100 credits per month",
        "1080p exports",
        "All AI features",
        "Priority support",
        "Beat detection",
        "Scene detection",
        "Smart cropping",
      ],
      popular: true,
    },
    {
      name: "Enterprise",
      price: 99,
      credits: -1, // Unlimited
      quality: "4K",
      features: [
        "Unlimited credits",
        "4K exports",
        "All AI features",
        "Dedicated support",
        "Custom branding",
        "API access",
        "Team collaboration",
        "Priority rendering",
      ],
      popular: false,
    },
  ];

  const paymentHistory = [
    {
      id: "1",
      date: "May 26, 2026",
      amount: 29,
      status: "paid",
      description: "Pro Plan - Monthly",
    },
    {
      id: "2",
      date: "April 26, 2026",
      amount: 29,
      status: "paid",
      description: "Pro Plan - Monthly",
    },
    {
      id: "3",
      date: "March 26, 2026",
      amount: 29,
      status: "paid",
      description: "Pro Plan - Monthly",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Billing</h1>
        <p className="text-muted-foreground">Manage your subscription and payment methods</p>
      </div>

      {/* Current Plan */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Current Plan</CardTitle>
              <CardDescription>Your active subscription</CardDescription>
            </div>
            <Badge variant="default" className="bg-green-500">
              {currentPlan.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CreditCard className="h-4 w-4" />
                <span>Plan</span>
              </div>
              <p className="text-2xl font-bold">{currentPlan.name}</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <TrendingUp className="h-4 w-4" />
                <span>Credits</span>
              </div>
              <p className="text-2xl font-bold">
                {currentPlan.creditsRemaining}/{currentPlan.creditsTotal}
              </p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Settings className="h-4 w-4" />
                <span>Monthly Price</span>
              </div>
              <p className="text-2xl font-bold">${currentPlan.monthlyPrice}</p>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t">
            <p className="text-sm text-muted-foreground">
              Next billing date: {currentPlan.renewalDate}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Available Plans */}
      <div>
        <h2 className="text-2xl font-bold mb-4">Available Plans</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              className={`relative ${
                plan.popular ? "border-primary border-2" : ""
              }`}
            >
              {plan.popular && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                  Popular
                </Badge>
              )}
              <CardHeader>
                <CardTitle>{plan.name}</CardTitle>
                <CardDescription>
                  {plan.credits === -1 ? "Unlimited" : `${plan.credits} credits`} per month
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <span className="text-4xl font-bold">${plan.price}</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
                <ul className="space-y-2">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm">
                      <span className="text-green-500 mt-0.5">✓</span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  className="w-full"
                  variant={plan.name === currentPlan.name ? "outline" : "default"}
                  disabled={plan.name === currentPlan.name}
                >
                  {plan.name === currentPlan.name ? "Current Plan" : "Upgrade"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Payment History */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Payment History</CardTitle>
              <CardDescription>Your recent payments</CardDescription>
            </div>
            <Link href="/dashboard/billing/history">
              <Button variant="outline" size="sm">
                <History className="h-4 w-4 mr-2" />
                View All
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {paymentHistory.map((payment) => (
              <div
                key={payment.id}
                className="flex items-center justify-between py-3 border-b last:border-0"
              >
                <div>
                  <p className="font-medium">{payment.description}</p>
                  <p className="text-sm text-muted-foreground">{payment.date}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold">${payment.amount}</p>
                  <Badge variant="outline" className="text-green-500">
                    {payment.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Billing Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Billing Settings</CardTitle>
          <CardDescription>Manage your payment methods and billing information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button variant="outline">
            <CreditCard className="h-4 w-4 mr-2" />
            Update Payment Method
          </Button>
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Billing Information
          </Button>
          <Button variant="destructive" className="mt-4">
            Cancel Subscription
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
