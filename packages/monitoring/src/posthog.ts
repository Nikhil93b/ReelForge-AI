import PostHog from "posthog-node";

export interface PostHogConfig {
  apiKey: string;
  host?: string;
}

export class PostHogService {
  private client: PostHog;

  constructor(config: PostHogConfig) {
    this.client = new PostHog(config.apiKey, {
      host: config.host || "https://app.posthog.com",
    });
  }

  /**
   * Track an event
   */
  track(
    distinctId: string,
    event: string,
    properties?: Record<string, any>,
  ): void {
    this.client.capture({
      distinctId,
      event,
      properties,
    });
  }

  /**
   * Identify a user
   */
  identify(
    distinctId: string,
    properties?: Record<string, any>,
  ): void {
    this.client.identify({
      distinctId,
      properties,
    });
  }

  /**
   * Alias user IDs
   */
  alias(distinctId: string, alias: string): void {
    this.client.alias({
      distinctId,
      alias,
    });
  }

  /**
   * Set user properties
   */
  setUserProperties(
    distinctId: string,
    properties: Record<string, any>,
  ): void {
    this.client.identify({
      distinctId,
      properties,
    });
  }

  /**
   * Track page view
   */
  trackPageView(
    distinctId: string,
    url: string,
    properties?: Record<string, any>,
  ): void {
    this.client.capture({
      distinctId,
      event: "$pageview",
      properties: {
        $current_url: url,
        ...properties,
      },
    });
  }

  /**
   * Track file upload
   */
  trackUpload(
    distinctId: string,
    properties: {
      fileSize: number;
      fileType: string;
      duration?: number;
    },
  ): void {
    this.track(distinctId, "file_uploaded", properties);
  }

  /**
   * Track render job
   */
  trackRender(
    distinctId: string,
    properties: {
      duration: number;
      quality: string;
      features: string[];
      success: boolean;
      renderTime: number;
    },
  ): void {
    this.track(distinctId, "render_completed", properties);
  }

  /**
   * Track subscription event
   */
  trackSubscription(
    distinctId: string,
    event: "subscribed" | "upgraded" | "downgraded" | "cancelled",
    properties: {
      plan: string;
      price: number;
    },
  ): void {
    this.track(distinctId, `subscription_${event}`, properties);
  }

  /**
   * Track conversion
   */
  trackConversion(
    distinctId: string,
    properties: {
      source: string;
      plan: string;
    },
  ): void {
    this.track(distinctId, "conversion", properties);
  }

  /**
   * Flush events
   */
  async flush(): Promise<void> {
    await this.client.flush();
  }

  /**
   * Shutdown client
   */
  async shutdown(): Promise<void> {
    await this.client.shutdown();
  }
}
