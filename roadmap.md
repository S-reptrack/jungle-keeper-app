# Roadmap

## Page publique du calculateur génétique
- [x] Ajouter une présentation publique et les liens d'inscription et Premium, sans ouvrir le calculateur.
- [x] Relier la présentation à l'accueil et au sitemap, avec une adresse de référencement propre.
- [x] Fournir et vérifier les neuf langues sur quatre largeurs (320, 390, 822 et 1280 px), l'inscription et le lien Premium ; cinq tests de traduction réussis.

## Sécurité — audit du 27/10/2026
- [x] Protéger les envois aux testeurs et le générateur marketing par un contrôle administrateur.
- [x] Désactiver les anciens envois d’authentification et récompenses de parrainage.
- [x] Restreindre les statistiques privées, sécuriser les retours de paiement et les exports, retirer les e-mails des journaux.
- [x] Vérifier les refus d’accès, les droits administrateur et la création authentifiée de paiement après correction.
- [ ] Vérifier le parcours Premium connecté dans l’aperçu — bloqué : la session valide côté service n’est pas conservée dans le navigateur de contrôle.

## Ajout de photos
- [x] Corriger le dossier privé utilisé par l’historique photo et remplacer le message d’erreur non traduit.
- [ ] Vérifier une vraie prise de photo sur iPhone — nécessite la prochaine version native et un essai sur l’appareil.

## 1. Accueil des nouveaux inscrits
- [x] Guide en 3 étapes à la première connexion
- [ ] E-mail de relance 3 jours après inscription sans reptile — bloqué : e-mail de relance non autorisé par le service d'e-mails de l'app

## 2. Inciter à Premium
- [x] Essai Premium offert 7 jours aux nouveaux inscrits
- [x] Message clair à 4/5 et 5/5 reptiles

## 6. Petits plus
- [x] Recherche + filtres (espèce, sexe, statut) dans la liste des reptiles
- [x] Export de toutes ses données en Excel (gratuit)
- [x] Mode sombre (existait déjà)

## 7. Page Premium dédiée
- [x] Nouvelle page /upgrade : avantages, tarifs, gestion de l'abonnement, en 16 langues
- [x] Prix regroupés dans un seul fichier (plus de saisie en double)
- [x] Prix Stripe vérifiés : les deux prix créent bien une vraie page de paiement Stripe (5,99 €/mois et 49,99 €/an)

## 8. Registre professionnel
- [x] Classement par date d'entrée, de la plus ancienne à la plus récente (naissances à l'élevage : date de naissance ; fiches sans date à la fin)

## 9. Refonte visuelle
- [x] Section contact repensée : textes en français, présentation aérée et bouton e-mail
- [x] Nouvelle palette « Émeraude moderne » (vert émeraude + fond crème + touche dorée), modes clair et sombre
- [x] Nouvelles polices : Sora (titres) et Manrope (texte)
- [x] Langues réduites à 9 : fr, en, es, de, pt, nl, pl, ja, zh (retrait de it, hi, pa, ta, th, id, ru)
- [x] Publier la refonte sur s-reptrack.app (publié le 27/10/2026 ; reste à la reprendre dans les versions iOS/Android)

## 10. Photos de reproduction
- [x] Ajouter des photos à une observation (accouplement, ponte…) à la création ou après coup
- [x] Album photos de reproduction visible sur la fiche des deux animaux du couple
- [x] Vérifier l’ajout de photos sur iPhone avec TestFlight — confirmé par l’utilisateur le 3 décembre 2026

## 11. Fin de l’offre du testeur inscrit le 15 janvier 2026
- [x] Fixer la fin de l’accès complet au 15 janvier 2027, avec le délai de sécurité de 7 jours déjà prévu
- [x] Avertir 30 jours avant que Premium sera nécessaire pour continuer à voir tous ses animaux
- [x] Vérifier que tous les animaux restent enregistrés et que seuls les 5 plus anciens restent visibles après le délai

## 12. Avis App Store après un mois
- [x] Inviter les utilisateurs iPhone ayant au moins un mois depuis l’inscription et le premier animal enregistré à laisser un avis avec la fenêtre officielle Apple
- [x] Vérifier les dates, l’absence de relances répétées et l’absence de demande sur navigateur ou Android — 9 tests réussis ; contrôle connecté indisponible (session non conservée)
- [ ] Vérifier la fenêtre Apple sur iPhone — nécessite une nouvelle version native ; TestFlight ne montre pas la demande réelle

## 13. Accueil « Aujourd'hui », repas groupés et terrariums
- [x] Accueil « Aujourd'hui » : repas à donner, soins à suivre, éclosions à surveiller, terrariums à vérifier
- [x] Enregistrer plusieurs repas en une seule fois (gratuit)
- [x] Suivi des terrariums : température, humidité, UVB, historique, animaux rattachés (Premium)
- [x] Terrariums ajoutés à l'export Excel et à la suppression de compte
- [x] Vérifier les trois écrans dans l’application connectée sur le web — parcours réels réussis le 4 décembre 2026
- [ ] Vérifier les trois écrans sur iPhone et Android — nécessite une nouvelle version native

## 14. Contrôle général du 4 décembre 2026
- [x] Contrôler les erreurs d’exécution, les 48 tests automatiques et les parcours connectés
- [x] Corriger le double renouvellement de session, le compteur santé et la présélection des repas dus ; vérifier le lien des alertes d’éclosion
- [x] Vérifier l’affichage mobile et ordinateur des nouvelles fonctions, sans débordement horizontal
- [x] Vérifier avec le compte propriétaire : 15 reptiles visibles et 5 soins actifs affichés, sans erreur réseau
- [x] Supprimer les données fictives créées pendant les contrôles

## 15. Affichage adapté à chaque appareil
- [x] Corriger les cartes et onglets administrateur qui dépassent sur iPhone.
- [x] Adapter le menu aux petits téléphones et aux tablettes et empêcher le déplacement horizontal de la page.
- [x] Vérifier les pages connectées sur 5 largeurs (320 à 1440 px), les 4 onglets administrateur et le menu des langues : aucun débordement de page, aucun déplacement horizontal ; 48 tests réussis.
- [ ] Confirmer le résultat sur l’application iPhone/iPad native — nécessite une nouvelle version et un essai sur l’appareil.

## 16. Débordement filmé dans TestFlight 1.0.15 (34)
- [x] Comparer la vidéo avec l’écran connecté : la vidéo conserve les anciens onglets sur une ligne, la correction actuelle les affiche sur deux lignes sur iPhone.
- [x] Renforcer la limitation horizontale à la racine de l’application et conserver `overflow-x: hidden` plutôt que `clip`.
- [x] Vérifier les quatre onglets connectés à cinq largeurs de 320 à 1440 px : aucun débordement ni déplacement horizontal, aucune erreur d’exécution ; 48 tests réussis.
- [ ] Confirmer sur iPhone avec une archive contenant les derniers fichiers — nécessite une nouvelle archive et un essai TestFlight.

## 17. Contrôle avant le build 36
- [x] Exécuter tous les contrôles automatiques et corriger les défauts confirmés : 62 tests réussis.
- [x] Vérifier les parcours principaux connectés, les neuf langues et l’absence de déplacement horizontal : ajout de deux animaux, repas groupé relu sur la fiche, alertes de terrarium et confidentialité contrôlés à 320/390 px.
- [x] Contrôler les signalements de sécurité et de Project monitoring : aucun constat en attente.
- [x] Remplacer le nom personnel par « S-reptrack » dans la page Confidentialité des 9 langues, à la demande de l’utilisateur.
- [x] Corriger les alertes de terrarium masquées sans reptile actif ou par un relevé partiel ; vérifié avec deux relevés réels et sans animal actif.
- [x] Empêcher les aliments incompatibles dans les repas groupés et traduire les résultats génétiques après changement de langue.
- [x] Traduire les types et tailles de proies dans la fiche santé PDF ; les 9 dictionnaires sont couverts par les tests.
- [ ] Confirmer sur iPhone/iPad avec le build 36 — nécessite l’archive native et un essai TestFlight.

## 18. Sécurité bloquante avant le build 36
- [x] Empêcher le détournement ou le forçage des transferts d’animaux et protéger tous les historiques associés ; modification directe refusée et acceptation normale vérifiées avec deux comptes temporaires.
- [x] Empêcher la consultation des rôles d’autres comptes et la modification des dates d’activité des testeurs.
- [x] Appliquer côté serveur la limite gratuite et les fonctions Premium (vente, transferts, généalogie, terrariums).
- [x] Restreindre les tarifs de paiement et utiliser l’adresse officielle pour les invitations de testeurs.
- [x] Conserver le verrouillage biométrique dans le trousseau sécurisé et exiger une authentification pour le désactiver ; essai iPhone toujours nécessaire.
- [ ] Terminer le contrôle de sécurité approfondi avant d’autoriser le build 36 — analyse relancée, résultat en attente ; contrôle rapide sans problème et 62 tests réussis.

## 19. Liste d’attente Android
- [x] Encart d’inscription sur l’accueil (tester, être prévenu, ou les deux) en neuf langues
- [x] Liste des inscriptions dans l’espace administrateur, onglet « Android »

## 20. Page publique Android
- [x] Créer /android, réutiliser l’inscription et ajouter le lien depuis l’accueil.
- [x] Traduire les nouveaux textes dans les neuf langues ; vérifier quatre largeurs, le lien depuis l’accueil et les erreurs du formulaire (sans nouvel envoi réel).
- [x] Ajouter la description SEO Android et vérifier les métadonnées dans les neuf langues ; retour à l’accueil également vérifié.
- [x] Relancer les contrôles SEO et lire leurs résultats : neuf contrôles de base réussis.
- [x] Analyse approfondie Android : clarifier les profils et retours attendus, faciliter l’inscription et corriger les informations de langue.
- [x] Vérifier les neuf langues, les métadonnées et l’affichage, puis relancer les contrôles de base : huit tests, douze parcours et neuf contrôles de base réussis.

## 21. Rappel sécurité — à partir du 4 janvier 2027
- [ ] Sortir les fichiers de construction du site public (`public/`) et réinitialiser la clé de signature de téléchargement dans Play Console — rappel demandé par l'utilisateur le 29/12/2026 pour le 04/01/2027.

## 22. Confirmation des adresses Android
- [x] E-mail avec lien unique (9 langues), statut « À confirmer » / « Confirmé » et renvoi depuis l’espace administrateur.
- [ ] Choisir et valider le domaine d’envoi des e-mails : l’ancien service refuse s-reptrack.app (réglages retirés le 22/04/2026) — attend l’utilisateur ; ensuite brancher l’envoi et tester un vrai e-mail. Les invitations de testeurs utilisent le même envoi.
