/* eslint-disable @typescript-eslint/no-explicit-any */
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import Stripe from "stripe";

import { db } from "@/db";
import { usersTable } from "@/db/schema";

export const POST = async (request: Request) => {
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) {
    console.error("Error: Variáveis de ambiente do Stripe não configuradas.");
    throw new Error("Stripe secret key not found");
  }

  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    console.error("Error: Assinatura do Stripe ausente no cabeçalho.");
    throw new Error("Stripe signature not found");
  }

  const text = await request.text();
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: "2024-10-28.acacia",
  });

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      text,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err: any) {
    console.error(err.message);
    return new NextResponse(`Webhook Error: ${err.message}`, { status: 400 });
  }

  switch (event.type) {
    case "invoice.paid": {
      if (!event.data.object.id) {
        throw new Error();
      }

      const invoice = event.data.object as any;
      console.log(invoice);
      const { customer } = invoice;
      const { subscription_details } = invoice.parent;
      const { subscription } = invoice.parent.subscription_details;
      console.log(
        "Subscription Details: ",
        subscription_details,
        "Subscription: ",
        subscription,
        "Customer: ",
        customer
      );
      const userId = subscription_details?.metadata?.userId;
      if (!userId) {
        console.error("userId não foi encontrado nos metadados");
        throw new Error("userId not found");
      }

      if (!subscription) {
        throw new Error("Subscription not found");
      }

      const stripeSubscriptionId = String(subscription);
      const stripeCustomerId = String(customer);

      try {
        await db
          .update(usersTable)
          .set({
            stripeCustomerId,
            stripeSubscriptionId,
            plan: "essential",
          })
          .where(eq(usersTable.id, userId));
      } catch (err) {
        console.error("Erro ao atualizar dados do usuário", err);
      }
      break;
    }
    case "customer.subscription.deleted": {
      if (!event.data.object.id) {
        throw new Error();
      }
      const subscription = await stripe.subscriptions.retrieve(
        event.data.object.id
      );
      if (!subscription) {
        throw new Error();
      }
      const userId = subscription.metadata.userId;
      if (!userId) {
        console.error("userId não foi encontrado nos metadados");
        throw new Error("userId not found");
      }
      try {
        await db
          .update(usersTable)
          .set({
            stripeSubscriptionId: null,
            stripeCustomerId: null,
            plan: null,
          })
          .where(eq(usersTable.id, userId));
      } catch (error) {
        console.error("Erro ao cancelar plano do usuário", error);
      }
    }
  }
  return NextResponse.json({
    received: true,
  });
};
