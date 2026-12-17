-- Remet le forum à zéro puis le remplit de faux messages pour la démo.
-- Les pseudos de démo ont une clé inconnue : personne ne peut écrire à leur place.
TRUNCATE messages, pseudos RESTART IDENTITY;

INSERT INTO pseudos (pseudo, cle_hash) VALUES
  ('Léo',        encode(sha256(gen_random_uuid()::text::bytea), 'hex')),
  ('Marie_B3',   encode(sha256(gen_random_uuid()::text::bytea), 'hex')),
  ('PingouinZ',  encode(sha256(gen_random_uuid()::text::bytea), 'hex')),
  ('Café_Noir',  encode(sha256(gen_random_uuid()::text::bytea), 'hex')),
  ('Nox',        encode(sha256(gen_random_uuid()::text::bytea), 'hex'));

INSERT INTO messages (pseudo_id, texte, cree_le) VALUES
  (1, 'Salut tout le monde ! Premier message sur ce forum, ça marche ?', now() - interval '3 hours'),
  (2, 'Oui ça marche ! Bienvenue Léo 👋', now() - interval '2 hours 50 minutes'),
  (3, 'Quelqu''un a compris la différence entre un volume et un bind mount ?', now() - interval '2 hours 10 minutes'),
  (2, 'Le volume est géré par Docker, le bind mount branche un dossier de ton ordi dans le conteneur.', now() - interval '2 hours'),
  (3, 'Ah ok, merci Marie !', now() - interval '1 hour 55 minutes'),
  (4, 'Petit conseil : toujours mettre le mot de passe de la base dans un .env, jamais dans le code.', now() - interval '1 hour 20 minutes'),
  (5, 'Et ne pas oublier de mettre le .env dans le .gitignore 😅', now() - interval '1 hour 15 minutes'),
  (1, 'Vous faites quoi ce week-end ?', now() - interval '40 minutes'),
  (4, 'Révisions pour le QCM de Docker, comme tout le monde je pense.', now() - interval '30 minutes'),
  (5, 'Pareil. docker compose up, docker compose down, et on recommence.', now() - interval '10 minutes');
