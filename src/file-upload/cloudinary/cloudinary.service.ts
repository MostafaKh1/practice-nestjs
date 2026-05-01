import { Inject, Injectable } from "@nestjs/common";
import { UploadApiErrorResponse, UploadApiResponse } from "cloudinary";
import * as streamifier from "streamifier"



@Injectable()

export class CloudinaryService {
    constructor(
        @Inject('CLOUDINARY') private readonly cloudinary
    ) { }

    uploadFile(file: Express.Multer.File): Promise<UploadApiResponse | undefined> {
        return new Promise<UploadApiResponse>((reslove, reject) => {
            const uploadStream = this.cloudinary.uploader.upload_stream({
                folder: 'products',
                resource_type: 'auto'
            },
                (error: UploadApiErrorResponse, result: UploadApiResponse) => {
                    if (error) reject(error)
                    reslove(result)
                }
            )

            streamifier.createReadStream(file.buffer).pipe(uploadStream)

        })
    }

    async deleteFile(publicId: string): Promise<any> {
        return this.cloudinary.uploader.dectroy(publicId)
    }
}  