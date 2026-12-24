Cette liste sert de langage commun entre développeurs et sécurité. Inutile de l'apprendre par cœur : il faut savoir reconnaître chaque cas dans du code.

## La liste 2025

| Rang | Catégorie | Exemple concret |
|---|---|---|
| A01 | Contrôle d'accès défaillant | Changer `/facture/12` en `/facture/13` affiche celle d'un autre |
| A02 | Mauvaise configuration | Bucket public, page de debug en production |
| A03 | Défaillances de la chaîne logicielle | Dépendance compromise ou jamais mise à jour |
| A04 | Défaillances cryptographiques | Mots de passe stockés en MD5 |
| A05 | Injection | SQL, commandes système, XSS |
| A06 | Conception non sécurisée | Réinitialisation de mot de passe sans limite d'essais |
| A07 | Authentification défaillante | Session jamais expirée |
| A08 | Défaut d'intégrité des données et logiciels | Mise à jour non signée |
| A09 | Journalisation et alertes insuffisantes | Personne ne voit 10 000 échecs de connexion |
| A10 | Mauvaise gestion des cas exceptionnels | Une erreur laisse passer l'utilisateur |

## Injection : données et code mélangés

```python
# Vulnérable : l'entrée devient du code SQL
cur.execute(f"SELECT * FROM users WHERE email = '{email}'")

# Correct : la base reçoit la requête et la valeur séparément
cur.execute("SELECT * FROM users WHERE email = %s", (email,))
```

La même règle vaut pour le shell : passe une liste d'arguments, jamais une chaîne assemblée.

```python
subprocess.run(["ping", "-c", "1", hote], check=True)
```

Si `hote` peut commencer par un tiret, valide-le aussi : il serait lu comme une option.

## Contrôle d'accès : vérifier côté serveur

Cacher un bouton ne protège rien. À chaque requête, le serveur doit vérifier que **cet utilisateur** a le droit de faire **cette action** sur **cet objet**.

```sql
SELECT * FROM factures WHERE id = $1 AND client_id = $2;
```

## Threat modeling en quatre questions

1. Sur quoi travaillons-nous ? Dessine les flux de données.
2. Qu'est-ce qui peut mal tourner ? Parcours STRIDE.
3. Qu'allons-nous faire ?
4. Avons-nous fait du bon travail ?

**STRIDE** : usurpation d'identité, altération, répudiation, fuite d'information, déni de service, élévation de privilèges.
