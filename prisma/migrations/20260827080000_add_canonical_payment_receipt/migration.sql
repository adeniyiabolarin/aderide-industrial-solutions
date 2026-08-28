-- CreateTable
CREATE TABLE `paymentreceipt` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `orderId` INTEGER NOT NULL,
    `paymentReference` VARCHAR(191) NOT NULL,
    `paystackTransactionId` VARCHAR(20) NOT NULL,
    `amountKobo` BIGINT UNSIGNED NOT NULL,
    `currency` CHAR(3) NOT NULL,
    `status` ENUM('VERIFIED', 'FINALIZED', 'NEEDS_REVIEW') NOT NULL DEFAULT 'VERIFIED',
    `firstVerifiedVia` ENUM('WEBHOOK', 'CALLBACK') NOT NULL,
    `providerPaidAt` DATETIME(3) NULL,
    `verifiedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `finalizedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `PaymentReceipt_orderId_key`(`orderId`),
    UNIQUE INDEX `PaymentReceipt_paymentReference_key`(`paymentReference`),
    UNIQUE INDEX `PaymentReceipt_paystackTransactionId_key`(`paystackTransactionId`),
    INDEX `PaymentReceipt_status_verifiedAt_idx`(`status`, `verifiedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `paymentreceipt` ADD CONSTRAINT `paymentreceipt_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `order`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
