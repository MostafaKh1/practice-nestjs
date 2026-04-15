import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGaurd } from './gaurds/jwt.auth.gaurd';
import { CurrentUser } from './decorators/current-user.decorator';
import { Roles } from './decorators/roles.decorator';
import { UserRole } from './entities/user.entity';
import { RoleGaurd } from './gaurds/roles.gaurd';
import { LoginThrottlerGaurd } from './gaurds/login.throttler.gaurd';

@Controller('auth')
export class AuthController {
    constructor(private AuthService: AuthService) { }

    @Post('register')
    register(@Body() RegisterDto: RegisterDto) {
        return this.AuthService.register(RegisterDto)
    }


    @Post('login')
    @UseGuards(LoginThrottlerGaurd)
    login(@Body() LoginDto: LoginDto) {
        return this.AuthService.login(LoginDto)
    }

    @Post('refrechToken')
    refrechToken(@Body('refrechToken') refrechToken: string) {
        return this.AuthService.refrechToken(refrechToken)
    }

    @UseGuards(JwtAuthGaurd)
    @Get('profile')
    getProfire(@CurrentUser() user: any) {
        return user
    }


    @UseGuards(JwtAuthGaurd, RoleGaurd)
    @Post('create-admin')
    @Roles(UserRole.USER)
    createAdmin(@Body() RegisterDto: RegisterDto) {
        return this.AuthService.createAdmin(RegisterDto)
    }

}
