« J'ai reçu un mail bizarre. » La personne qui te le signale te rend service. Réponds-lui vite, puis ouvre les en-têtes.

## Lire les en-têtes

Demande le message **en pièce jointe** (`.eml`), pas un transfert : le transfert remplace les en-têtes d'origine.

| En-tête | À vérifier |
|---|---|
| `From` | Le nom affiché correspond-il à l'adresse ? |
| `Reply-To` | Est-ce un autre domaine ? |
| `Return-Path` | Le domaine d'envoi réel |
| `Received` | Se lit **de bas en haut**. Seules les lignes de tes serveurs sont fiables |
| `Authentication-Results` | SPF, DKIM et DMARC |

## SPF, DKIM, DMARC

- **SPF** : ce serveur a-t-il le droit d'envoyer pour ce domaine ?
- **DKIM** : le message est-il signé et intact ?
- **DMARC** : le domaine visible dans `From` est-il aligné avec SPF ou DKIM ? Sinon, que faire ?

```bash
dig +short TXT exemple.com | grep spf
dig +short TXT _dmarc.exemple.com
```

> **À retenir.** « DMARC pass » ne veut pas dire « message sûr ». Un attaquant configure très bien DMARC sur `exernple.com`, son propre domaine.

## Examiner sans danger

- Écris les liens en version neutralisée : `hxxps://exemple[.]com`.
- Ouvre les liens dans un bac à sable, jamais sur ton poste.
- Cherche le hash de la pièce jointe avant tout envoi en ligne.

```bash
sha256sum piece-jointe.docm
file piece-jointe.docm
olevba piece-jointe.docm      # extraire les macros
```

## Une analyse, pas à pas

Une collègue reçoit : « Votre facture est en retard, réglez aujourd'hui. » Voici les lignes utiles :

```text
From: "Comptabilité Exemple" <compta@exernple.com>
Reply-To: compta.exemple@courriel-gratuit.example
Subject: URGENT facture en retard
Authentication-Results: mx.exemple.com;
  spf=pass smtp.mailfrom=exernple.com;
  dkim=pass header.d=exernple.com;
  dmarc=pass header.from=exernple.com
```

**L'expéditeur.** Lis lettre par lettre : `exernple`, avec `r` et `n`, pas `exemple`. Côte à côte, on ne voit rien.

**L'authentification.** Tout est vert. Elle prouve seulement que le message vient bien de `exernple.com`, le domaine de l'attaquant.

**La réponse.** Elle partirait vers une troisième adresse, sans rapport avec les deux autres.

**L'âge du domaine.** Un domaine créé la semaine dernière qui réclame une facture, ça ne va pas :

```bash
whois exernple.com | grep -i "creation date"
```

**L'étendue.** Cherche l'expéditeur **et** le domaine du lien, car l'attaquant change souvent d'adresse :

```text
41 messages reçus, 6 clics (proxy), 1 formulaire envoyé (POST vers la page)
```

Commence par la personne qui a envoyé le formulaire. Les cinq autres ont ouvert la page : vérifie qu'elles n'ont rien téléchargé.

## Les erreurs fréquentes

- **Répondre à l'expéditeur pour vérifier.** Appelle la personne à un numéro que tu connais déjà, jamais celui du message.
- **Bloquer tout un service légitime.** Beaucoup de pièges sont hébergés chez de grands noms. Bloque l'adresse précise, pas tout SharePoint.
- **Supprimer le message sans en garder un exemplaire.** Tu perds les en-têtes, donc l'enquête.
- **Gronder celle ou celui qui a cliqué.** La prochaine fois, personne ne dira rien.

## Une fois confirmé

1. Chercher **tous** les destinataires du même message.
2. Le retirer des boîtes.
3. Trouver qui a **cliqué**, grâce au proxy ou au DNS.
4. Pour ceux-là : réinitialiser le mot de passe **et révoquer les sessions**.
5. Vérifier les règles de messagerie et les nouveaux appareils MFA.
6. Bloquer le domaine et remercier la personne qui a signalé.

L'étape 4 est souvent incomplète : avec un phishing *adversary-in-the-middle*, l'attaquant vole le cookie de session. Changer le mot de passe seul peut ne pas le déconnecter.

## Exercice

Ce message affiche l'adresse de ta direction, `direction@exemple.com`, votre vrai domaine. Il est arrivé dans les boîtes. Explique chaque résultat, puis ce qu'il faut changer.

```text
Authentication-Results: mx.exemple.com;
  spf=pass smtp.mailfrom=envoi-masse.example;
  dkim=none;
  dmarc=fail (p=none) header.from=exemple.com
```

<details>
<summary>Voir la correction</summary>

- **`spf=pass`** : le serveur a le droit d'envoyer pour `envoi-masse.example`. Ce n'est **pas** le domaine affiché.
- **`dkim=none`** : aucune signature.
- **`dmarc=fail`** : le domaine visible, `exemple.com`, n'est aligné ni avec SPF ni avec DKIM. C'est une usurpation, ou un prestataire mal configuré.
- **`p=none`** : ta politique dit « ne fais rien, préviens-moi ». Le message est donc livré.

Il faut passer à `p=quarantine`, puis à `p=reject`. Pas d'un coup : lis d'abord les rapports DMARC pour trouver les outils légitimes qui envoient en ton nom, comme la paie ou la newsletter. Configure leur signature DKIM, puis durcis la politique.

</details>
