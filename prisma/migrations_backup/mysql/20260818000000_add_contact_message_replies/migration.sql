-- CreateTable
CREATE TABLE `ContactMessageReply` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `contactMessageId` INTEGER NOT NULL,
    `adminId` INTEGER NOT NULL,
    `channel` VARCHAR(191) NOT NULL DEFAULT 'EMAIL',
    `subject` VARCHAR(191) NULL,
    `message` TEXT NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'PENDING',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `ContactMessageReply_contactMessageId_idx`(`contactMessageId`),
    INDEX `ContactMessageReply_adminId_idx`(`adminId`),
    INDEX `ContactMessageReply_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `ContactMessageReply` ADD CONSTRAINT `ContactMessageReply_contactMessageId_fkey` FOREIGN KEY (`contactMessageId`) REFERENCES `contactmessage`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ContactMessageReply` ADD CONSTRAINT `ContactMessageReply_adminId_fkey` FOREIGN KEY (`adminId`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
