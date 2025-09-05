-- CreateTable
CREATE TABLE `LANGAGE` (
    `langage_id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,
    `code` VARCHAR(10) NOT NULL DEFAULT 'FR',

    PRIMARY KEY (`langage_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `IMAGE` (
    `image_id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `storage` VARCHAR(255) NOT NULL,

    PRIMARY KEY (`image_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `GAMME` (
    `gamme_id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `actif` BOOLEAN NOT NULL DEFAULT true,
    `ordre` INTEGER NULL,
    `logo` VARCHAR(255) NULL,

    PRIMARY KEY (`gamme_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `GROUPE` (
    `groupe_id` INTEGER NOT NULL AUTO_INCREMENT,
    `groupename` VARCHAR(255) NOT NULL,
    `actif` BOOLEAN NOT NULL DEFAULT true,
    `ordre` INTEGER NULL,

    PRIMARY KEY (`groupe_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PRODUIT` (
    `produit_id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `code` VARCHAR(50) NOT NULL,
    `colisage` VARCHAR(50) NULL,
    `dosage` VARCHAR(50) NULL,
    `gamme_id` INTEGER NULL,
    `groupe_id` INTEGER NULL,
    `actif` BOOLEAN NOT NULL DEFAULT true,
    `ordre` INTEGER NULL,
    `photo` VARCHAR(255) NULL,

    PRIMARY KEY (`produit_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CATALOGUE_HEADER` (
    `catalogue_header_id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `langage_id` INTEGER NOT NULL,
    `ordre` INTEGER NULL,

    PRIMARY KEY (`catalogue_header_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CATALOGUE_DETAIL` (
    `catalogue_detail_id` INTEGER NOT NULL AUTO_INCREMENT,
    `catalogue_header_id` INTEGER NOT NULL,
    `produit_id` INTEGER NULL,
    `gamme_id` INTEGER NULL,
    `ordre` INTEGER NULL,

    PRIMARY KEY (`catalogue_detail_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `OBJECT_HAS_LANGAGE` (
    `object_has_langage_id` INTEGER NOT NULL AUTO_INCREMENT,
    `langage_id` INTEGER NOT NULL,
    `object_id` INTEGER NOT NULL,
    `type_object` VARCHAR(50) NOT NULL,
    `designation` VARCHAR(255) NOT NULL,

    PRIMARY KEY (`object_has_langage_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `OBJECT_HAS_IMAGE` (
    `object_has_image_id` INTEGER NOT NULL AUTO_INCREMENT,
    `image_id` INTEGER NOT NULL,
    `object_id` INTEGER NOT NULL,
    `type_object` VARCHAR(50) NOT NULL,

    PRIMARY KEY (`object_has_image_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `PRODUIT` ADD CONSTRAINT `PRODUIT_gamme_id_fkey` FOREIGN KEY (`gamme_id`) REFERENCES `GAMME`(`gamme_id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PRODUIT` ADD CONSTRAINT `PRODUIT_groupe_id_fkey` FOREIGN KEY (`groupe_id`) REFERENCES `GROUPE`(`groupe_id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CATALOGUE_HEADER` ADD CONSTRAINT `CATALOGUE_HEADER_langage_id_fkey` FOREIGN KEY (`langage_id`) REFERENCES `LANGAGE`(`langage_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CATALOGUE_DETAIL` ADD CONSTRAINT `CATALOGUE_DETAIL_catalogue_header_id_fkey` FOREIGN KEY (`catalogue_header_id`) REFERENCES `CATALOGUE_HEADER`(`catalogue_header_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CATALOGUE_DETAIL` ADD CONSTRAINT `CATALOGUE_DETAIL_produit_id_fkey` FOREIGN KEY (`produit_id`) REFERENCES `PRODUIT`(`produit_id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CATALOGUE_DETAIL` ADD CONSTRAINT `CATALOGUE_DETAIL_gamme_id_fkey` FOREIGN KEY (`gamme_id`) REFERENCES `GAMME`(`gamme_id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OBJECT_HAS_LANGAGE` ADD CONSTRAINT `OBJECT_HAS_LANGAGE_langage_id_fkey` FOREIGN KEY (`langage_id`) REFERENCES `LANGAGE`(`langage_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OBJECT_HAS_LANGAGE` ADD CONSTRAINT `fk_object_langage_gamme` FOREIGN KEY (`object_id`) REFERENCES `GAMME`(`gamme_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OBJECT_HAS_LANGAGE` ADD CONSTRAINT `fk_object_langage_produit` FOREIGN KEY (`object_id`) REFERENCES `PRODUIT`(`produit_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OBJECT_HAS_LANGAGE` ADD CONSTRAINT `fk_object_langage_groupe` FOREIGN KEY (`object_id`) REFERENCES `GROUPE`(`groupe_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OBJECT_HAS_IMAGE` ADD CONSTRAINT `OBJECT_HAS_IMAGE_image_id_fkey` FOREIGN KEY (`image_id`) REFERENCES `IMAGE`(`image_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OBJECT_HAS_IMAGE` ADD CONSTRAINT `fk_object_image_gamme` FOREIGN KEY (`object_id`) REFERENCES `GAMME`(`gamme_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OBJECT_HAS_IMAGE` ADD CONSTRAINT `fk_object_image_produit` FOREIGN KEY (`object_id`) REFERENCES `PRODUIT`(`produit_id`) ON DELETE RESTRICT ON UPDATE CASCADE;
