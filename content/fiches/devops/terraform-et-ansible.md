Un serveur configuré à la main ne se refait jamais à l'identique. Décris-le dans des fichiers et tu pourras le relire, le corriger et le recréer.

## Qui fait quoi

- **Terraform** crée l'infrastructure : réseaux, machines, bases managées.
- **Ansible** configure ce qui tourne dessus, par SSH et sans agent.
- **Packer** prépare des images de machines prêtes à démarrer.

## Lire le plan avant d'appliquer

```bash
terraform plan -out=plan.bin
terraform apply plan.bin
```

Le mot à chercher dans le plan est **`must be replaced`**. Sur une base de données, il veut dire destruction puis création.

```hcl main.tf
lifecycle {
  prevent_destroy = true
}
```

## L'état : fragile et sensible

Terraform garde un fichier d'état qui contient tes secrets en clair. Jamais dans Git.

```hcl backend.tf
terraform {
  required_version = ">= 1.11"
  backend "s3" {
    bucket       = "exemple-tfstate"
    key          = "prod/reseau.tfstate"
    region       = "eu-west-3"
    encrypt      = true
    use_lockfile = true
  }
}
```

`use_lockfile` empêche deux personnes d'appliquer en même temps. Le verrou par DynamoDB, encore présent dans beaucoup de tutoriels, est déprécié. Active aussi le versionnement du bucket pour pouvoir revenir en arrière.

## Une panne, pas à pas

Le pipeline s'est arrêté au milieu d'un `apply`. Depuis, plus personne ne peut rien lancer :

```text
Error: Error acquiring the state lock

Lock Info:
  ID:        9db590f1-b6fe-c5f2-2678-8804f089deba
  Operation: OperationTypeApply
  Who:       runner@ci-42
  Created:   2026-03-02 14:05:11 UTC
```

Terraform verrouille l'état pendant qu'il travaille. Le pipeline a été tué, et le verrou est resté.

**Ne force pas tout de suite.** Lis `Who` et `Created`, puis va vérifier que ce travail est bien mort. S'il tourne encore, retirer le verrou laisserait deux `apply` écrire en même temps.

```bash
terraform force-unlock 9db590f1-b6fe-c5f2-2678-8804f089deba
terraform plan
```

Lis ce plan avec attention. L'`apply` interrompu a pu créer des ressources sans les noter dans l'état. Si Terraform veut recréer quelque chose qui existe déjà, rattache-le avec un bloc `import` au lieu de le supprimer.

## Ansible : décrire, pas exécuter

```yaml playbook.yml
- hosts: web
  become: true
  tasks:
    - name: Installer nginx
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true
    - name: Le démarrer
      ansible.builtin.service:
        name: nginx
        state: started
        enabled: true
```

```bash
ansible-playbook -i hosts site.yml --check --diff   # simulation
```

Relance le playbook une deuxième fois. S'il annonce encore des changements, une tâche n'est pas idempotente.

## Les erreurs fréquentes

- **Trop compter sur `prevent_destroy`.** Si tu effaces le bloc entier de la ressource, la protection part avec lui. Active aussi celle du fournisseur, comme `deletion_protection` sur une base AWS.
- **Utiliser `count` avec une liste.** Retire le premier élément, et tous les suivants changent de numéro, donc de ressource. Préfère `for_each`, qui utilise des noms.
- **Croire que `sensitive = true` chiffre.** La valeur est masquée à l'écran, mais reste en clair dans l'état.
- **Tout faire avec `shell` dans Ansible.** Ces tâches annoncent un changement à chaque passage, et `--check` les saute. Cherche d'abord un module dédié.

## Exercice

Tu trouves le nom `db` trop vague. Tu le remplaces dans ton fichier, sans rien changer d'autre :

```hcl main.tf
resource "aws_db_instance" "commandes" {   # avant : "db"
  identifier = "commandes-prod"
}
```

Le plan annonce `1 to add, 1 to destroy`. Pourquoi, et comment garder ta base ?

<details>
<summary>Voir la correction</summary>

Terraform reconnaît une ressource à son adresse, `aws_db_instance.db`. Pour lui, l'ancienne a disparu du code et une nouvelle est apparue. Il veut donc détruire ta base de production et en créer une vide.

Dis-lui que c'est la même :

```hcl main.tf
moved {
  from = aws_db_instance.db
  to   = aws_db_instance.commandes
}
```

Relance `terraform plan`. Il doit annoncer `0 to add, 0 to change, 0 to destroy`. Garde le bloc `moved` tant que tous tes environnements ne l'ont pas appliqué.

</details>
