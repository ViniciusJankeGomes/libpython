import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { Subscription, SubscriptionStatus } from './entities/subscription.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class SubscriptionsService {
  private stripe: Stripe;

  constructor(
    @InjectRepository(Subscription)
    private subscriptionsRepository: Repository<Subscription>,
    private configService: ConfigService,
    private usersService: UsersService,
  ) {
    this.stripe = new Stripe(this.configService.get('STRIPE_SECRET_KEY'), {
      apiVersion: '2023-10-16',
    });
  }

  async createCheckoutSession(userId: string) {
    const user = await this.usersService.findById(userId);

    // Check if user already has a Stripe customer
    let customerId = user.subscription?.stripeCustomerId;

    if (!customerId) {
      const customer = await this.stripe.customers.create({
        email: user.email,
        metadata: {
          userId: user.id,
        },
      });
      customerId = customer.id;

      // Create subscription record
      await this.subscriptionsRepository.save({
        userId: user.id,
        stripeCustomerId: customerId,
        status: SubscriptionStatus.INCOMPLETE,
      });
    }

    // Create checkout session
    const session = await this.stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: this.configService.get('PRICE_ID_BR'),
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${this.configService.get('FRONTEND_URL')}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${this.configService.get('FRONTEND_URL')}/subscription/cancel`,
      metadata: {
        userId: user.id,
      },
    });

    return {
      sessionId: session.id,
      url: session.url,
    };
  }

  async handleWebhook(signature: string, payload: Buffer) {
    const webhookSecret = this.configService.get('STRIPE_WEBHOOK_SECRET');

    let event: Stripe.Event;

    try {
      event = this.stripe.webhooks.constructEvent(payload, signature, webhookSecret);
    } catch (err) {
      throw new Error(`Webhook signature verification failed: ${err.message}`);
    }

    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
        await this.handleSubscriptionUpdate(event.data.object as Stripe.Subscription);
        break;
      case 'customer.subscription.deleted':
        await this.handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;
      case 'invoice.payment_succeeded':
        await this.handleInvoicePaymentSucceeded(event.data.object as Stripe.Invoice);
        break;
      case 'invoice.payment_failed':
        await this.handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
        break;
    }

    return { received: true };
  }

  private async handleSubscriptionUpdate(subscription: Stripe.Subscription) {
    const customerId = subscription.customer as string;
    const existingSubscription = await this.subscriptionsRepository.findOne({
      where: { stripeCustomerId: customerId },
    });

    if (existingSubscription) {
      existingSubscription.stripeSubscriptionId = subscription.id;
      existingSubscription.status = subscription.status as SubscriptionStatus;
      existingSubscription.currentPeriodStart = new Date(subscription.current_period_start * 1000);
      existingSubscription.currentPeriodEnd = new Date(subscription.current_period_end * 1000);
      existingSubscription.cancelAtPeriodEnd = subscription.cancel_at_period_end;

      await this.subscriptionsRepository.save(existingSubscription);
    }
  }

  private async handleSubscriptionDeleted(subscription: Stripe.Subscription) {
    const customerId = subscription.customer as string;
    const existingSubscription = await this.subscriptionsRepository.findOne({
      where: { stripeCustomerId: customerId },
    });

    if (existingSubscription) {
      existingSubscription.status = SubscriptionStatus.CANCELED;
      existingSubscription.canceledAt = new Date();
      await this.subscriptionsRepository.save(existingSubscription);
    }
  }

  private async handleInvoicePaymentSucceeded(invoice: Stripe.Invoice) {
    const customerId = invoice.customer as string;
    const subscription = await this.subscriptionsRepository.findOne({
      where: { stripeCustomerId: customerId },
    });

    if (subscription) {
      subscription.status = SubscriptionStatus.ACTIVE;
      await this.subscriptionsRepository.save(subscription);
    }
  }

  private async handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
    const customerId = invoice.customer as string;
    const subscription = await this.subscriptionsRepository.findOne({
      where: { stripeCustomerId: customerId },
    });

    if (subscription) {
      subscription.status = SubscriptionStatus.PAST_DUE;
      await this.subscriptionsRepository.save(subscription);
    }
  }

  async hasActiveSubscription(userId: string): Promise<boolean> {
    const subscription = await this.subscriptionsRepository.findOne({
      where: { userId },
    });

    return subscription?.status === SubscriptionStatus.ACTIVE;
  }

  async getSubscription(userId: string): Promise<Subscription> {
    const subscription = await this.subscriptionsRepository.findOne({
      where: { userId },
    });

    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    return subscription;
  }

  async cancelSubscription(userId: string) {
    const subscription = await this.getSubscription(userId);

    if (subscription.stripeSubscriptionId) {
      await this.stripe.subscriptions.update(subscription.stripeSubscriptionId, {
        cancel_at_period_end: true,
      });

      subscription.cancelAtPeriodEnd = true;
      await this.subscriptionsRepository.save(subscription);
    }

    return subscription;
  }
}
