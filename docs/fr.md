# SIG Genève

Tarifs et compteurs d'électricité, d'eau et de gaz des SIG (Services Industriels de Genève), en Suisse.

## Installation

Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes, cherchez **SIG Genève** et cliquez sur **Installer**. Attendez le démarrage du conteneur.

## Configuration

Ouvrez l'onglet **Configuration**. Saisissez les tarifs de votre facture SIG en CHF : électricité et gaz au kWh, eau au m³. Vous pouvez aussi indiquer, par service, une URL https renvoyant le tarif en JSON (par exemple depuis le portail open data des SIG) et le nom du champ qui le contient : le tarif est alors lu en ligne (cloud) à l'intervalle choisi, sinon votre valeur manuelle est utilisée. Aucun compte ni mot de passe n'est nécessaire.

## Utilisation

L'intégration crée trois appareils : **SIG Électricité**, **SIG Eau** et **SIG Gaz**. Chacun a une valeur _tarif_ (CHF, actualisée régulièrement, avec historique) et une valeur _index_ (relevé du compteur en kWh ou m³) que vous renseignez avec l'action de scène ci-dessous.

## Scènes et tableaux de bord

**Déclencheur** _Tarif modifié_ : émis quand un tarif diffère du précédent (filtre par service ; variables `energy`, `price`, `previous_price`). **Actions** _Enregistrer un relevé de compteur_ (service et valeur, sortie `index`) et _Actualiser les tarifs_ (sortie `refreshed`). **Widget** _Aperçu SIG_ : tarifs et index en direct, source de chaque tarif et bouton d'actualisation.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-sig-geneve/issues).
