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

## Une faille, pas à pas

Un client écrit : « En changeant le numéro dans l'adresse, je vois la facture de quelqu'un d'autre. » Remercie-le, il t'évite bien pire.

**1. Reproduis**, avec deux comptes de test :

```bash
curl -s -o /dev/null -w '%{http_code}\n' \
  -H "Authorization: Bearer $JETON_ALICE" \
  https://staging.exemple.com/factures/1042     # facture de Bob
```

La réponse est `200`. Elle devrait être `404`.

**2. Trouve la cause.** La route vérifie que l'utilisateur est **connecté**, pas que la facture est **à lui** :

```python
# Avant
facture = db.get("SELECT * FROM factures WHERE id = %s", (id,))
# Après
facture = db.get("SELECT * FROM factures WHERE id = %s AND client_id = %s",
                 (id, utilisateur.id))
```

**3. Mesure l'étendue.** Qui d'autre s'en est servi ? Dans les journaux, cherche les comptes qui ont lu beaucoup de factures différentes, surtout des numéros qui se suivent. Si des données personnelles ont été vues, préviens le juridique : un délai légal peut courir.

**4. Empêche le retour.** Écris un test où Alice demande la facture de Bob et doit recevoir `404`. Puis cherche les autres routes qui prennent un identifiant : cette faille est rarement seule.

Remplacer les numéros par des UUID gêne la devinette, mais ne corrige rien. Un lien partagé suffit à les connaître.

## Les erreurs fréquentes

- **Filtrer les caractères dangereux à la main.** Tu en oublieras toujours un. Utilise des requêtes préparées et l'échappement de ton moteur de pages.
- **Croire ce que le navigateur envoie.** Un prix ou un rôle dans un champ caché se modifie en dix secondes.
- **Lire un JWT sans vérifier sa signature.** Le décoder montre son contenu, sans prouver qu'il vient de toi.
- **Hacher les mots de passe avec SHA-256.** C'est bien trop rapide à deviner. Prends Argon2id ou bcrypt.

## Threat modeling en quatre questions

1. Sur quoi travaillons-nous ? Dessine les flux de données.
2. Qu'est-ce qui peut mal tourner ? Parcours STRIDE.
3. Qu'allons-nous faire ?
4. Avons-nous fait du bon travail ?

**STRIDE** : usurpation d'identité, altération, répudiation, fuite d'information, déni de service, élévation de privilèges.

## Exercice

Ce contrôle d'accès passe tous les tests. Dans quelle catégorie de la liste tombe-t-il, et quand laisse-t-il entrer tout le monde ?

```python
def est_autorise(utilisateur, action):
    try:
        return service_droits.verifier(utilisateur, action, timeout=2)
    except Exception:
        log.warning("service des droits injoignable")
        return True
```

<details>
<summary>Voir la correction</summary>

C'est **A10**, la mauvaise gestion des cas exceptionnels. Dès que le service des droits est lent ou en panne, la fonction répond « oui » à tout. On dit qu'elle échoue ouverte (*fail open*). Un attaquant n'a qu'à surcharger ce service.

Pour un contrôle d'accès, le doute doit fermer la porte :

```python
def est_autorise(utilisateur, action):
    try:
        return service_droits.verifier(utilisateur, action, timeout=2) is True
    except Exception:
        log.exception("service des droits injoignable, accès refusé")
        return False
```

Le site sera en partie indisponible pendant la panne. C'est voulu, et ça mérite une alerte. Ajoute un test qui coupe le service : c'est le cas que personne n'essaie.

</details>
