import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CloudinaryService } from './cloudinary/cloudinary.service';
import { File } from './entities/file.entity';
import { User } from 'src/auth/entities/user.entity';

@Injectable()
export class FileUploadService {
    constructor(@InjectRepository(File)
    private readonly FileRepository: Repository<File>,
        private readonly cloudinaryService: CloudinaryService) { }


    async uploadFile(file: Express.Multer.File, user: User, description?: string | undefined): Promise<File> {
        const fileRepsone = await this.cloudinaryService.uploadFile(file)
        const newFile = await this.FileRepository.create({
            originName: file.originalname,
            size: file.size,
            mimeType: file.mimetype,
            publicId: fileRepsone?.public_id,
            url: fileRepsone?.url,
            description,
            uploader: user
        })

        return this.FileRepository.save(newFile)
    }

    async findAll(): Promise<File[]> {

        return this.FileRepository.find({
            relations: ['uploader'],
            order: { createdAt: "DESC" }
        })
    }


    async remove(id: string): Promise<File> {
        const selectedFile = await this.FileRepository.findOne({
            where: { id }
        })

        if (!selectedFile) {
            throw new NotFoundException('file not found')
        }
        await this.cloudinaryService.deleteFile(selectedFile.publicId)
        return await this.FileRepository.remove(selectedFile)

    }
}
