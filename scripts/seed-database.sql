-- Seed script for the catalog database
-- Insert default languages
INSERT INTO "LANGAGE" (langage_id, name, code) VALUES 
(1, 'Français', 'FR'),
(2, 'English', 'EN'),
(3, 'Español', 'ES'),
(4, 'Deutsch', 'DE');

-- Insert sample images
INSERT INTO "IMAGE" (image_id, name, storage) VALUES 
(1, 'default-logo.png', '/images/logos/default-logo.png'),
(2, 'product-sample.jpg', '/images/products/product-sample.jpg'),
(3, 'gamme-banner.jpg', '/images/gammes/gamme-banner.jpg');

-- Insert sample gammes (product ranges)
INSERT INTO "GAMME" (gamme_id, name, actif, ordre, logo) VALUES 
(1, 'Gamme Premium', true, 1, '/images/logos/premium-logo.png'),
(2, 'Gamme Standard', true, 2, '/images/logos/standard-logo.png'),
(3, 'Gamme Économique', true, 3, '/images/logos/eco-logo.png');

-- Insert sample groupes
INSERT INTO "GROUPE" (groupe_id, groupename, actif, ordre) VALUES 
(1, 'Électronique', true, 1),
(2, 'Mobilier', true, 2),
(3, 'Textile', true, 3);

-- Insert sample products
INSERT INTO "PRODUIT" (produit_id, name, code, colisage, dosage, gamme_id, groupe_id, actif, ordre, photo) VALUES 
(1, 'Smartphone Pro', 'SP001', '10 unités', '1 pièce', 1, 1, true, 1, '/images/products/smartphone-pro.jpg'),
(2, 'Chaise Bureau', 'CB002', '5 unités', '1 pièce', 2, 2, true, 2, '/images/products/chaise-bureau.jpg'),
(3, 'T-shirt Coton', 'TC003', '50 unités', '1 pièce', 3, 3, true, 3, '/images/products/tshirt-coton.jpg');

-- Insert sample catalog headers
INSERT INTO "CATALOGUE_HEADER" (catalogue_header_id, name, langage_id, ordre) VALUES 
(1, 'Catalogue Printemps 2025', 1, 1),
(2, 'Spring Catalog 2025', 2, 1),
(3, 'Catalogue Été 2025', 1, 2),
(4, 'Summer Catalog 2025', 2, 2);

-- Insert sample catalog details
INSERT INTO "CATALOGUE_DETAIL" (catalogue_detail_id, catalogue_header_id, produit_id, gamme_id, ordre) VALUES 
(1, 1, 1, NULL, 1),
(2, 1, 2, NULL, 2),
(3, 1, NULL, 1, 3),
(4, 2, 1, NULL, 1),
(5, 2, 2, NULL, 2);

-- Insert translations for gammes
INSERT INTO "OBJECT_HAS_LANGAGE" (object_has_langage_id, langage_id, object_id, type_object, designation) VALUES 
(1, 2, 1, 'gamme', 'Premium Range'),
(2, 3, 1, 'gamme', 'Gama Premium'),
(3, 2, 2, 'gamme', 'Standard Range'),
(4, 3, 2, 'gamme', 'Gama Estándar');

-- Insert translations for products
INSERT INTO "OBJECT_HAS_LANGAGE" (object_has_langage_id, langage_id, object_id, type_object, designation) VALUES 
(5, 2, 1, 'produit', 'Pro Smartphone'),
(6, 3, 1, 'produit', 'Smartphone Pro'),
(7, 2, 2, 'produit', 'Office Chair'),
(8, 3, 2, 'produit', 'Silla de Oficina');

-- Insert translations for groupes
INSERT INTO "OBJECT_HAS_LANGAGE" (object_has_langage_id, langage_id, object_id, type_object, designation) VALUES 
(9, 2, 1, 'groupe', 'Electronics'),
(10, 3, 1, 'groupe', 'Electrónica'),
(11, 2, 2, 'groupe', 'Furniture'),
(12, 3, 2, 'groupe', 'Muebles');

-- Insert image associations
INSERT INTO "OBJECT_HAS_IMAGE" (object_has_image_id, image_id, object_id, type_object) VALUES 
(1, 1, 1, 'gamme'),
(2, 2, 1, 'produit'),
(3, 3, 2, 'produit');
