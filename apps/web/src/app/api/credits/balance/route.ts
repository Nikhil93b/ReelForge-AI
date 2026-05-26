import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth/config";
import { client } from "@/db/client";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // Get user's subscription
    const subscription = await client.subscription.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    const plan = subscription?.plan || "starter";

    // Calculate credits
    const creditLedger = await client.creditLedger.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    const monthlyAllocation = plan === "enterprise" ? -1 : (plan === "pro" ? 100 : 5);

    let balance = 0;
    if (plan !== "enterprise") {
      balance = creditLedger.reduce((acc, tx) => acc + tx.amount, 0);
    }

    const balanceData = {
      userId,
      balance: plan === "enterprise" ? -1 : balance,
      monthlyAllocation,
      plan,
      isUnlimited: plan === "enterprise",
    };

    return NextResponse.json(balanceData);
  } catch (error) {
    console.error("Error fetching credit balance:", error);
    return NextResponse.json({ error: "Failed to fetch credit balance" }, { status: 500 });
  }
}
