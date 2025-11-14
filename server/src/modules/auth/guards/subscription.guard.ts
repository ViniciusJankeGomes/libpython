import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { SubscriptionsService } from '../../subscriptions/subscriptions.service';

@Injectable()
export class SubscriptionGuard implements CanActivate {
  constructor(private subscriptionsService: SubscriptionsService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    const hasActiveSubscription = await this.subscriptionsService.hasActiveSubscription(user.id);

    if (!hasActiveSubscription) {
      throw new ForbiddenException(
        'Active subscription required. Please subscribe to access premium content.',
      );
    }

    return true;
  }
}
