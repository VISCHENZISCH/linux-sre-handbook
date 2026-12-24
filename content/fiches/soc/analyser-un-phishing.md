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

## Une fois confirmé

1. Chercher **tous** les destinataires du même message.
2. Le retirer des boîtes.
3. Trouver qui a **cliqué**, grâce au proxy ou au DNS.
4. Pour ceux-là : réinitialiser le mot de passe **et révoquer les sessions**.
5. Vérifier les règles de messagerie et les nouveaux appareils MFA.
6. Bloquer le domaine et remercier la personne qui a signalé.

L'étape 4 est souvent incomplète : avec un phishing *adversary-in-the-middle*, l'attaquant vole le cookie de session. Changer le mot de passe seul peut ne pas le déconnecter.
