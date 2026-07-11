-- AlterTable
ALTER TABLE `order` ADD COLUMN `paymentReference` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `product` ADD COLUMN `stock` INTEGER NOT NULL DEFAULT 0;
