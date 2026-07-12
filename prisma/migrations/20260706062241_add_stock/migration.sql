-- AlterTable
ALTER TABLE `Order` ADD COLUMN `paymentReference` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `Product` ADD COLUMN `stock` INTEGER NOT NULL DEFAULT 0;
