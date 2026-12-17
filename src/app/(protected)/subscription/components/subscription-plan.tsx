"use client";

import { loadStripe } from "@stripe/stripe-js";
import { CircleCheck, Loader2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAction } from "next-safe-action/hooks";

import { createStripeCheckout } from "@/actions/create-stripe-checkout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const benefits = [
  "Cadastro de até 3 médicos",
  "Agendamentos ilimitados",
  "Métricas básicas",
  "Cadastro de pacientes",
  "Confirmação manual",
  "Suporte via e-mail",
];

export interface PlanCardProps {
  active: boolean;
  userEmail: string;
}

export function SubscriptionPlan({ active, userEmail }: PlanCardProps) {
  const router = useRouter();
  const createStripeCheckoutAction = useAction(createStripeCheckout, {
    onSuccess: async ({ data }) => {
      if (!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) {
        throw new Error("Stripe publishable key not found");
      }
      const stripe = await loadStripe(
        process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
      );

      if (!stripe) {
        throw new Error("Stripe not found");
      }

      if (!data?.sessionId) {
        throw new Error("Session ID not found");
      }

      await stripe.redirectToCheckout({
        sessionId: data?.sessionId,
      });
    },
  });

  const handleSubscribeClick = () => {
    createStripeCheckoutAction.execute();
  };

  const handleManagePlanClick = () => {
    router.push(
      `${process.env.NEXT_PUBLIC_STRIPE_CUSTOMER_PORTAL_URL}?prefilled_email=${userEmail}`
    );
  };

  return (
    <Card className="border-border w-full max-w-78 gap-0 rounded-xl border py-0 shadow-sm ring-0">
      <CardHeader className="block px-6 pt-5">
        <div className="flex min-h-8 items-center justify-between">
          <CardTitle>
            <h2 className="text-2xl leading-8 font-semibold tracking-tight">
              Essential
            </h2>
          </CardTitle>
          {active && (
            <Badge variant="secondary" className="h-7 px-3 text-sm">
              Atual
            </Badge>
          )}
        </div>
        <CardDescription className="mt-3 max-w-60 text-sm leading-4.5">
          Para profissionais autônomos ou pequenas clínicas
        </CardDescription>
        <p className="mt-5 flex items-center gap-1.5">
          <strong className="text-[28px] leading-9 font-semibold tracking-tight">
            R$59
          </strong>
          <span className="text-muted-foreground text-base">/ mês</span>
        </p>
      </CardHeader>
      <CardContent className="px-6 pt-6">
        <Separator />
        <ul
          className="my-6 flex flex-col gap-4"
          aria-label="Benefícios do plano Essential"
        >
          {benefits.map((benefit) => (
            <li
              key={benefit}
              className="flex items-center gap-2 text-sm leading-5 font-medium"
            >
              <CircleCheck
                aria-hidden="true"
                className="size-4.25 shrink-0 text-green-500"
                strokeWidth={1.75}
              />
              {benefit}
            </li>
          ))}
        </ul>
        <Separator />
      </CardContent>
      <CardFooter className="bg-card border-0 px-6 pt-6 pb-5">
        <Button
          type="button"
          variant="outline"
          className="h-10 w-full cursor-pointer rounded-lg text-base shadow-none"
          onClick={active ? handleManagePlanClick : handleSubscribeClick}
        >
          {createStripeCheckoutAction.isExecuting && (
            <Loader2Icon className="mr-1 h-4 w-4 animate-spin" />
          )}
          {active ? "Gerenciar assinatura" : "Fazer assinatura"}
        </Button>
      </CardFooter>
    </Card>
  );
}
