import Stripe from "stripe";

export interface StripeConfig {
  apiKey: string;
  webhookSecret?: string;
}

export interface CreateCheckoutSessionInput {
  customerId?: string;
  customerEmail?: string;
  priceId: string;
  successUrl: string;
  cancelUrl: string;
  metadata?: Record<string, string>;
}

export interface CreateSubscriptionInput {
  customerId: string;
  priceId: string;
  paymentMethodId: string;
  metadata?: Record<string, string>;
}

export class StripeService {
  private stripe: Stripe;

  constructor(config: StripeConfig) {
    this.stripe = new Stripe(config.apiKey);
  }

  /**
   * Create a checkout session for one-time payment
   */
  async createCheckoutSession(input: CreateCheckoutSessionInput): Promise<Stripe.Checkout.Session> {
    const session = await this.stripe.checkout.sessions.create({
      customer: input.customerId,
      customer_email: input.customerEmail,
      payment_method_types: ["card"],
      line_items: [
        {
          price: input.priceId,
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: input.successUrl,
      cancel_url: input.cancelUrl,
      metadata: input.metadata,
    });

    return session;
  }

  /**
   * Create a subscription
   */
  async createSubscription(input: CreateSubscriptionInput): Promise<Stripe.Subscription> {
    const subscription = await this.stripe.subscriptions.create({
      customer: input.customerId,
      items: [
        {
          price: input.priceId,
        },
      ],
      payment_behavior: "default_incomplete",
      payment_settings: {
        payment_method_types: ["card"],
        save_default_payment_method: "on_subscription",
      },
      expand: ["latest_invoice.payment_intent"],
      metadata: input.metadata,
    });

    return subscription;
  }

  /**
   * Cancel a subscription
   */
  async cancelSubscription(subscriptionId: string, cancelAtPeriodEnd: boolean = true): Promise<Stripe.Subscription> {
    if (cancelAtPeriodEnd) {
      return await this.stripe.subscriptions.update(subscriptionId, {
        cancel_at_period_end: true,
      });
    } else {
      return await this.stripe.subscriptions.cancel(subscriptionId);
    }
  }

  /**
   * Update subscription
   */
  async updateSubscription(
    subscriptionId: string,
    priceId: string,
  ): Promise<Stripe.Subscription> {
    const subscription = await this.stripe.subscriptions.retrieve(subscriptionId);

    return await this.stripe.subscriptions.update(subscriptionId, {
      items: [
        {
          id: subscription.items.data[0].id,
          price: priceId,
        },
      ],
    });
  }

  /**
   * Create or get customer
   */
  async getOrCreateCustomer(email: string, name?: string): Promise<Stripe.Customer> {
    const customers = await this.stripe.customers.list({ email, limit: 1 });

    if (customers.data.length > 0) {
      return customers.data[0];
    }

    return await this.stripe.customers.create({
      email,
      name,
    });
  }

  /**
   * Create a price
   */
  async createPrice(
    amount: number,
    currency: string = "usd",
    interval: "month" | "year" = "month",
    productId?: string,
  ): Promise<Stripe.Price> {
    const price = await this.stripe.prices.create({
      unit_amount: amount * 100, // Stripe uses cents
      currency,
      recurring: { interval },
      product: productId || "prod_default",
    });

    return price;
  }

  /**
   * Verify webhook signature
   */
  verifyWebhookSignature(payload: string, signature: string): Stripe.Event {
    if (!this.stripe.webhookSecret) {
      throw new Error("Webhook secret not configured");
    }

    return this.stripe.webhooks.constructEvent(payload, signature, this.stripe.webhookSecret);
  }

  /**
   * Handle webhook event
   */
  async handleWebhook(event: Stripe.Event): Promise<void> {
    switch (event.type) {
      case "checkout.session.completed":
        await this.handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        break;
      case "customer.subscription.created":
        await this.handleSubscriptionCreated(event.data.object as Stripe.Subscription);
        break;
      case "customer.subscription.updated":
        await this.handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
        break;
      case "customer.subscription.deleted":
        await this.handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;
      case "invoice.payment_succeeded":
        await this.handleInvoicePaymentSucceeded(event.data.object as Stripe.Invoice);
        break;
      case "invoice.payment_failed":
        await this.handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
        break;
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }
  }

  private async handleCheckoutCompleted(session: Stripe.Checkout.Session): Promise<void> {
    // TODO: Update database with payment success
    console.log("Checkout completed:", session.id);
  }

  private async handleSubscriptionCreated(subscription: Stripe.Subscription): Promise<void> {
    // TODO: Create subscription in database
    console.log("Subscription created:", subscription.id);
  }

  private async handleSubscriptionUpdated(subscription: Stripe.Subscription): Promise<void> {
    // TODO: Update subscription in database
    console.log("Subscription updated:", subscription.id);
  }

  private async handleSubscriptionDeleted(subscription: Stripe.Subscription): Promise<void> {
    // TODO: Cancel subscription in database
    console.log("Subscription deleted:", subscription.id);
  }

  private async handleInvoicePaymentSucceeded(invoice: Stripe.Invoice): Promise<void> {
    // TODO: Add credits to user account
    console.log("Invoice payment succeeded:", invoice.id);
  }

  private async handleInvoicePaymentFailed(invoice: Stripe.Invoice): Promise<void> {
    // TODO: Handle payment failure, send notification
    console.log("Invoice payment failed:", invoice.id);
  }
}
