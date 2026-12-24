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
