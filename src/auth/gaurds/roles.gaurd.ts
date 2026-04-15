import { CanActivate, Injectable, ExecutionContext, ForbiddenException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { UserRole } from "../entities/user.entity";
import { ROLES_KEY } from "../decorators/roles.decorator";
import { Observable } from "rxjs";


@Injectable()
export class RoleGaurd implements CanActivate {
    constructor(private reflector: Reflector) { }
    canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
        const requiredRole = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY,
            [
                context.getHandler(),
                context.getClass()]
        )

        console.log('context', context)
        console.log('context.switchToHttp().getRequest()', context.switchToHttp().getRequest())

        if (!requiredRole) {
            return true
        }

        const { user } = context.switchToHttp().getRequest()

        if (!user) {
            throw new ForbiddenException("User not autntacited")
        }

        const hasRequiredRole = requiredRole.some((role) => user.role === role)

        if (!hasRequiredRole) {
            throw new ForbiddenException('Access Denied')
        }

        return true
    }

}
