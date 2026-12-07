SELECT *
FROM taches
WHERE
    terminee = false
ORDER BY date_creation DESC;

SELECT titre, c.nom
FROM taches
    INNER JOIN categories c ON taches.categorie_id = c.id;

SELECT titre, c.nom, u.nom
FROM
    taches
    INNER JOIN categories c ON taches.categorie_id = c.id
    INNER JOIN utilisateurs u ON taches.utilisateur_id = u.id;

SELECT * FROM taches WHERE titre LIKE '%Dev%';

SELECT categories.nom, COUNT(*) AS nombre_taches
FROM taches
    JOIN categories ON taches.categorie_id = categories.id
GROUP BY
    categories.nom;

SELECT utilisateurs.nom, COUNT(*) AS nombre_taches
FROM taches
    JOIN utilisateurs ON taches.utilisateur_id = utilisateurs.id
GROUP BY
    utilisateurs.nom;

SELECT categories.nom, COUNT(*) AS nombre_taches
FROM taches
    JOIN categories ON taches.categorie_id = categories.id
GROUP BY
    categories.nom
HAVING
    COUNT(*) > 2;

UPDATE taches SET terminee = true WHERE id = 1;

SELECT * FROM taches WHERE id = 4;

DELETE FROM taches WHERE id = 4;

SELECT * FROM taches WHERE id = 4;

ALTER TABLE taches ADD COLUMN priorite VARCHAR(20) DEFAULT 'normale';

ALTER TABLE taches
ADD COLUMN latitude DECIMAL(10, 8) NULL,
ADD COLUMN longitude DECIMAL(11, 8) NULL,
ADD COLUMN adresse VARCHAR(255) NULL;

ALTER TABLE taches ADD COLUMN photo_url VARCHAR(255) NULL;

ALTER TABLE taches ADD COLUMN date_echeance DATETIME NULL;