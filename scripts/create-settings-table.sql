-- Création de la table settings pour stocker les paramètres globaux
CREATE TABLE IF NOT EXISTS settings (
    id INT PRIMARY KEY DEFAULT 1,
    cover_logo VARCHAR(500) NULL COMMENT 'URL du logo de page de garde',
    company_name VARCHAR(255) NULL COMMENT 'Nom de l\'entreprise',
    company_address TEXT NULL COMMENT 'Adresse de l\'entreprise',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT chk_single_row CHECK (id = 1)
) COMMENT 'Table des paramètres globaux de l\'application';

-- Insérer un enregistrement par défaut
INSERT IGNORE INTO settings (id, cover_logo, company_name, company_address) 
VALUES (1, NULL, '', '');
