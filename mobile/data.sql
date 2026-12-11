INSERT INTO
    utilisateurs (nom, email, mot_de_passe)
VALUES (
        'Jonh Doe',
        'jonh.doe@example.com',
        '$2b$10$9blhA7aDF9z2WEWPANQm4e04Puc2mEvgJlGV8OFuAjbn5hNcUjdXy'
    ),
    (
        'Jeanne Doe',
        'jeannedoe@mail.com',
        '$2b$10$AdM4W0.rS9pdrpDHe8x5nOkbStBh85LeKt5vcI1FBL/vf/81bPR1i'
    );

INSERT INTO
    categories (nom, couleur)
VALUES ('Design', '#71D2E3'),
    ('Dev', '#44445A'),
    ('Setup', '#5FA968'),
    ('QA', '#451F3D');

INSERT INTO
    taches (
        titre,
        description,
        terminee,
        date_creation,
        utilisateur_id,
        categorie_id
    )
VALUES (
        'Design UI',
        'Description 1',
        false,
        NOW(),
        1,
        1
    ),
    (
        'Dev UI',
        'Description 2',
        true,
        NOW(),
        1,
        2
    ),
    (
        'Setup',
        'Description 3',
        false,
        NOW(),
        1,
        3
    ),
    (
        'QA',
        'Description 4',
        true,
        NOW(),
        1,
        4
    ),
    (
        'Design UI',
        'Description 1',
        true,
        NOW(),
        2,
        1
    ),
    (
        'Dev UI',
        'Description 2',
        false,
        NOW(),
        2,
        2
    ),
    (
        'Setup',
        'Description 3',
        true,
        NOW(),
        2,
        3
    ),
    (
        'QA',
        'Description 4',
        false,
        NOW(),
        2,
        4
    ),
    (
        'Autre taches',
        'Description 5',
        true,
        NOW(),
        1,
        4
    ),
    (
        'Autre taches 2',
        'Description 6',
        false,
        NOW(),
        2,
        4
    );