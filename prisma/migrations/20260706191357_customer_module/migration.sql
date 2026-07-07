-- AlterTable
ALTER TABLE `leads` ADD COLUMN `customerId` VARCHAR(191) NULL;

-- CreateTable
CREATE TABLE `customers` (
    `customer_code` VARCHAR(191) NOT NULL,
    `customerType` ENUM('COMPANY', 'INDIVIDUAL', 'GOVERNMENT') NOT NULL DEFAULT 'COMPANY',
    `companyName` VARCHAR(191) NOT NULL,
    `taxId` VARCHAR(191) NULL,
    `branchType` ENUM('HEAD_OFFICE', 'BRANCH') NOT NULL DEFAULT 'HEAD_OFFICE',
    `branchCode` VARCHAR(191) NULL,
    `branchName` VARCHAR(191) NULL,
    `billingAddress` TEXT NOT NULL,
    `billingProvince` VARCHAR(191) NULL,
    `billingCity` VARCHAR(191) NULL,
    `billingPostalCode` VARCHAR(191) NULL,
    `source` VARCHAR(191) NULL,
    `status` ENUM('ACTIVE', 'INACTIVE', 'HOLD', 'BLACKLIST') NOT NULL DEFAULT 'ACTIVE',
    `paymentTerms` VARCHAR(191) NULL,
    `paymentMethod` ENUM('CASH', 'TRANSFER', 'CHEQUE', 'CREDIT_CARD') NULL,
    `creditLimit` DECIMAL(18, 2) NULL,
    `priceLevel` VARCHAR(191) NULL,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'THB',
    `vatMode` ENUM('EXCLUDED', 'INCLUDED', 'NO_VAT') NOT NULL DEFAULT 'EXCLUDED',
    `withholdingTax` BOOLEAN NOT NULL DEFAULT false,
    `defaultValidityDays` INTEGER NOT NULL DEFAULT 15,
    `notes` TEXT NULL,
    `createdById` VARCHAR(191) NOT NULL,
    `assigneeId` VARCHAR(191) NULL,
    `convertedFromLeadId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `customers_convertedFromLeadId_key`(`convertedFromLeadId`),
    INDEX `customers_customerType_idx`(`customerType`),
    INDEX `customers_status_idx`(`status`),
    INDEX `customers_createdById_idx`(`createdById`),
    INDEX `customers_assigneeId_idx`(`assigneeId`),
    PRIMARY KEY (`customer_code`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `customer_contacts` (
    `id` VARCHAR(191) NOT NULL,
    `customerId` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `position` VARCHAR(191) NULL,
    `department` VARCHAR(191) NULL,
    `phone` VARCHAR(191) NULL,
    `email` VARCHAR(191) NULL,
    `lineId` VARCHAR(191) NULL,
    `type` ENUM('PURCHASING', 'ACCOUNTING', 'DELIVERY', 'DECISION_MAKER', 'OTHER') NOT NULL DEFAULT 'OTHER',
    `isPrimary` BOOLEAN NOT NULL DEFAULT false,
    `notes` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `customer_contacts_customerId_idx`(`customerId`),
    INDEX `customer_contacts_isPrimary_idx`(`isPrimary`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `customer_ship_tos` (
    `id` VARCHAR(191) NOT NULL,
    `customerId` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `contactName` VARCHAR(191) NULL,
    `phone` VARCHAR(191) NULL,
    `address` TEXT NOT NULL,
    `province` VARCHAR(191) NULL,
    `city` VARCHAR(191) NULL,
    `postalCode` VARCHAR(191) NULL,
    `isDefault` BOOLEAN NOT NULL DEFAULT false,
    `deliveryInstruction` TEXT NULL,
    `notes` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `customer_ship_tos_customerId_idx`(`customerId`),
    INDEX `customer_ship_tos_isDefault_idx`(`isDefault`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `leads_customerId_idx` ON `leads`(`customerId`);

-- AddForeignKey
ALTER TABLE `leads` ADD CONSTRAINT `leads_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `customers`(`customer_code`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `customers` ADD CONSTRAINT `customers_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `customers` ADD CONSTRAINT `customers_assigneeId_fkey` FOREIGN KEY (`assigneeId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `customer_contacts` ADD CONSTRAINT `customer_contacts_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `customers`(`customer_code`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `customer_ship_tos` ADD CONSTRAINT `customer_ship_tos_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `customers`(`customer_code`) ON DELETE CASCADE ON UPDATE CASCADE;
