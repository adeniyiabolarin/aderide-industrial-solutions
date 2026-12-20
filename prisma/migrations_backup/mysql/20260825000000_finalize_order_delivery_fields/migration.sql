-- SofyCart Production-v1 finalization (LOCAL my_store only).
--
-- 1) Records the previously approved product.description TEXT
--    correction in migration history so that a fresh database
--    built from migrations also reaches the corrected schema.
-- 2) Adds nullable delivery/contact columns to `order`.
--
-- No reservation structures. No other schema changes.

ALTER TABLE `product`
  MODIFY COLUMN `description` TEXT NOT NULL;

ALTER TABLE `order`
  ADD COLUMN `phone` VARCHAR(191) NULL,
  ADD COLUMN `deliveryAddress` TEXT NULL,
  ADD COLUMN `city` VARCHAR(191) NULL,
  ADD COLUMN `state` VARCHAR(191) NULL;