import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth/config";
import { client } from "@/db/client";
import { PLANS } from "@reelforge/subscription";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();

    const { amount, paymentMethod } = body;

    if (!amount || amount <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    if (!paymentMethod || !["stripe", "razorpay"].includes(paymentMethod)) {
      return NextResponse.json({ error: "Invalid payment method" }, { status: 400 });
    }

    // TODO: Integrate with payment gateway (Stripe/Razorpay)
    // For now, we'll simulate the purchase

    // Calculate credits based on amount
    // $1 = 10 credits
    const credits = amount * 10;

    // Create credit transaction
    const transaction = await client.creditLedger.create({
      data: {
        userId,
        amount: credits,
        type: "purchase",
        description: `Purchased ${credits} credits`,
        metadata: {
          paymentMethod,
          amount,
        },
      },
    });

    return NextResponse.json({
      success: true,
      transaction,
      credits,
      message: `Successfully purchased ${credits} credits`,
    });
  } catch (error) {
    console.error("Error purchasing credits:", error);
    return NextResponse.json({ error: "Failed to purchase credits" }, { status: 500 });
  }
}
