import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User, UserRole } from './entities/user.entity';
import { Repository } from 'typeorm';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcrypt'
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private userRepositroy: Repository<User>,
        private jwtService: JwtService
    ) { }

    async register(registerDto: RegisterDto) {
        const existedUser = await this.userRepositroy.findOneBy({ email: registerDto.email })
        if (existedUser) {
            throw new Error("User already exists")
        }
        const hashedPassword = await this.hashPassword(registerDto.password)

        const newUser = this.userRepositroy.create({
            email: registerDto.email,
            name: registerDto.name,
            password: hashedPassword,
            role: UserRole.USER
        })

        const saveUser = await this.userRepositroy.save(newUser)

        const { password, ...result } = saveUser

        return {
            user: result,
            messge: "Registration has been completed! , Please login"
        }
    }

    async createAdmin(registerDto: RegisterDto) {
        const existedUser = await this.userRepositroy.findOneBy({ email: registerDto.email })
        if (existedUser) {
            throw new Error("User already exists")
        }
        const hashedPassword = await this.hashPassword(registerDto.password)

        const newUser = this.userRepositroy.create({
            email: registerDto.email,
            name: registerDto.name,
            password: hashedPassword,
            role: UserRole.ADMIN
        })

        const saveUser = await this.userRepositroy.save(newUser)

        const { password, ...result } = saveUser

        return {
            user: result,
            messge: " Registration  Admin user has been completed! , Please login"
        }
    }

    async login(loginDto: LoginDto) {
        const user = await this.userRepositroy.findOne({
            where: {
                email: loginDto.email
            }
        })

        if (!user || !(await this.verfityPassword(loginDto.password, user.password))) {

            throw new UnauthorizedException('invlaid user creditals or user not found')
        }
        const token = await this.generateToken(user)
        const { password, ...result } = user
        return {
            user: result,
            token
        }
    }

    async refrechToken(refrechToken: string) {
        try {
            const payload = this.jwtService.verify(refrechToken, {
                secret: 'refrech_secret',
            })
            const user = await this.userRepositroy.findOne({
                where: {
                    id: payload.sub
                }
            })

            if (!user) {
                throw new UnauthorizedException("invliad  refrechToken")
            }

            const acessToken = this.generateAcessToken(user)

            return { acessToken }

        } catch (error) {
            throw new UnauthorizedException("invliad  Token")

        }

    }

    async findUserById(id: number) {
        const user = await this.userRepositroy.findOne({
            where: { id }
        })

        if (!user) {
            throw new UnauthorizedException("invliad  Token")
        }
        const { password, ...result } = user

        return {
            user: result,
        }
    }

    private async hashPassword(password: string): Promise<string> {
        return bcrypt.hash(password, 10)
    }

    private async verfityPassword(password: string, hasedPassword: string): Promise<boolean> {
        return bcrypt.compare(password, hasedPassword)
    }

    private async generateToken(user: User) {
        return {
            acessToken: this.generateAcessToken(user),
            refrechToken: this.generateRefrechTokenToken(user)
        }
    }


    private generateAcessToken(user: User): string {
        const playload = {
            email: user.email,
            sub: user.id,
            role: user.role
        }

        return this.jwtService.sign(playload, {
            secret: 'acess_secret',
            expiresIn: '15m'
        })
    }


    private generateRefrechTokenToken(user: User): string {
        const playload = {
            sub: user.id,
        }

        return this.jwtService.sign(playload, {
            secret: 'refrech_secret',
            expiresIn: '7d'
        })
    }
}
