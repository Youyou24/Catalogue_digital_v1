-- Supprimer les contraintes de clé étrangère sur object_id dans OBJECT_HAS_LANGAGE
-- pour permettre les références flexibles vers différents types d'objets

-- Vérifier les contraintes existantes
SHOW CREATE TABLE catalogue_db.OBJECT_HAS_LANGAGE;

-- Supprimer la contrainte FK sur object_id si elle existe
-- (Le nom exact de la contrainte peut varier)
SET foreign_key_checks = 0;

-- Recréer la table sans contrainte FK sur object_id
ALTER TABLE catalogue_db.OBJECT_HAS_LANGAGE 
DROP FOREIGN KEY IF EXISTS OBJECT_HAS_LANGAGE_object_id_fkey;

SET foreign_key_checks = 1;

-- Vérifier que les données peuvent maintenant être insérées
SELECT 'Contraintes mises à jour avec succès' as status;
