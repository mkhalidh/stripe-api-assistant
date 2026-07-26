import type { IndexedResource } from "./types";

// Mirrors backend/scripts/build_chunks.py PATH_PREFIXES — keep in sync.
export const INDEXED_RESOURCES: IndexedResource[] = [
  { label: "Payment Intents", pathPrefix: "/v1/payment_intents", starterQuestion: "How do I create a payment intent?" },
  { label: "Charges", pathPrefix: "/v1/charges", starterQuestion: "How do I create a charge?" },
  { label: "Refunds", pathPrefix: "/v1/refunds", starterQuestion: "How do I refund a payment?" },
  { label: "Payment Methods", pathPrefix: "/v1/payment_methods", starterQuestion: "How do I attach a payment method to a customer?" },
  { label: "Customers", pathPrefix: "/v1/customers", starterQuestion: "What fields does the customer object have?" },
  { label: "Subscriptions", pathPrefix: "/v1/subscriptions", starterQuestion: "How do I cancel a subscription?" },
  { label: "Subscription Items", pathPrefix: "/v1/subscription_items", starterQuestion: "How do I add an item to a subscription?" },
  { label: "Subscription Schedules", pathPrefix: "/v1/subscription_schedules", starterQuestion: "How do I create a subscription schedule?" },
];
