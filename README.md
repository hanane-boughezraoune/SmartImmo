# 🏠 Smart Immo — Application web immobilière

Application web de gestion d'annonces immobilières, développée dans le cadre de mon projet de fin de cycle de licence.

## 🌐 Démo en ligne

👉 **[Voir l'application en fonctionnement](http://smartimmo.atwebpages.com/)**

## 🎯 Contexte du projet

Ce projet a été réalisé dans le cadre de mon **projet de fin de cycle de licence** à l'université de Mouloud Mammeri de Tizi Ouzou, année universitaire: 2025-2026.

**Objectif** : concevoir et développer une application web permettant aux agences immobilières et aux particuliers de publier, consulter et rechercher des biens (vente / location) en Algérie, avec une carte interactive.

## ✨ Fonctionnalités

- Affichage dynamique des annonces (vente / location)
- Recherche par ville, type de bien et contrat
- Carte interactive (Leaflet + OpenStreetMap) avec marqueurs
- Inscription / connexion des utilisateurs
- Publication d'annonces avec photo
- Demande de visite
- Formulaire de contact

## 🛠️ Technologies utilisées

| Côté | Technologies |
|---|---|
| Front-end | HTML5, CSS3, JavaScript (vanilla) |
| Carte | Leaflet + OpenStreetMap |
| Back-end | PHP, MySQL (hébergé sur AwardSpace) |
| Outils | Git, GitHub |

## 🏗️ Architecture

Le front-end est entièrement dans ce dépôt (HTML, CSS, JS).
L'API PHP et la base de données sont hébergées séparément sur AwardSpace.
Le front-end communique avec l'API via des requêtes `fetch`.

### Endpoints de l'API

| Méthode | URL | Description |
|---|---|---|
| GET | `api.php` | Liste des annonces |
| POST | `api.php?action=register` | Inscription |
| POST | `api.php?action=login` | Connexion |
| POST | `api.php` | Publication d'annonce |
| POST | `api.php?action=message` | Envoi de message |
| POST | `api.php?action=visite` | Demande de visite |

## 📦 Installation locale

1. Clonez ce dépôt
2. Ouvrez `index.html` dans un navigateur

⚠️ Les annonces ne s'afficheront pas en local, car l'API est hébergée sur AwardSpace.

## 🔐 Sécurité

Le fichier `config.php` (contenant les identifiants de la base de données) n'est pas publié sur GitHub pour des raisons de sécurité. Un fichier `config.example.php` est fourni comme modèle.

## 👤 Auteur

**Votre Nom**
- GitHub : [@hanane-boughezraoune](https://github.com/hanane-boughezraoune)
- Email : boughezraoune.hanane@gmail.com


## 📄 Licence

Projet académique — libre d'utilisation pour démonstration.
