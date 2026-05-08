# Frontend Shopflow

Application frontend Angular 16.1.0 pour la plateforme e-commerce Shopflow.

Ce projet couvre le parcours client, vendeur et administrateur : navigation catalogue, authentification JWT, panier, commandes, gestion des produits, validation admin et tableau de bord.

## Objectif du projet

Le frontend est conçu comme une application Angular modulaire avec :

- des composants standalone,
- un rendu réactif avec `ChangeDetectionStrategy.OnPush` sur plusieurs écrans,
- une intégration HTTP complète avec le backend Spring Boot,
- une séparation claire entre composants, services, modèles et sécurité,
- un style visuel cohérent sur toutes les pages.

L’idée principale est de consommer l’API REST du backend Shopflow et de présenter une interface e-commerce complète pour trois rôles : `CUSTOMER`, `SELLER` et `ADMIN`.

## Stack technique

- Angular 16.1.0
- TypeScript
- Angular Material 16.1.0
- RxJS
- HttpClient
- JWT pour l’authentification
- CSS global + CSS de composants

## Lancer le projet

Depuis le dossier `frontend` :

```bash
npm install
npm start
```

L’application est ensuite disponible sur :

```text
http://localhost:4200/
```

## Construire le projet

```bash
npm run build
```

## Structure générale

```text
src/
  app/
	 pages/
	 services/
	 models/
	 guards/
	 interceptors/
  assets/
  styles.css
  main.ts
```

### Dossiers importants

- `pages/` : pages principales de l’application.
- `services/` : couche métier et appels API.
- `models/` : interfaces TypeScript partagées.
- `styles.css` : styles globaux et utilitaires visuels.

## Architecture fonctionnelle

L’application suit une architecture en couches :

1. **Pages / composants UI**
	- affichent les données,
	- gèrent les interactions utilisateur,
	- appellent les services.

2. **Services**
	- centralisent les appels HTTP,
	- encapsulent la logique métier côté frontend,
	- manipulent les réponses API.

3. **Modèles**
	- décrivent les structures de données,
	- permettent un typage fort,
	- servent de base au diagramme de classes.

4. **Interceptor HTTP**
	- ajoute le token JWT aux requêtes,
	- gère les réponses `401` et `403`.

5. **Guard / sécurité**
	- protège certaines routes selon le rôle utilisateur.

## Pages principales

### Home

- page d’accueil du catalogue,
- affichage des produits,
- navigation vers les détails produit,
- accès rapide au panier,
- accès vendeur si l’utilisateur a le rôle seller.

### Auth

- connexion,
- inscription,
- gestion des rôles lors de la création de compte,
- stockage des tokens et des informations utilisateur.

### Product detail

- détails complets d’un produit,
- images,
- avis,
- ajout au panier,
- actions liées à la session utilisateur.

### Cart

- affichage des articles du panier,
- modification des quantités,
- suppression d’un article,
- application d’un coupon,
- calcul du total,
- passage au checkout.

### Checkout

- sélection d’adresse,
- validation de commande,
- résumé final avant envoi.

### Orders

- historique des commandes du client,
- suivi des statuts.

### Seller products

- liste des produits du vendeur,
- ajout, modification et suppression,
- gestion des filtres,
- ouverture du formulaire produit dans une boîte de dialogue.

### Seller orders

- commandes reçues par le vendeur,
- changement de statut,
- recherche et filtrage.

### Admin dashboard

- vue globale de l’administration,
- statistiques,
- validation des produits en attente,
- gestion des utilisateurs,
- gestion des catégories,
- gestion des coupons,
- gestion des commandes.

## Services principaux

### AuthService

Responsabilités :

- connexion,
- inscription,
- rafraîchissement du token,
- déconnexion,
- stockage dans `localStorage`,
- vérification des rôles.

Relations importantes :

- utilisé par presque toutes les pages pour savoir si l’utilisateur est connecté,
- utilisé par l’interceptor pour récupérer le token,
- utilisé par les menus d’interface pour afficher les actions selon le rôle.

### ProductService

Responsabilités :

- récupération des produits,
- récupération d’un produit par identifiant,
- création,
- mise à jour,
- suppression,
- récupération des produits du vendeur,
- récupération des produits en attente.

### CartService

Responsabilités :

- chargement du panier,
- ajout d’un article,
- mise à jour d’une quantité,
- suppression d’un article,
- application ou suppression d’un coupon,
- diffusion de l’état du panier via `BehaviorSubject`.

### OrderService

Responsabilités :

- création de commande,
- consultation des commandes utilisateur,
- consultation des commandes vendeur,
- mise à jour du statut,
- annulation.

### CategoryService

Responsabilités :

- lecture des catégories,
- création,
- suppression,
- utilisé dans les produits et dans l’administration.

### CouponService

Responsabilités :

- liste des coupons,
- création,
- suppression,
- utilisé dans l’administration et le checkout.

### AdminService

Responsabilités :

- statistiques du tableau de bord,
- gestion des utilisateurs,
- gestion des produits,
- récupération des données globales de l’administration.

## Modèles de données

Les modèles sont définis dans `src/app/models/`.

### Modèles principaux

- `ApiResponse<T>` : enveloppe standard des réponses backend.
- `PageResponse<T>` : pagination générique.
- `Product` : produit vendu.
- `ProductCategory` : catégorie de produit.
- `ProductImage` : image associée à un produit.
- `ProductVariant` : variante d’un produit.

### Modèles métier côté services

- `UserData` / `AuthResponse` dans `AuthService`.
- `CartResponse` et `CartItem` dans `CartService`.
- `OrderResponse` et `OrderItem` dans `OrderService`.
- `UserResponse` et `DashboardStatsResponse` dans `AdminService`.

## Sécurité et authentification

### Fonctionnement général

1. L’utilisateur se connecte.
2. Le backend renvoie un `accessToken` et un `refreshToken`.
3. Le frontend stocke ces valeurs dans `localStorage`.
4. L’interceptor ajoute automatiquement `Authorization: Bearer <token>` à chaque requête.
5. En cas de `401`, le frontend tente un refresh.
6. En cas de `403`, l’utilisateur est redirigé ou bloqué selon le contexte.

### Rôles métier

- `CUSTOMER` : client qui achète.
- `SELLER` : vendeur qui gère ses produits et commandes.
- `ADMIN` : administrateur qui supervise tout le système.

## Interceptor HTTP

Le fichier `auth.interceptor.ts` est central.

Il sert à :

- injecter le token dans les requêtes,
- récupérer automatiquement un nouveau token via le refresh token,
- rediriger vers la page de connexion si la session n’est plus valide.

Dans un diagramme de classes, l’interceptor peut être vu comme une dépendance transversale qui interagit avec `AuthService` et `Router`.

## Routage

Le routing Angular relie les pages aux URLs.

Exemples de routes usuelles :

- `/` : accueil,
- `/login` : connexion,
- `/register` : inscription,
- `/cart` : panier,
- `/checkout` : validation,
- `/orders` : commandes client,
- `/seller/products` : produits vendeur,
- `/seller/orders` : commandes vendeur,
- `/admin/dashboard` : administration.

## Couche UI et composants réutilisables

Plusieurs pages utilisent des composants dialog ou des blocs réutilisables :

- formulaire produit vendeur,
- formulaire catégorie,
- formulaire coupon,
- menus d’utilisateur,
- cartes de statistiques,
- tableaux paginés ou filtrés.

## Comment lire ce projet pour faire un diagramme de classes

Si ton objectif est de construire un diagramme de classes propre, pars de 4 groupes :

### 1. Entités métier

Ce sont les modèles les plus importants :

- `Product`
- `ProductCategory`
- `ProductImage`
- `ProductVariant`
- `CartItem`
- `CartResponse`
- `OrderResponse`
- `OrderItem`
- `UserData`
- `UserResponse`
- `DashboardStatsResponse`

### 2. Services

Les services doivent être dessinés comme des classes dépendantes des modèles et de `HttpClient` :

- `AuthService`
- `ProductService`
- `CartService`
- `OrderService`
- `CategoryService`
- `CouponService`
- `AdminService`

### 3. Composants principaux

Les pages Angular peuvent être représentées comme des classes qui utilisent les services :

- `HomePageComponent`
- `AuthComponent`
- `CartComponent`
- `CheckoutComponent`
- `OrdersComponent`
- `SellerProductsComponent`
- `SellerOrdersComponent`
- `AdminDashboardComponent`

### 4. Composants dialog

Ils servent à créer ou modifier des données :

- `ProductFormComponent`
- `CategoryFormComponent`
- `CouponFormComponent`

## Relations UML suggérées

Voici les relations les plus logiques pour ton diagramme de classes :

- `AuthService` utilise `HttpClient`.
- `AuthService` maintient un `BehaviorSubject<UserData | null>`.
- `ProductService` manipule `Product` et `PageResponse<Product>`.
- `CartService` manipule `CartResponse` et `CartItem`.
- `OrderService` manipule `OrderResponse` et `OrderItem`.
- `AdminService` manipule `DashboardStatsResponse`, `UserResponse`, `Product`.
- `HomePageComponent` dépend de `ProductService` et `AuthService`.
- `CartComponent` dépend de `CartService`, `AuthService`, `Router`.
- `SellerProductsComponent` dépend de `ProductService`, `MatDialog`, `AuthService`, `Router`.
- `AdminDashboardComponent` dépend de `AdminService`, `ProductService`, `CategoryService`, `CouponService`, `OrderService`, `AuthService`, `MatDialog`, `Router`.
- `ProductFormComponent` dépend de `CategoryService`.
- `CategoryFormComponent` dépend de `CategoryService`.

## Exemple de regroupement pour le diagramme de classes

Tu peux organiser ton diagramme en 3 packages :

### Package `models`

- `Product`
- `ProductCategory`
- `ProductImage`
- `ProductVariant`
- `CartItem`
- `CartResponse`
- `OrderItem`
- `OrderResponse`
- `UserData`
- `UserResponse`
- `DashboardStatsResponse`

### Package `services`

- `AuthService`
- `ProductService`
- `CartService`
- `OrderService`
- `CategoryService`
- `CouponService`
- `AdminService`

### Package `components`

- `HomePageComponent`
- `AuthComponent`
- `CartComponent`
- `CheckoutComponent`
- `OrdersComponent`
- `SellerProductsComponent`
- `SellerOrdersComponent`
- `AdminDashboardComponent`
- `ProductFormComponent`
- `CategoryFormComponent`
- `CouponFormComponent`

## Données importantes à retenir

- Les réponses API sont presque toujours enveloppées par `ApiResponse<T>`.
- Beaucoup d’écrans s’appuient sur `BehaviorSubject` ou des `Observable`.
- Le rôle utilisateur est central dans l’affichage des menus et des pages.
- Le `localStorage` est le point de persistance principal côté frontend.
- Les formulaires dialog permettent de créer/modifier sans quitter la page.

## Commandes utiles

```bash
npm install
npm start
npm run build
```

## Conseils pour dessiner le diagramme de classes

1. Commence par les modèles de données.
2. Ajoute ensuite les services.
3. Relie chaque composant aux services qu’il consomme.
4. N’oublie pas les dépendances transversales : `AuthService`, `Router`, `MatDialog`, `HttpClient`.
5. Représente les collections avec des relations `1..*` ou `0..*` selon le cas.
6. Garde `ApiResponse<T>` comme une classe/générique utilitaire centrale.

## Remarques techniques

- Le projet utilise beaucoup de composants standalone, donc il n’y a pas de gros module fonctionnel unique.
- Les styles sont un mélange de CSS global et de CSS de composant.
- Certaines interfaces utilisent Angular Material pour les dialogues, menus, tableaux et sélecteurs.
- Le backend doit être démarré en parallèle pour que la plupart des pages fonctionnent réellement.

## Résumé rapide

Shopflow Frontend est une SPA Angular e-commerce structurée autour de :

- des modèles typés,
- des services métier,
- des pages métier selon le rôle,
- une authentification JWT,
- des dialogues Material pour la création/modification,
- un tableau de bord admin complet.

Ce README doit te permettre de comprendre le rôle de chaque classe et de construire ensuite un diagramme de classes cohérent.
