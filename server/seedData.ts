export interface SeedMedia {
  id: string;
  type: 'image' | 'video';
  url: string;
  storage_key: string;
  nom_fichier: string;
  texte_alternatif: string;
  largeur: number;
  hauteur: number;
  poids: number;
}

export interface SeedFamily {
  id: string;
  slug: string;
  nom: string;
  pole: 'Création et Design' | 'Marquage et Impression';
  position: number;
  resume: string;
  description_longue: string;
  media_couverture_id: string;
}

export interface SeedSubService {
  familleSlug: string;
  slug: string;
  nom: string;
  description: string;
  options: Array<{ label: string; valeurs: string[] }>;
  usages: string[];
}

export const SEED_MEDIA: SeedMedia[] = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    type: 'image',
    url: '/src/assets/images/hero_concam_atelier_clean_1796349605526.jpg',
    storage_key: 'seed/hero_concam_atelier_clean.jpg',
    nom_fichier: 'atelier-concam-conakry.jpg',
    texte_alternatif: 'Atelier de création graphique et studio de production de l’Agence CONCAM à Kaloum, Conakry',
    largeur: 1920,
    hauteur: 1080,
    poids: 420000,
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    type: 'image',
    url: '/src/assets/images/pole_creation_design_1796348754325.jpg',
    storage_key: 'seed/pole_creation_design.jpg',
    nom_fichier: 'pole-creation-design-papeterie.jpg',
    texte_alternatif: 'Assortiment de papeterie corporative, cartes de visite et chemises à rabats sur fond clair avec accents rouges',
    largeur: 1200,
    hauteur: 900,
    poids: 310000,
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    type: 'image',
    url: '/src/assets/images/pole_marquage_impression_1796348756355.jpg',
    storage_key: 'seed/pole_marquage_impression.jpg',
    nom_fichier: 'objets-publicitaires-marquage.jpg',
    texte_alternatif: 'Objets publicitaires personnalisés CONCAM : mug, polo brodé, clé USB, sac tote et coffret cadeau rouge',
    largeur: 1200,
    hauteur: 900,
    poids: 340000,
  },
  {
    id: '11111111-1111-4111-8111-111111111104',
    type: 'image',
    url: '/src/assets/images/salon_evenementiel_booth_1796348754790.jpg',
    storage_key: 'seed/salon_evenementiel_booth.jpg',
    nom_fichier: 'stand-salon-evenementiel.jpg',
    texte_alternatif: 'Stand modulaire d’exposition et dispositifs événementiels blancs et rouges avec roll-ups et comptoir d’accueil',
    largeur: 1920,
    hauteur: 1080,
    poids: 390000,
  },
  {
    id: '11111111-1111-4111-8111-111111111105',
    type: 'image',
    url: '/src/assets/images/signaletique_enseigne_1796348756503.jpg',
    storage_key: 'seed/signaletique_enseigne.jpg',
    nom_fichier: 'signaletique-entreprise-enseigne-led.jpg',
    texte_alternatif: 'Enseigne lumineuse 3D et totem directionnel en aluminium brossé et rouge pour hall d’entreprise',
    largeur: 1200,
    hauteur: 900,
    poids: 360000,
  },
  {
    id: '11111111-1111-4111-8111-111111111106',
    type: 'image',
    url: '/src/assets/images/magazine_reussite_cover_1796348757234.jpg',
    storage_key: 'seed/magazine_reussite_cover.jpg',
    nom_fichier: 'magazine-reussite-edition.jpg',
    texte_alternatif: 'Couverture imprimée du magazine Réussite consacré à l’entrepreneuriat et au leadership guinéen',
    largeur: 900,
    hauteur: 1200,
    poids: 280000,
  },
  {
    id: '11111111-1111-4111-8111-111111111201',
    type: 'video',
    url: '/videos/concam-atelier-showreel.mp4',
    storage_key: 'seed/concam-atelier-showreel.mp4',
    nom_fichier: 'concam-atelier-showreel.mp4',
    texte_alternatif: 'Showreel vidéo panoramique des réalisations et ateliers de l’Agence CONCAM à Conakry',
    largeur: 1280,
    hauteur: 720,
    poids: 1240000,
  },
  {
    id: '11111111-1111-4111-8111-111111111202',
    type: 'video',
    url: '/videos/concam-motion-portrait-1.mp4',
    storage_key: 'seed/concam-motion-portrait-1.mp4',
    nom_fichier: 'concam-motion-portrait-1.mp4',
    texte_alternatif: 'Vidéo motion design portrait — Pôle Création, Signalétique et Identité Visuelle CONCAM',
    largeur: 540,
    hauteur: 960,
    poids: 252000,
  },
  {
    id: '11111111-1111-4111-8111-111111111203',
    type: 'video',
    url: '/videos/concam-motion-portrait-2.mp4',
    storage_key: 'seed/concam-motion-portrait-2.mp4',
    nom_fichier: 'concam-motion-portrait-2.mp4',
    texte_alternatif: 'Vidéo motion design portrait — Pôle Marquage, Objets Publicitaires et Magazine Réussite',
    largeur: 540,
    hauteur: 960,
    poids: 245000,
  },
];

export const SEED_FAMILIES: SeedFamily[] = [
  {
    id: '22222222-2222-4222-8222-222222222201',
    slug: 'objets-publicitaires',
    nom: 'Objets publicitaires',
    pole: 'Marquage et Impression',
    position: 1,
    resume: 'Textiles brodés, clés USB, stylos, mugs et coffrets cadeaux d’entreprise personnalisés.',
    description_longue:
      'Renforcez durablement la présence de votre marque auprès de vos clients, partenaires et collaborateurs. Notre atelier de marquage maîtrise la sérigraphie, la tampographie, la gravure laser, la broderie et la sublimation pour transformer chaque objet du quotidien en ambassadeur fidèle de votre identité visuelle.',
    media_couverture_id: '11111111-1111-4111-8111-111111111103',
  },
  {
    id: '22222222-2222-4222-8222-222222222202',
    slug: 'decoration-numerique',
    nom: 'Décoration numérique',
    pole: 'Création et Design',
    position: 2,
    resume: 'Vitrophanie, total covering véhicules, stickers découpés et habillage mural sur mesure.',
    description_longue:
      'Habillez vos espaces professionnels, vitrines commerciales et flottes automobiles avec des impressions numériques haute définition résistantes au climat tropical. Du lettrage mural en relief au papier peint personnalisé, nos équipes assurent la conception graphique, l’impression grand format et la pose soignée sur site.',
    media_couverture_id: '11111111-1111-4111-8111-111111111101',
  },
  {
    id: '22222222-2222-4222-8222-222222222203',
    slug: 'salon-et-evenementiel',
    nom: 'Salon et événementiel',
    pole: 'Marquage et Impression',
    position: 3,
    resume: 'Stands modulaires, comptoirs d’accueil, photocalls, badges et kits de conférence.',
    description_longue:
      'Faites rayonner votre institution lors des foires, forums économiques, inaugurations et séminaires à Conakry et dans toute la sous-région. CONCAM conçoit et déploie des structures légères, réutilisables et prêtes à installer pour garantir une visibilité immédiate et mémorable à chaque prise de parole.',
    media_couverture_id: '11111111-1111-4111-8111-111111111104',
  },
  {
    id: '22222222-2222-4222-8222-222222222204',
    slug: 'presentoirs-et-affichage',
    nom: 'Présentoirs et affichage',
    pole: 'Marquage et Impression',
    position: 4,
    resume: 'Roll-ups, drapeaux oriflammes, bâches grand format, caissons lumineux et totems.',
    description_longue:
      'Captez l’attention en intérieur comme en extérieur grâce à une gamme complète de supports d’affichage grand format. Nos structures aluminium et nos toiles haute résistance offrent un rendu colorimétrique fidèle à votre charte graphique et une excellente tenue mécanique dans le temps.',
    media_couverture_id: '11111111-1111-4111-8111-111111111104',
  },
  {
    id: '22222222-2222-4222-8222-222222222205',
    slug: 'signaletique-entreprise',
    nom: 'Signalétique d’entreprise',
    pole: 'Création et Design',
    position: 5,
    resume: 'Enseignes LED, plaques professionnelles, fléchage directionnel et sécurité incendie.',
    description_longue:
      'Structurez l’accueil, l’orientation et la sécurité au sein de vos sièges sociaux, banques, mines, hôtels et administrations. De l’enseigne lumineuse de façade aux plaques de portes et plans d’évacuation normalisés, nos réalisations conjuguent robustesse industrielle et élégance architecturale.',
    media_couverture_id: '11111111-1111-4111-8111-111111111105',
  },
  {
    id: '22222222-2222-4222-8222-222222222206',
    slug: 'impression-papier',
    nom: 'Impression papier',
    pole: 'Marquage et Impression',
    position: 6,
    resume: 'Cartes de visite, flyers, brochures reliées, papeterie, chemises à rabats et carnets.',
    description_longue:
      'L’imprimerie numérique et offset au service de votre crédibilité commerciale. Nous sélectionnons des papiers couchés, texturés ou recyclés et proposons des finitions haut de gamme — pelliculage mat ou soft-touch, vernis sélectif, dorure à chaud, reliure dos carré collé — pour sublimer tous vos imprimés.',
    media_couverture_id: '11111111-1111-4111-8111-111111111102',
  },
  {
    id: '22222222-2222-4222-8222-222222222207',
    slug: 'presse-et-medias',
    nom: 'Presse et médias',
    pole: 'Création et Design',
    position: 7,
    resume: 'Magazine Réussite, publi-reportages, journaux internes et couverture éditoriale.',
    description_longue:
      'Éditrice du magazine « Réussite » depuis octobre 2016, l’Agence CONCAM met son expertise journalistique et éditoriale au service des dirigeants, entrepreneurs et institutions. Nous accompagnons la conception de vos journaux internes, bilans annuels et campagnes de visibilité presse à forte valeur ajoutée.',
    media_couverture_id: '11111111-1111-4111-8111-111111111106',
  },
];

// Exact 68 sub-services distributed as:
// objets-publicitaires: 12
// decoration-numerique: 10
// salon-et-evenementiel: 9
// presentoirs-et-affichage: 11
// signaletique-entreprise: 13
// impression-papier: 10
// presse-et-medias: 3
// Total: 12 + 10 + 9 + 11 + 13 + 10 + 3 = 68
export const SEED_SUB_SERVICES: SeedSubService[] = [
  // 1. OBJETS PUBLICITAIRES (12)
  {
    familleSlug: 'objets-publicitaires',
    slug: 'stylos-personnalises',
    nom: 'Stylos personnalisés',
    description:
      'Indispensables lors des séminaires, signatures et campagnes terrain, nos stylos publicitaires assurent une visibilité quotidienne à votre marque. Disponibles en corps plastique recyclé, métal brossé ou finition soft-touch avec attributs chromés. Le marquage par tampographie haute précision ou gravure laser restitue fidèlement votre logo même sur les tracés les plus fins.',
    options: [
      { label: 'Matières', valeurs: ['ABS brillant', 'Métal gravé', 'Bambou écologique', 'Soft-touch'] },
      { label: 'Technique de marquage', valeurs: ['Tampographie 1-4 couleurs', 'Gravure laser', 'Impression UV'] },
      { label: 'Conditionnement', valeurs: ['Boîte de 50', 'Boîte de 100', 'Étui individuel VIP'] },
    ],
    usages: ['Entreprises', 'Formations', 'Événements', 'Cadeaux'],
  },
  {
    familleSlug: 'objets-publicitaires',
    slug: 'porte-cles-publicitaires',
    nom: 'Porte-clés publicitaires',
    description:
      'Utiles et durables, les porte-clés personnalisés accompagnent vos clients à chaque déplacement. Nous proposons des modèles en métal chromé, cuir synthétique, acrylique transparent ou PVC souple moulé sur mesure à la forme de votre logo. Chaque pièce bénéficie d’une finition soignée et d’un anneau renforcé pour une tenue irréprochable dans le temps.',
    options: [
      { label: 'Matériaux', valeurs: ['Métal & simili-cuir', 'Acier brossé', 'PVC souple 2D/3D', 'Acrylique'] },
      { label: 'Marquage', valeurs: ['Gravure laser', 'Doming résine', 'Impression quadri'] },
      { label: 'Quantités minimales', valeurs: ['50 pièces', '100 pièces', '500 pièces'] },
    ],
    usages: ['Entreprises', 'Fidélisation', 'Cadeaux', 'Événements'],
  },
  {
    familleSlug: 'objets-publicitaires',
    slug: 'cles-usb-personnalisees',
    nom: 'Clés USB personnalisées',
    description:
      'Support idéal pour remettre vos dossiers de presse, rapports annuels, catalogues ou supports de formation. Nos clés USB sont équipées de puces mémoire certifiées garantissant des débits fiables et durables. Vous pouvez choisir entre les formats carte de visite ultra-plate, pivotante classique, métal gravé ou bois naturel avec pré-chargement possible de vos fichiers.',
    options: [
      { label: 'Capacités mémoire', valeurs: ['8 Go', '16 Go', '32 Go', '64 Go'] },
      { label: 'Modèles', valeurs: ['Twister métal/gomme', 'Carte crédit slim', 'Métal élégance', 'Bambou'] },
      { label: 'Personnalisation', valeurs: ['Impression UV quadri', 'Gravure laser', 'Pré-chargement données'] },
    ],
    usages: ['Entreprises', 'Formations', 'Événements', 'Cadeaux'],
  },
  {
    familleSlug: 'objets-publicitaires',
    slug: 'mugs-et-tasses-personnalises',
    nom: 'Mugs et tasses personnalisés',
    description:
      'Parfaits pour équiper vos bureaux ou offrir un souvenir chaleureux à vos clients et partenaires. Nos mugs en céramique haute qualité résistent parfaitement aux lavages répétés tout en conservant l’éclat de vos visuels. Disponibles en blanc pur, intérieur coloré rouge CONCAM ou modèle magique thermoréactif révélant votre message au contact de la chaleur.',
    options: [
      { label: 'Modèles', valeurs: ['Céramique 330 ml blanc', 'Intérieur & anse rouge', 'Mug magique noir', 'Tasse espresso'] },
      { label: 'Impression', valeurs: ['Sublimation panoramique', 'Sérigraphie', 'Emballage boîte individuelle'] },
    ],
    usages: ['Entreprises', 'Cadeaux', 'Fidélisation'],
  },
  {
    familleSlug: 'objets-publicitaires',
    slug: 't-shirts-et-polos-personnalises',
    nom: 'T-shirts et polos personnalisés',
    description:
      'Unifiez l’image de vos équipes sur le terrain, en boutique ou lors de campagnes promotionnelles d’envergure. Nous fournissons des t-shirts 100 % coton peigné et des polos en maille piquée respirante adaptés au climat guinéen. Le marquage est réalisé en broderie haute densité, flocage flex ou sérigraphie multi-couleurs sur poitrine, dos et manches.',
    options: [
      { label: 'Tailles disponibles', valeurs: ['S', 'M', 'L', 'XL', '2XL', '3XL'] },
      { label: 'Coloris principaux', valeurs: ['Blanc', 'Rouge CONCAM', 'Noir', 'Gris anthracite', 'Bleu marine'] },
      { label: 'Marquage', valeurs: ['Broderie cœur & dos', 'Sérigraphie', 'Transfert DTF haute tenue'] },
    ],
    usages: ['Entreprises', 'Événements', 'Formations'],
  },
  {
    familleSlug: 'objets-publicitaires',
    slug: 'casquettes-et-chapeaux-publicitaires',
    nom: 'Casquettes et chapeaux publicitaires',
    description:
      'Visibles de loin lors des opérations extérieures, événements sportifs et caravanes commerciales. Nos casquettes à 5 ou 6 panneaux en coton brossé lourd offrent un confort optimal et un réglage arrière par boucle métallique ou velcro. La personnalisation en broderie 3D ou transfert garantit une excellente tenue sous le soleil.',
    options: [
      { label: 'Modèles', valeurs: ['5 panneaux coton', '6 panneaux brodée', 'Trucker filet', 'Bob événementiel'] },
      { label: 'Coloris', valeurs: ['Rouge', 'Blanc', 'Noir', 'Bicolore sur mesure'] },
      { label: 'Finition', valeurs: ['Broderie plate', 'Broderie 3D relief', 'Transfert sérigraphique'] },
    ],
    usages: ['Événements', 'Entreprises', 'Fidélisation'],
  },
  {
    familleSlug: 'objets-publicitaires',
    slug: 'sacs-shopping-et-tote-bags',
    nom: 'Sacs shopping et tote bags',
    description:
      'Offrez un contenant réutilisable et valorisant lors de vos salons, conférences et remises de dossiers. Nous réalisons des tote bags en toile de coton épaisse, des sacs non-tissés économiques et des sacs papier kraft pelliculés à poignées cordelières. Chaque sac devient un support publicitaire mobile circulant dans toute la ville de Conakry.',
    options: [
      { label: 'Matières', valeurs: ['Coton 140-280 g/m²', 'Intissé (non-woven)', 'Kraft luxe pelliculé'] },
      { label: 'Formats', valeurs: ['38 x 42 cm standard', 'À soufflet large', 'Format bouteille / dossier'] },
      { label: 'Impression', valeurs: ['Sérigraphie 1 à 4 couleurs', 'Quadri numérique'] },
    ],
    usages: ['Événements', 'Formations', 'Entreprises', 'Fidélisation'],
  },
  {
    familleSlug: 'objets-publicitaires',
    slug: 'agendas-et-carnets-de-notes',
    nom: 'Agendas et carnets de notes',
    description:
      'Le cadeau d’affaires de fin d’année par excellence pour accompagner dirigeants et partenaires tout au long de l’exercice. Couverture rigide en simili-cuir ou carton texturé avec élastique de fermeture, ruban marque-page et pages intérieures personnalisables aux couleurs de votre entreprise. Le marquage à chaud en creux ou dorure confère un prestige immédiat.',
    options: [
      { label: 'Formats', valeurs: ['A4 Direction', 'A5 Classique', 'Poche A6'] },
      { label: 'Personnalisation', valeurs: ['Embossage à chaud', 'Sérigraphie couverture', 'Pages de garde dédiées'] },
      { label: 'Coloris couverture', valeurs: ['Rouge bordeaux', 'Noir mat', 'Anthracite', 'Blanc'] },
    ],
    usages: ['Cadeaux', 'Entreprises', 'Fidélisation', 'Formations'],
  },
  {
    familleSlug: 'objets-publicitaires',
    slug: 'power-banks-personnalises',
    nom: 'Power banks personnalisés',
    description:
      'Alliez utilité technologique et image moderne grâce à nos batteries externes personnalisées haute capacité. Conçues avec des cellules sécurisées contre les surtensions, elles offrent plusieurs charges complètes pour smartphones et tablettes. Le boîtier en aluminium brossé ou finition caoutchoutée met en valeur votre logo gravé au laser ou lumineux.',
    options: [
      { label: 'Capacités', valeurs: ['5 000 mAh slim', '10 000 mAh standard', '20 000 mAh charge rapide'] },
      { label: 'Connectiques', valeurs: ['USB-C & USB-A', 'Charge sans fil MagSafe', 'Câbles intégrés'] },
      { label: 'Marquage', valeurs: ['Gravure laser rétroéclairée', 'Impression UV'] },
    ],
    usages: ['Cadeaux', 'Entreprises', 'Fidélisation'],
  },
  {
    familleSlug: 'objets-publicitaires',
    slug: 'parapluies-publicitaires',
    nom: 'Parapluies publicitaires',
    description:
      'Indispensables durant la saison des pluies guinéenne, nos parapluies offrent une surface d’exposition exceptionnelle dans les rues de Conakry. Équipés de baleines renforcées anti-vent en fibre de verre et d’une toile pongée imperméable à séchage rapide. Nous imprimons votre identité sur un, deux ou quatre panneaux avec précision et contraste élevé.',
    options: [
      { label: 'Modèles', valeurs: ['Golf grand diamètre 130 cm', 'Ville automatique', 'Pliant compact sac'] },
      { label: 'Zones de marquage', valeurs: ['1 panneau', '2 panneaux opposés', '4 panneaux + fourreau'] },
    ],
    usages: ['Cadeaux', 'Fidélisation', 'Entreprises'],
  },
  {
    familleSlug: 'objets-publicitaires',
    slug: 'gourdes-et-bouteilles-isothermes',
    nom: 'Gourdes et bouteilles isothermes',
    description:
      'Écoresponsables et très appréciées au quotidien, nos gourdes à double paroi en acier inoxydable conservent les boissons fraîches 24 heures et chaudes 12 heures. Leur revêtement thermolaqué mat accepte une gravure laser circulaire élégante qui ne s’efface jamais. Un support idéal pour vos programmes RSE, équipes de terrain et coffrets de bienvenue.',
    options: [
      { label: 'Contenances', valeurs: ['500 ml', '750 ml', '1 Litre'] },
      { label: 'Finitions', valeurs: ['Acier brossé', 'Rouge mat poudré', 'Noir mat', 'Blanc laqué'] },
      { label: 'Marquage', valeurs: ['Gravure laser 360°', 'Impression UV rotative'] },
    ],
    usages: ['Cadeaux', 'Entreprises', 'Événements', 'Fidélisation'],
  },
  {
    familleSlug: 'objets-publicitaires',
    slug: 'coffrets-cadeaux-entreprise',
    nom: 'Coffrets cadeaux d’entreprise',
    description:
      'Composez des coffrets sur mesure réunissant vos objets phares : stylo métal, carnet, clé USB, mug ou bouteille isotherme dans un écrin rigide aimanté avec mousse découpée. Chaque coffret est pensé comme une expérience de marque complète, de la carte de remerciement personnalisée au fourreau extérieur imprimé à vos couleurs.',
    options: [
      { label: 'Compositions types', valeurs: ['Duo Stylo + Carnet', 'Trio Business + Clé USB', 'Coffret Prestige 5 pièces'] },
      { label: 'Écrin', valeurs: ['Boîte aimantée mousse découpée', 'Fourreau imprimé quadri'] },
    ],
    usages: ['Cadeaux', 'Fidélisation', 'Entreprises'],
  },

  // 2. DÉCORATION NUMÉRIQUE (10)
  {
    familleSlug: 'decoration-numerique',
    slug: 'stickers-et-autocollants-decoupes',
    nom: 'Stickers et autocollants découpés',
    description:
      'Imprimés sur vinyle polymère haute durabilité et découpés à la forme exacte de votre visuel grâce à nos traceurs de précision. Résistants à l’eau, aux UV et aux frottements, nos autocollants s’appliquent sur emballages, ordinateurs, équipements industriels ou supports promotionnels. Disponibles en finition brillante, mate ou transparente avec pose facile sans bulles.',
    options: [
      { label: 'Types de vinyle', valeurs: ['Blanc brillant', 'Blanc mat', 'Transparent', 'Haute adhérence'] },
      { label: 'Découpe', valeurs: ['À la forme (mi-chair)', 'À l’unité (pleine chair)', 'En planche'] },
    ],
    usages: ['Entreprises', 'Événements', 'Fidélisation'],
  },
  {
    familleSlug: 'decoration-numerique',
    slug: 'papier-peint-personnalise',
    nom: 'Papier peint personnalisé',
    description:
      'Transformez vos salles de réunion, halls d’accueil et bureaux de direction en espaces immersifs à l’image de votre marque. Nous imprimons sur revêtement mural intissé lavable, sans raccord visible et certifié résistant au feu. Nos graphistes adaptent vos visuels, frises historiques ou motifs géométriques aux dimensions exactes de chaque mur.',
    options: [
      { label: 'Textures', valeurs: ['Lisse mat', 'Grain toile textile', 'Effet béton / sable'] },
      { label: 'Prestation', valeurs: ['Création graphique + impression', 'Pose complète par nos équipes'] },
    ],
    usages: ['Entreprises', 'Événements'],
  },
  {
    familleSlug: 'decoration-numerique',
    slug: 'adhesifs-vitrine-et-vitrophanie',
    nom: 'Adhésifs vitrine et vitrophanie',
    description:
      'Valorisez vos façades commerciales, agences bancaires et points de vente tout en informant les passants sur vos horaires et offres. Nous réalisons des vinyles micro-perforés laissant passer la lumière intérieure, du lettrage découpé dans la masse et des visuels grand format posés par l’intérieur ou l’extérieur. Une communication visuelle percutante dès le premier regard.',
    options: [
      { label: 'Supports', valeurs: ['Vinyle micro-perforé One-Way', 'Lettrage teinté masse', 'Vinyle plein quadri'] },
      { label: 'Protection', valeurs: ['Lamination anti-UV mate ou brillante'] },
    ],
    usages: ['Entreprises', 'Événements'],
  },
  {
    familleSlug: 'decoration-numerique',
    slug: 'total-covering-et-marquage-vehicules',
    nom: 'Total covering et marquage véhicules',
    description:
      'Transformez chaque véhicule de votre flotte — berlines, pick-up, utilitaires ou camions — en panneau publicitaire mobile à travers toute la Guinée. Nous utilisons exclusivement des films coulés conformables haute performance épousant courbes et nervures sans décollement. Du simple marquage lettré sur portières au total covering intégral, la pose est réalisée dans nos ateliers dédiés.',
    options: [
      { label: 'Formules', valeurs: ['Kit lettrage simple', 'Semi-covering latéral & arrière', 'Total covering intégral'] },
      { label: 'Film utilisé', valeurs: ['Vinyle coulé 3M / Avery anti-UV', 'Micro-perforé lunette arrière'] },
    ],
    usages: ['Entreprises', 'Événements'],
  },
  {
    familleSlug: 'decoration-numerique',
    slug: 'tableaux-et-toiles-canvas',
    nom: 'Tableaux et toiles canvas',
    description:
      'Mettez en scène vos photographies de réalisations, portraits institutionnels ou visuels artistiques sur véritable toile de coton tendue sur châssis bois. Nos encres pigmentaires offrent des noirs profonds, des rouges intenses et une fidélité muséale sans reflet. Idéal pour habiller durablement vos couloirs, salles d’attente et bureaux exécutifs.',
    options: [
      { label: 'Formats standards', valeurs: ['40 x 60 cm', '60 x 90 cm', '80 x 120 cm', 'Triptyque sur mesure'] },
      { label: 'Châssis', valeurs: ['Bois épaisseur 2 cm', 'Bois galerie 4 cm', 'Caisse américaine'] },
    ],
    usages: ['Entreprises', 'Cadeaux'],
  },
  {
    familleSlug: 'decoration-numerique',
    slug: 'lettrage-mural-3d',
    nom: 'Lettrage mural 3D',
    description:
      'Donnez du relief et de la prestance à votre logo dès l’entrée de votre siège social ou de votre salle de conférence. Découpé numériquement au laser ou à la fraiseuse CNC dans du PVC expansé, du Plexiglas teinté ou de l’aluminium composite brossé. Le montage s’effectue au millimètre près sur gabarit de pose, directement collé ou monté sur entretoises.',
    options: [
      { label: 'Matériaux', valeurs: ['PVC Forex 10 à 20 mm', 'Plexiglas brillant', 'Alucobond brossé or/argent/rouge'] },
      { label: 'Fixation', valeurs: ['Adhésif double-face industriel', 'Entretoises inox déportées'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'decoration-numerique',
    slug: 'films-depolis-et-intimite',
    nom: 'Films dépolis et intimité',
    description:
      'Préservez la confidentialité de vos salles de réunion et bureaux vitrés sans sacrifier la luminosité naturelle. Le film dépoli effet verre sablé peut être posé en bande continue, découpé en motifs géométriques ou évidé à la forme de votre logo. Une solution architecturale discrète, élégante et facile à renouveler.',
    options: [
      { label: 'Découpe', valeurs: ['Bandes architecturales', 'Logo évidé en négatif', 'Motifs géométriques sur mesure'] },
      { label: 'Hauteur de laize', valeurs: ['Jusqu’à 152 cm en un seul tenant'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'decoration-numerique',
    slug: 'habillage-de-bureaux-et-open-space',
    nom: 'Habillage de bureaux et open-space',
    description:
      'Créez un environnement de travail stimulant qui reflète la culture et les valeurs de votre organisation. Nous combinons signalétique intérieure, citations murales, fresques graphiques et panneaux acoustiques imprimés pour structurer les open-spaces. Chaque projet fait l’objet d’un relevé de cotes précis et d’une maquette d’intégration en situation réelle.',
    options: [
      { label: 'Éléments inclus', valeurs: ['Visite technique & relevé', 'Planche d’ambiance 3D', 'Fabrication & pose week-end'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'decoration-numerique',
    slug: 'decoration-de-stands-interieurs',
    nom: 'Décoration de stands intérieurs',
    description:
      'Habillez vos corners commerciaux en galerie marchande, halls d’hôtels ou agences partenaires avec des adhésifs et panneaux imprimés sur mesure. Nous adaptons les supports aux contraintes de démontage propre sans détérioration des surfaces existantes. Une prestation clé en main pour vos lancements de produits et campagnes saisonnières.',
    options: [
      { label: 'Adhésifs', valeurs: ['Colle enlevable courte durée', 'PVC aimanté interchangeable'] },
    ],
    usages: ['Événements', 'Entreprises'],
  },
  {
    familleSlug: 'decoration-numerique',
    slug: 'signaletique-decorative-sur-mesure',
    nom: 'Signalétique décorative sur mesure',
    description:
      'Alliez repérage fonctionnel et esthétique contemporaine grâce à des créations graphiques personnalisées pour hôtels, cliniques, écoles et sièges d’entreprises. Nous associons bois, métal, verre acrylique et impression UV directe pour créer des pièces uniques. Chaque ensemble est conçu en cohérence absolue avec votre identité de marque.',
    options: [
      { label: 'Supports mixtes', valeurs: ['Plexi + aluminium brossé', 'Bois + lettrage relief', 'Impression UV directe'] },
    ],
    usages: ['Entreprises'],
  },

  // 3. SALON ET ÉVÉNEMENTIEL (9)
  {
    familleSlug: 'salon-et-evenementiel',
    slug: 'stands-modulaires-et-parapluies',
    nom: 'Stands modulaires et parapluies',
    description:
      'Déployez en quelques minutes un mur d’image spectaculaire de 3 à 6 mètres grâce à nos stands parapluies courbes ou droits. La structure en aluminium accordéon se verrouille sans outil et reçoit des lés magnétiques ou une housse textile tendue infroissable lavable en machine. Livré en valise de transport à roulettes faisant également office de comptoir d’accueil.',
    options: [
      { label: 'Dimensions', valeurs: ['3 x 3 modules (2,3 x 2,3 m)', '3 x 4 modules (3 x 2,3 m)', 'Stand modulaire sur mesure'] },
      { label: 'Habillage', valeurs: ['Textile tendu M1 anti-feu', 'Panneaux PVC magnétiques'] },
      { label: 'Accessoires', valeurs: ['Spots LED inclus', 'Valise-comptoir de transport'] },
    ],
    usages: ['Événements', 'Entreprises'],
  },
  {
    familleSlug: 'salon-et-evenementiel',
    slug: 'comptoirs-accueil-personnalises',
    nom: 'Comptoirs d’accueil personnalisés',
    description:
      'Accueillez vos visiteurs avec professionnalisme devant un comptoir portable stable, doté d’une étagère intérieure dissimulée pour stocker vos brochures et échantillons. Montage rapide en moins de trois minutes et visuel interchangeable pour réutiliser la structure d’un événement à l’autre. Plateau supérieur élégant disponible en finition bois, blanc ou noir.',
    options: [
      { label: 'Modèles', valeurs: ['Comptoir droit compact', 'Comptoir courbe grand format', 'Comptoir valise convertible'] },
      { label: 'Visuel', valeurs: ['Impression quadri interchangeable', 'Jupe textile tendue'] },
    ],
    usages: ['Événements', 'Entreprises'],
  },
  {
    familleSlug: 'salon-et-evenementiel',
    slug: 'arches-et-totems-evenementiels',
    nom: 'Arches et totems événementiels',
    description:
      'Matérialisez l’entrée de vos cérémonies, marathons, foires commerciales et journées portes ouvertes avec des arches et totems monumentaux. Disponibles en structure aluminium habillée ou en version gonflable auto-ventilée à déploiement ultra-rapide. Leur présence imposante structure l’espace et ancre visuellement votre marque sur toutes les photos de l’événement.',
    options: [
      { label: 'Formats', valeurs: ['Arche 4 m x 3 m', 'Arche 6 m x 4 m', 'Totem colonne 2,5 m'] },
      { label: 'Usage', valeurs: ['Intérieur & extérieur lesté', 'Bâches velcro remplaçables'] },
    ],
    usages: ['Événements'],
  },
  {
    familleSlug: 'salon-et-evenementiel',
    slug: 'tapis-rouge-et-moquettes-imprimees',
    nom: 'Tapis rouge et moquettes imprimées',
    description:
      'Soignez l’accueil protocolaire de vos galas, inaugurations et stands VIP grâce à nos moquettes événementielles et tapis d’accueil personnalisés. Nous fournissons du tapis rouge aiguilleté avec film de protection jusqu’à l’ouverture ainsi que des tapis d’entrée imprimés en haute définition avec semelle antidérapante. Résistance optimale au passage intensif.',
    options: [
      { label: 'Types', valeurs: ['Tapis rouge protocolaire', 'Moquette stand couleur', 'Tapis d’accueil logo caoutchouc'] },
      { label: 'Largeurs', valeurs: ['1 m', '1,5 m', '2 m (longueur sur mesure)'] },
    ],
    usages: ['Événements', 'Entreprises'],
  },
  {
    familleSlug: 'salon-et-evenementiel',
    slug: 'bracelets-et-badges-identification',
    nom: 'Bracelets et badges d’identification',
    description:
      'Sécurisez et fluidifiez le contrôle d’accès de vos conférences, concerts, formations et visites d’entreprises. Nous fabriquons des badges rigides PVC format carte bancaire ou A6 avec impression nominative variable, ainsi que des bracelets événementiels Tyvek, vinyle ou tissu tissé. Chaque lot peut intégrer codes-barres, QR codes ou numérotation séquentielle.',
    options: [
      { label: 'Supports', valeurs: ['Badge PVC CR80 / A6', 'Bracelet Tyvek inviolable', 'Bracelet tissu tissé'] },
      { label: 'Données variables', valeurs: ['Nom, fonction, photo, QR code'] },
    ],
    usages: ['Événements', 'Formations', 'Entreprises'],
  },
  {
    familleSlug: 'salon-et-evenementiel',
    slug: 'tours-de-cou-lanyards-personnalises',
    nom: 'Tours de cou (lanyards) personnalisés',
    description:
      'Portés toute la journée autour du cou, les lanyards imprimés offrent une visibilité maximale aux organisateurs et sponsors lors de chaque rassemblement. Réalisés en satin doux ou polyester plat avec impression sublimation recto-verso sur toute la longueur. Équipés au choix d’un mousqueton métal, d’une boucle détachable et d’une attache de sécurité anti-étranglement.',
    options: [
      { label: 'Largeurs', valeurs: ['15 mm', '20 mm standard', '25 mm large'] },
      { label: 'Options', valeurs: ['Satin quadri recto-verso', 'Boucle détachable', 'Clip sécurité'] },
    ],
    usages: ['Événements', 'Formations', 'Entreprises'],
  },
  {
    familleSlug: 'salon-et-evenementiel',
    slug: 'photocall-et-murs-images',
    nom: 'Photocall et murs d’images',
    description:
      'Indispensables pour vos conférences de presse, remises de prix et lancements institutionnels, nos murs d’images mettent en valeur les logos de vos sponsors derrière les intervenants. Toile mate anti-reflet spécialement traitée pour éviter tout éblouissement au flash des photographes et caméras. Structure télescopique légère réglable en largeur et en hauteur.',
    options: [
      { label: 'Dimensions', valeurs: ['240 x 240 cm', '300 x 240 cm', '400 x 240 cm'] },
      { label: 'Toile', valeurs: ['Textile mat anti-reflet M1', 'Bâche mate 450 g'] },
    ],
    usages: ['Événements', 'Entreprises'],
  },
  {
    familleSlug: 'salon-et-evenementiel',
    slug: 'tentes-et-barnums-publicitaires',
    nom: 'Tentes et barnums publicitaires',
    description:
      'Protégez vos équipes du soleil et de la pluie tout en affirmant votre présence sur les foires en plein air et activations commerciales. Armature aluminium hexagonale ultra-robuste à déploiement parapluie et toit + demi-murs en polyester enduit 100 % imperméable imprimés en sublimation totale. Livrés avec housse à roulettes, piquets et sacs de lestage.',
    options: [
      { label: 'Formats', valeurs: ['3 x 3 m', '3 x 4,5 m', '3 x 6 m'] },
      { label: 'Éléments', valeurs: ['Toit seul imprimé', 'Toit + fond plein', 'Pack complet avec demi-murs'] },
    ],
    usages: ['Événements', 'Entreprises'],
  },
  {
    familleSlug: 'salon-et-evenementiel',
    slug: 'kits-complets-conference-seminaire',
    nom: 'Kits complets de conférence et séminaire',
    description:
      'Simplifiez l’organisation de vos colloques, ateliers et formations avec un pack clé en main coordonné à votre charte. Chaque kit réunit pochette ou sacoche, bloc-notes, stylo personnalisé, badge, tour de cou et programme imprimé, préparés et assemblés par nos équipes. Gain de temps logistique garanti et harmonie visuelle irréprochable pour tous vos participants.',
    options: [
      { label: 'Niveaux de kit', valeurs: ['Essentiel (chemise + bloc + stylo)', 'Business (tote + carnet + badge)', 'VIP Prestige (+ clé USB + mug)'] },
    ],
    usages: ['Formations', 'Événements', 'Entreprises'],
  },

  // 4. PRÉSENTOIRS ET AFFICHAGE (11)
  {
    familleSlug: 'presentoirs-et-affichage',
    slug: 'roll-up-kakemono-enrouleur',
    nom: 'Roll-up (kakémono enrouleur)',
    description:
      'Le support d’affichage nomade numéro un pour présenter vos services en moins de trente secondes. Boîtier enrouleur en aluminium anodisé avec pieds stabilisateurs ou socle lesté haut de gamme, livré dans son sac matelassé. Le visuel imprimé sur bâche anti-curling sans déformation latérale reste parfaitement plat et lisible à chaque déploiement.',
    options: [
      { label: 'Formats', valeurs: ['85 x 200 cm (standard)', '100 x 200 cm', '120 x 200 cm', '150 x 200 cm'] },
      { label: 'Gamme', valeurs: ['Éco événementiel', 'Business lesté', 'Recto-verso'] },
    ],
    usages: ['Entreprises', 'Événements', 'Formations'],
  },
  {
    familleSlug: 'presentoirs-et-affichage',
    slug: 'x-banner-et-l-banner',
    nom: 'X-Banner et L-Banner',
    description:
      'Légers, économiques et ultra-rapides à changer de visuel grâce aux œillets de fixation ou rails clipsables. Les X-Banners et L-Banners conviennent particulièrement aux réseaux d’agences, promotions temporaires en magasin et tournées de sensibilisation. La tension de la toile assure une présentation nette pour un budget maîtrisé.',
    options: [
      { label: 'Formats', valeurs: ['60 x 160 cm', '80 x 180 cm'] },
      { label: 'Structure', valeurs: ['Trépied X fibre de carbone', 'Mât vertical L aluminium'] },
    ],
    usages: ['Événements', 'Entreprises', 'Formations'],
  },
  {
    familleSlug: 'presentoirs-et-affichage',
    slug: 'drapeaux-publicitaires-beach-flags',
    nom: 'Drapeaux publicitaires (Beach flags / Oriflammes)',
    description:
      'Attirez le regard de loin devant vos boutiques, stations-service, concessionnaires et événements extérieurs. Mât souple en fibre de verre et aluminium tournant à 360° au vent avec voile en maille drapeau 115 g imprimée par transparence. Disponibles en forme plume, goutte d’eau ou rectangulaire avec pied croix, platine acier lourde ou piquet terre.',
    options: [
      { label: 'Hauteurs', valeurs: ['2,4 m (S)', '3,4 m (M)', '4,5 m (L)', '5,5 m (XL)'] },
      { label: 'Formes', valeurs: ['Plume (Feather)', 'Goutte (Teardrop)', 'Rectangle potence'] },
      { label: 'Embases', valeurs: ['Platine acier 12 kg', 'Pied croix + bouée d’eau', 'Piquet sol'] },
    ],
    usages: ['Événements', 'Entreprises'],
  },
  {
    familleSlug: 'presentoirs-et-affichage',
    slug: 'baches-et-banderoles-grand-format',
    nom: 'Bâches et banderoles grand format',
    description:
      'Communiquez à grande échelle sur vos façades, échafaudages, clôtures et rues commerçantes. Imprimées sur bâche PVC 440 g à 510 g ou bâche micro-perforée MESH spéciale zones venteuses, avec ourlets soudés haute fréquence et œillets métalliques tous les 50 cm. Nos encres grand format résistent durablement aux pluies intenses et au rayonnement solaire.',
    options: [
      { label: 'Supports', valeurs: ['Bâche pleine 450/510 g', 'Bâche MESH micro-perforée', 'Recto-verso opaque 610 g'] },
      { label: 'Finitions', valeurs: ['Ourlets renforcés + œillets', 'Fourreaux pour lestage'] },
    ],
    usages: ['Événements', 'Entreprises'],
  },
  {
    familleSlug: 'presentoirs-et-affichage',
    slug: 'affiches-grand-format',
    nom: 'Affiches grand format',
    description:
      'Des visuels percutants pour réseaux d’affichage urbain 4x3, abribus, sucettes publicitaires ou affichage vitrine intérieur. Impression haute résolution sur papier dos bleu spécial collage extérieur ou papier photo satiné 200 g pour encadrement. Colorimétrie calibrée garantissant la justesse de vos rouges institutionnels et visuels produits.',
    options: [
      { label: 'Formats', valeurs: ['A2 / A1 / A0', '120 x 176 cm Abribus', '400 x 300 cm Panneau urbain'] },
      { label: 'Papiers', valeurs: ['Dos bleu 120 g collage', 'Satiné 200 g vitrine', 'Polypropylène indéchirable'] },
    ],
    usages: ['Événements', 'Entreprises'],
  },
  {
    familleSlug: 'presentoirs-et-affichage',
    slug: 'chevalets-de-rue-et-stop-trottoirs',
    nom: 'Chevalets de rue et stop-trottoirs',
    description:
      'Captez les piétons directement devant votre commerce, restaurant, pharmacie ou agence de services. Nos stop-trottoirs double face disposent de cadres clic-clac étanches avec feuille de protection anti-reflet permettant de changer vos affiches en quelques secondes. Disponibles sur ressorts anti-vent avec socle lestable à l’eau ou au sable.',
    options: [
      { label: 'Formats d’affiches', valeurs: ['A1 (59,4 x 84,1 cm)', 'B1 (70 x 100 cm)', 'A0'] },
      { label: 'Base', valeurs: ['Chevalet A aluminium', 'Socle réservoir à roulettes + ressorts'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'presentoirs-et-affichage',
    slug: 'porte-brochures-et-presentoirs-comptoir',
    nom: 'Porte-brochures et présentoirs de comptoir',
    description:
      'Mettez vos dépliants, plaquettes tarifaires et exemplaires du magazine Réussite à portée de main dans vos halls d’accueil et stands. Gamme complète en Plexiglas transparent cristal, métal pliant portatif pour salons ou carton rigide personnalisé en PLV de comptoir. Un aménagement soigné qui invite naturellement le client à emporter votre documentation.',
    options: [
      { label: 'Modèles', valeurs: ['Présentoir sol 4-6 bacs A4', 'Porte-flyer comptoir A5/DL', 'PLV carton sur mesure'] },
    ],
    usages: ['Entreprises', 'Événements'],
  },
  {
    familleSlug: 'presentoirs-et-affichage',
    slug: 'caissons-lumineux-et-panneaux-retroeclaires',
    nom: 'Caissons lumineux et panneaux rétroéclairés',
    description:
      'Offrez à vos visuels une brillance exceptionnelle de jour comme de nuit grâce à nos cadres LED ultra-fins et caissons double face. Rétroéclairage homogène par modules LED basse consommation à longue durée de vie, associé à des impressions sur film Backlit haute densité. Idéal pour vitrines bancaires, halls d’aéroports, restaurants et boutiques.',
    options: [
      { label: 'Types', valeurs: ['Cadre LED extra-plat magnétique', 'Caisson drapeau double face', 'Caisson textile tendu'] },
      { label: 'Formats', valeurs: ['A2 / A1 / A0', 'Sur mesure jusqu’à 3 m'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'presentoirs-et-affichage',
    slug: 'totems-exterieurs-et-interieurs',
    nom: 'Totems extérieurs et intérieurs',
    description:
      'Affirmez votre présence monumentale à l’entrée des zones industrielles, campus, cliniques ou sièges sociaux. Structure interne acier galvanisé et habillage galbé ou plat en aluminium composite laqué, avec option rétroéclairage LED. Nos équipes gèrent l’étude de prise au vent, la fabrication en atelier et le scellement béton sur site.',
    options: [
      { label: 'Hauteurs', valeurs: ['2 m intérieur', '3 m à 6 m extérieur'] },
      { label: 'Options', valeurs: ['Non lumineux', 'Faces ajourées lumineuses LED', 'Lames modulables'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'presentoirs-et-affichage',
    slug: 'cadres-clic-clac-et-vitrines-affichage',
    nom: 'Cadres clic-clac et vitrines d’affichage',
    description:
      'Communiquez régulièrement vos notes internes, menus, plannings ou offres du jour dans un encadrement propre et sécurisé. Les cadres clic-clac aluminium s’ouvrent par les quatre côtés sans décrocher le support du mur, tandis que nos vitrines verrouillables à fond magnétique protègent vos documents dans les couloirs publics et cours d’établissements.',
    options: [
      { label: 'Formats', valeurs: ['A4', 'A3', 'A2', 'A1', 'Vitrine 4 à 12 x A4'] },
      { label: 'Sécurité', valeurs: ['Profilé aluminium standard', 'Vitrine serrure à clé & joint étanche'] },
    ],
    usages: ['Entreprises', 'Formations'],
  },
  {
    familleSlug: 'presentoirs-et-affichage',
    slug: 'panneaux-de-chantier-et-palissades',
    nom: 'Panneaux de chantier et palissades',
    description:
      'Assurez la visibilité obligatoire des maîtres d’ouvrage, architectes et partenaires financiers sur tous vos chantiers de construction et d’infrastructures. Impression directe sur panneau Alucobond 3 mm, Akilux alvéolaire ou PVC rigide avec lamination anti-graffiti et anti-UV. Pose sur structure bois, grille de chantier ou habillage complet de palissade périphérique.',
    options: [
      { label: 'Matériaux', valeurs: ['Akilux 3,5 à 10 mm', 'Alucobond 3 mm longue durée', 'Tôle galvanisée'] },
      { label: 'Dimensions', valeurs: ['120 x 80 cm', '200 x 150 cm', '300 x 200 cm & palissades'] },
    ],
    usages: ['Entreprises'],
  },

  // 5. SIGNALÉTIQUE D'ENTREPRISE (13)
  {
    familleSlug: 'signaletique-entreprise',
    slug: 'enseignes-lumineuses-led',
    nom: 'Enseignes lumineuses LED',
    description:
      'Attirez les regards de jour comme de nuit avec des lettres boîtiers lumineuses en relief, rétroéclairées par halo indirect ou éclairage en façade. Fabriquées en aluminium laqué, inox ou PMMA haute transparence et équipées de LED étanches IP67 basse consommation. Chaque enseigne est posée par nos techniciens habilités avec raccordement électrique sécurisé.',
    options: [
      { label: 'Technologies', valeurs: ['Lettres boîtiers éclairage face', 'Rétroéclairage halo mural', 'Caisson ajouré LED'] },
      { label: 'Matériaux', valeurs: ['Aluminium laqué', 'Inox brossé', 'PMMA diffusant'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'signaletique-entreprise',
    slug: 'enseignes-non-lumineuses',
    nom: 'Enseignes non lumineuses (Alucobond, PVC, Plexiglas)',
    description:
      'Une solution architecturale sobre, durable et économique pour habiller la devanture de vos bureaux, commerces et entrepôts. Support rigide en panneau composite aluminium (Alucobond) insensible à la corrosion, associé à du lettrage découpé en relief ou une impression UV vernie. Montage possible à plat sur façade ou avec bandeau supérieur intégrant des projecteurs LED.',
    options: [
      { label: 'Supports', valeurs: ['Alucobond 3-4 mm', 'PVC expansé 10-19 mm', 'Plexiglas coulé'] },
      { label: 'Finitions', valeurs: ['Impression UV directe', 'Lettres relief collées', 'Éclairage par spots déportés'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'signaletique-entreprise',
    slug: 'plaques-professionnelles',
    nom: 'Plaques professionnelles (laiton, inox, plexi)',
    description:
      'Indispensables à l’entrée des cabinets d’avocats, notaires, cliniques médicales, ambassades et sièges d’entreprises. Nous gravons et imprimons vos plaques sur laiton poli, acier inoxydable brossé, verre acrylique cristal ou double couche gravoply. Livrées pré-percées avec caches-vis ou entretoises décoratives en laiton ou aluminium.',
    options: [
      { label: 'Matériaux', valeurs: ['Laiton gravé chimiquement', 'Inox brossé 316', 'Plexiglas 5-10 mm', 'Gravoply'] },
      { label: 'Dimensions', valeurs: ['30 x 20 cm', '40 x 30 cm', '50 x 35 cm'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'signaletique-entreprise',
    slug: 'panneaux-directionnels-et-flechage',
    nom: 'Panneaux directionnels et fléchage',
    description:
      'Organisez efficacement les flux de visiteurs et de véhicules au sein de vos bâtiments multi-niveaux, hôpitaux, hôtels et sites industriels. Systèmes à lames modulaires interchangeables permettant de mettre à jour un service ou un nom sans changer tout le panneau. Lisibilité optimale grâce à une hiérarchie typographique claire et des flèches normalisées.',
    options: [
      { label: 'Systèmes', valeurs: ['Mural multi-lames aluminium', 'Potence drapeau couloir', 'Suspendu plafond'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'signaletique-entreprise',
    slug: 'signaletique-de-securite-et-incendie',
    nom: 'Signalétique de sécurité et incendie',
    description:
      'Mettez vos locaux et sites miniers ou logistiques en conformité avec les normes HSE et de sécurité incendie. Fabrication de pictogrammes d’obligation, d’interdiction, d’avertissement, issues de secours photoluminescentes et plans d’évacuation personnalisés par étage. Supports rigides PVC ou aluminium résistants aux solvants, à l’humidité et aux hautes températures.',
    options: [
      { label: 'Normes & finitions', valeurs: ['Photoluminescent classe B/C', 'PVC rigide 2 mm', 'Aluminium anodisé'] },
      { label: 'Livrables', valeurs: ['Plans d’évacuation A3/A2', 'Consignes de sécurité', 'Panneaux EPI chantier'] },
    ],
    usages: ['Entreprises', 'Formations'],
  },
  {
    familleSlug: 'signaletique-entreprise',
    slug: 'numerotation-et-plaques-de-portes',
    nom: 'Numérotation et plaques de portes',
    description:
      'Identifiez chaque bureau, salle de réunion, chambre d’hôtel ou local technique avec élégance et cohérence. Nos plaques de portes proposent au choix une insertion papier coulissante pour les services évolutifs, un curseur libre/occupé ou une gravure permanente. Harmonisation totale avec la charte chromatique de votre établissement.',
    options: [
      { label: 'Modèles', valeurs: ['Plexiglas sur entretoises', 'Profilé aluminium coulissant', 'Plaque avec curseur Libre/Occupé'] },
    ],
    usages: ['Entreprises', 'Formations'],
  },
  {
    familleSlug: 'signaletique-entreprise',
    slug: 'totems-directionnels-de-site',
    nom: 'Totems directionnels de site',
    description:
      'Orientez dès l’entrée principale les visiteurs, fournisseurs et poids lourds sur les grands complexes industriels, zones portuaires et campus. Nos totems directionnels multi-faces résistent aux vents côtiers de Conakry et intègrent des lames démontables pour accompagner l’évolution du site. Possibilité d’inclure un plan général d’implantation illustré.',
    options: [
      { label: 'Formats', valeurs: ['1,8 m piéton', '2,5 m à 4 m routier'] },
      { label: 'Matériaux', valeurs: ['Acier thermolaqué + Alucobond', 'Inox brossé'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'signaletique-entreprise',
    slug: 'marquage-au-sol-et-cheminement',
    nom: 'Marquage au sol et cheminement',
    description:
      'Matérialisez clairement les zones de circulation piétonne, files d’attente, distances de sécurité et consignes directionnelles en intérieur comme en extérieur. Adhésifs spéciaux haute adhérence recouverts d’une lamination texturée antidérapante certifiée R10/R11. Résiste au passage intensif des chariots, chaussures et nettoyages mécanisés.',
    options: [
      { label: 'Types', valeurs: ['Flèches & pas directionnels', 'Bandes de délimitation entrepôt', 'Stickers sol circulaires'] },
    ],
    usages: ['Entreprises', 'Événements'],
  },
  {
    familleSlug: 'signaletique-entreprise',
    slug: 'chevalets-de-signalisation-interieure',
    nom: 'Chevalets de signalisation intérieure',
    description:
      'Signalez temporairement une zone de maintenance, orientez des participants vers une salle de réunion ou affichez un message d’accueil mobile. Chevalets pliants légers en polypropylène haute résistance ou porte-affiches sur pied lesté en acier chromé pour réceptions et hôtels. Manipulation rapide et stockage compact.',
    options: [
      { label: 'Modèles', valeurs: ['Potelet guide-file avec panneau A4', 'Chevalet pliant avertissement', 'Pupitre directionnel A3'] },
    ],
    usages: ['Entreprises', 'Événements'],
  },
  {
    familleSlug: 'signaletique-entreprise',
    slug: 'etiquetage-industriel-et-technique',
    nom: 'Étiquetage industriel et technique',
    description:
      'Assurez la traçabilité et l’identification durable de vos armoires électriques, vannes, tuyauteries, rayonnages et machines industrielles. Nous réalisons des plaques gravées en aluminium anodisé, inox ou plastique bicouche Gravoply résistant aux huiles, acides et intempéries. Numérotation incrémentale et codes-barres gravés au laser sur cahier des charges.',
    options: [
      { label: 'Matières', valeurs: ['Aluminium anodisé gravé', 'Inox riveté', 'Gravoply bicouche UV'] },
      { label: 'Fixation', valeurs: ['Adhésif 3M haute température', 'Perçage pour rivets / colliers'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'signaletique-entreprise',
    slug: 'panneaux-information-et-plans-de-site',
    nom: 'Panneaux d’information et plans de site',
    description:
      'Offrez aux visiteurs une vue d’ensemble claire de vos bâtiments, parcs, zones portuaires ou complexes hospitaliers grâce à nos plans d’implantation « Vous êtes ici ». Conception cartographique sur mesure en 2D ou perspective isométrique, imprimée sur support rigide traité anti-UV. Montage sur pieds double mât ou fixation murale sécurisée.',
    options: [
      { label: 'Formats', valeurs: ['100 x 80 cm', '150 x 100 cm', '200 x 120 cm'] },
      { label: 'Prestation', valeurs: ['Design cartographique inclus', 'Lamination anti-graffiti'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'signaletique-entreprise',
    slug: 'pylones-et-mats-signaletiques',
    nom: 'Pylônes et mâts signalétiques',
    description:
      'Signalez votre implantation à plusieurs centaines de mètres le long des axes routiers et zones d’activités. Nos pylônes verticaux et mâts porte-drapeaux en aluminium ou acier galvanisé sont dimensionnés avec massif béton et platine d’ancrage professionnelle. Une présence institutionnelle incontournable pour les concessions, hôtels et grandes entreprises.',
    options: [
      { label: 'Hauteurs', valeurs: ['5 m', '6 m', '8 m et plus sur étude'] },
      { label: 'Équipement', valeurs: ['Drapeau hissable potence', 'Caisson lumineux sommitale'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'signaletique-entreprise',
    slug: 'signaletique-accessible-et-braille',
    nom: 'Signalétique accessible et braille',
    description:
      'Rendez vos établissements recevant du public accessibles à tous grâce à une signalétique tactile conforme aux standards internationaux. Plaques combinant pictogrammes contrastés, caractères agrandis en relief et billes braille serties dans le support. Idéal pour banques, ministères, hôpitaux, hôtels et établissements d’enseignement.',
    options: [
      { label: 'Finitions', valeurs: ['Billes inox ou laiton serties', 'Relief tactile PMMA', 'Contrastes certifiés'] },
    ],
    usages: ['Entreprises', 'Formations'],
  },

  // 6. IMPRESSION PAPIER (10)
  {
    familleSlug: 'impression-papier',
    slug: 'cartes-de-visite',
    nom: 'Cartes de visite (classiques, pelliculées, vernis sélectif)',
    description:
      'Votre premier contact physique avec un prospect doit inspirer confiance et qualité dès la prise en main. Nous imprimons sur carton épais 350 g à 450 g avec coupes nettes au format standard 85 x 55 mm ou carré. Sublimez vos cartes grâce au pelliculage mat peau de pêche (soft-touch), vernis sélectif 3D sur votre logo, dorure à chaud ou coins arrondis.',
    options: [
      { label: 'Papiers', valeurs: ['Couché mat 350 g', 'Carton 400 g rigide', 'Papier texturé création'] },
      { label: 'Finitions prestige', valeurs: ['Pelliculage Soft-Touch', 'Vernis sélectif brillant', 'Dorure à chaud or/rouge', 'Coins arrondis'] },
      { label: 'Quantités', valeurs: ['100 ex.', '250 ex.', '500 ex.', '1 000+ ex.'] },
    ],
    usages: ['Entreprises', 'Événements', 'Fidélisation'],
  },
  {
    familleSlug: 'impression-papier',
    slug: 'flyers-et-tracts-promotionnels',
    nom: 'Flyers et tracts promotionnels',
    description:
      'Diffusez massivement vos offres promotionnelles, lancements de services ou invitations événements à coût maîtrisé. Impression numérique rapide pour les petites séries urgentes et presse offset haute cadence pour les grands tirages. Disponibles en formats A6, A5, A4 ou DL sur papier brillant ou satiné de 135 g à 300 g.',
    options: [
      { label: 'Formats', valeurs: ['A6 (10,5 x 14,8 cm)', 'A5 (14,8 x 21 cm)', 'DL (10 x 21 cm)', 'A4'] },
      { label: 'Grammages', valeurs: ['135 g couché brillant', '170 g satiné', '250 g / 300 g rigide'] },
      { label: 'Impression', valeurs: ['Recto seul', 'Recto-verso quadri'] },
    ],
    usages: ['Événements', 'Entreprises'],
  },
  {
    familleSlug: 'impression-papier',
    slug: 'depliants-2-ou-3-volets',
    nom: 'Dépliants (2 ou 3 volets)',
    description:
      'Structurez la présentation de vos gammes de produits, menus de restaurant ou programmes institutionnels sur plusieurs panneaux ordonnés. Pliage mécanique précis (pli simple, roulé ou accordéon) précédé d’un rainage sur les grammages épais pour éviter toute craquelure au pli. Un support commercial indispensable sur comptoir et en rendez-vous client.',
    options: [
      { label: 'Pliages', valeurs: ['2 volets (1 pli central)', '3 volets pli roulé', '3 volets pli accordéon'] },
      { label: 'Formats finis', valeurs: ['A5 fermé', 'DL (10 x 21 cm) fermé', 'A4 fermé'] },
      { label: 'Finitions', valeurs: ['Couché 170 g', '250 g rainé pelliculé'] },
    ],
    usages: ['Entreprises', 'Événements', 'Formations'],
  },
  {
    familleSlug: 'impression-papier',
    slug: 'brochures-et-catalogues-relies',
    nom: 'Brochures et catalogues reliés',
    description:
      'Présentez en profondeur vos bilans annuels, plaquettes institutionnelles, revues et catalogues produits multi-pages. Nous proposons la reliure agrafée deux points métal jusqu’à 64 pages et le dos carré collé PUR pour les ouvrages plus volumineux. Couverture valorisée par un grammage supérieur et un pelliculage protecteur mat ou brillant.',
    options: [
      { label: 'Reliures', valeurs: ['2 points métal (agrafée)', 'Dos carré collé PUR', 'Spirale métallique Wire-O'] },
      { label: 'Pagination', valeurs: ['8 à 64 pages', '68 à 200+ pages'] },
    ],
    usages: ['Entreprises', 'Formations', 'Événements'],
  },
  {
    familleSlug: 'impression-papier',
    slug: 'papeterie-entreprise',
    nom: 'Papeterie d’entreprise (en-têtes, enveloppes)',
    description:
      'Harmonisez toute votre correspondance administrative et commerciale grâce à des papiers à en-tête et enveloppes aux couleurs exactes de votre charte. Nos papiers offset 90 g à 120 g sont garantis compatibles avec les imprimantes laser et jet d’encre de vos secrétariats. Enveloppes disponibles avec ou sans fenêtre transparente et bande de fermeture autocollante.',
    options: [
      { label: 'Pièces', valeurs: ['Papier en-tête A4 90/100 g', 'Enveloppes DL (110 x 220)', 'Enveloppes C5 & C4 souples/carton'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'impression-papier',
    slug: 'chemises-a-rabats-personnalisees',
    nom: 'Chemises à rabats personnalisées',
    description:
      'Remettez vos propositions commerciales, contrats et dossiers de presse dans un support élégant qui rassemble vos documents volants. Découpe sur forme avec deux ou trois rabats, dos simple ou épais (capacité 5 à 10 mm) et encoche intégrée pour insérer votre carte de visite. Impression sur carton 350 g pelliculé pour une tenue rigide impeccable.',
    options: [
      { label: 'Capacité', valeurs: ['Dos plat (1-15 feuilles)', 'Dos 5 mm', 'Dos 10 mm'] },
      { label: 'Finitions', valeurs: ['Pelliculage mat ou brillant', 'Encoche carte de visite', 'Vernis sélectif'] },
    ],
    usages: ['Entreprises', 'Formations', 'Événements'],
  },
  {
    familleSlug: 'impression-papier',
    slug: 'carnets-autocopiants',
    nom: 'Carnets autocopiants (facturiers, bons de commande)',
    description:
      'Simplifiez vos opérations comptables, livraisons et encaissements avec des carnets NCR autocopiants fiables et numérotés. Disponibles en duplicata (2 feuillets), triplicata (3 feuillets) ou quadruplicata avec feuilles de couleurs distinctes (blanc, rose, jaune, bleu). Perforation détachable propre, couverture cartonnée et sous-main rabattable intégrée.',
    options: [
      { label: 'Feuillets', valeurs: ['Duplicata (2 ex.)', 'Triplicata (3 ex.)', 'Quadruplicata (4 ex.)'] },
      { label: 'Formats', valeurs: ['A4', 'A5', 'Format carnet souche'] },
      { label: 'Options', valeurs: ['Numérotation séquentielle rouge', 'Souche agrafée perforée'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'impression-papier',
    slug: 'calendriers-muraux-et-de-bureau',
    nom: 'Calendriers muraux et de bureau',
    description:
      'Restez présent sur le bureau ou au mur de vos clients 365 jours par an grâce à des calendriers personnalisés intégrant les jours fériés guinéens. Nous réalisons des chevalets de bureau à spirale, des calendriers bancaires rigides contrecollés avec œillet et des calendriers muraux multi-feuillets. Un cadeau de fin d’année utile et fédérateur.',
    options: [
      { label: 'Modèles', valeurs: ['Chevalet de bureau 13 feuillets', 'Sous-main A2', 'Mural grand format contrecollé', 'Mural spirale 12 mois'] },
    ],
    usages: ['Cadeaux', 'Fidélisation', 'Entreprises'],
  },
  {
    familleSlug: 'impression-papier',
    slug: 'cartes-invitation-et-faire-part',
    nom: 'Cartes d’invitation et faire-part',
    description:
      'Donnez le ton de vos cérémonies officielles, galas d’entreprise, vœux de fin d’année ou réceptions privées dès l’ouverture de l’enveloppe. Large choix de cartons texturés, nacrés ou épais, agrémentés de découpes laser, dorure à chaud ou vernis relief. Possibilité d’impression nominative personnalisée et d’enveloppes assorties doublées.',
    options: [
      { label: 'Formats', valeurs: ['A5', 'DL 10 x 21 cm', 'Carré 15 x 15 cm', 'Double volet plié'] },
      { label: 'Finitions', valeurs: ['Dorure à chaud', 'Gaufrage en relief', 'Enveloppe assortie'] },
    ],
    usages: ['Événements', 'Cadeaux', 'Entreprises'],
  },
  {
    familleSlug: 'impression-papier',
    slug: 'etiquettes-adhesives-en-planche-ou-rouleau',
    nom: 'Étiquettes adhésives en planche ou rouleau',
    description:
      'Habillez vos flacons, emballages alimentaires, cartons d’expédition ou produits cosmétiques avec des étiquettes professionnelles sur mesure. Livrées en bobine compatible avec vos étiqueteuses automatiques ou en planches prédécoupées prêtes à poser. Choix de papiers couchés, kraft naturel ou polypropylène imperméable résistant au réfrigérateur et aux huiles.',
    options: [
      { label: 'Conditionnement', valeurs: ['En rouleau (bobine)', 'En planches A4/SRA3', 'À l’unité'] },
      { label: 'Matières', valeurs: ['Papier couché', 'Polypropylène imperméable', 'Transparent', 'Dorure sur étiquette'] },
    ],
    usages: ['Entreprises', 'Événements'],
  },

  // 7. PRESSE ET MÉDIAS (3)
  {
    familleSlug: 'presse-et-medias',
    slug: 'magazine-reussite-insertions-et-publireportages',
    nom: 'Magazine « Réussite » — Insertions publicitaires & publi-reportages',
    description:
      'Lancé en octobre 2016 par l’Agence CONCAM, le magazine « Réussite » est le journal de référence dédié à l’entrepreneuriat, à l’excellence et au leadership des Guinéens. Associez votre marque à une ligne éditoriale inspirante et crédible diffusée auprès des décideurs économiques, institutions et partenaires en Guinée. Nous proposons des encarts publicitaires pleine page, doubles pages et publi-reportages rédigés par notre rédaction.',
    options: [
      { label: 'Emplacements', valeurs: ['4e de couverture', '2e / 3e de couverture', 'Double page centrale', 'Pleine page / Demi-page'] },
      { label: 'Formats éditoriaux', valeurs: ['Interview dirigeant', 'Publi-reportage 2 à 4 pages', 'Dossier entreprise'] },
    ],
    usages: ['Entreprises', 'Événements', 'Fidélisation'],
  },
  {
    familleSlug: 'presse-et-medias',
    slug: 'conception-journaux-internes-et-bulletins',
    nom: 'Conception de journaux internes et bulletins d’entreprise',
    description:
      'Fédérez vos équipes et valorisez vos projets institutionnels grâce à une publication périodique structurée et agréable à lire. Notre pôle presse assure l’accompagnement éditorial complet : comité de rédaction, reportages photographiques, rédaction d’articles, mise en page journalistique et impression offset. Un outil puissant de communication interne et de transparence envers vos parties prenantes.',
    options: [
      { label: 'Prestations', valeurs: ['Direction artistique & maquette', 'Rédaction & secrétariat de rédaction', 'Impression & routage'] },
      { label: 'Périodicités', valeurs: ['Mensuel', 'Trimestriel', 'Édition spéciale / Rapport annuel'] },
    ],
    usages: ['Entreprises', 'Formations'],
  },
  {
    familleSlug: 'presse-et-medias',
    slug: 'relations-presse-et-couverture-mediatique',
    nom: 'Relations presse, rédactionnel et couverture médiatique',
    description:
      'Donnez à vos lancements, forums et actions RSE la portée médiatique qu’ils méritent auprès de la presse nationale guinéenne. CONCAM rédige vos communiqués et dossiers de presse, coordonne vos conférences de presse à Conakry et assure la couverture éditoriale et visuelle de vos temps forts. Bénéficiez de notre ancrage média établi depuis plus de quinze ans.',
    options: [
      { label: 'Livrables', valeurs: ['Dossier de presse complet', 'Organisation point presse', 'Reportage photo & synthèse média'] },
    ],
    usages: ['Événements', 'Entreprises'],
  },
];

export const OFFICIAL_CONTACT_SETTINGS = {
  adresse: 'Manquepas, à environ 50 mètres de la Pharmacie Manquepas, Commune de Kaloum, Conakry — République de Guinée',
  telephones: ['+224 622 85 70 35', '+224 620 42 87 29', '+224 628 20 98 66'],
  courriels: ['agenceconcam@gmail.com', 'agenceconcam2@gmail.com'],
  horaires_lundi_jeudi: '08h00 – 13h00 et 14h00 – 17h00',
  horaires_vendredi: '08h00 – 13h00 et 14h00 – 16h00',
  facebook_url: 'https://www.facebook.com/Agenceconcam',
  whatsapp_numero: '+224622857035',
  latitude: 9.509167,
  longitude: -13.712222,
  repere_carte: 'Manquepas, à 50 m de la Pharmacie Manquepas, Kaloum',
};

export const SEED_PAGES = [
  {
    slug: 'accueil',
    titre: 'Accueil — Agence CONCAM',
    hero_titre: 'CONCAM',
    hero_sous_titre: 'Pour une communication bien orchestrée',
    media_id: '11111111-1111-4111-8111-111111111101',
    contenu_json: {
      hero_sur_titre: 'Agence de Communication & Press · Kaloum, Conakry · Depuis 2010',
      hero_cta_devis: 'Demander un devis',
      hero_cta_services: 'Découvrir nos services',
      hero_mode: 'image',
      chiffres_cles: [
        { valeur: 2010, prefixe: '', suffixe: '', label: 'Année de création à Kaloum' },
        { valeur: 7, prefixe: '', suffixe: '', label: 'Familles de services' },
        { valeur: 68, prefixe: '', suffixe: '', label: 'Solutions sur mesure' },
        { valeur: 2016, prefixe: 'Édition ', suffixe: '', label: 'Lancement du magazine Réussite' },
      ],
      deux_poles: {
        titre: 'Deux pôles d’expertise complémentaires',
        sous_titre: 'De la création graphique à la production industrielle, toute la chaîne de valeur sous un même toit.',
        creation_titre: 'Création et Design',
        creation_texte:
          'Conseil stratégique, identité visuelle, décoration numérique, signalétique architecturale et édition de presse à travers le magazine Réussite.',
        creation_image_id: '11111111-1111-4111-8111-111111111102',
        marquage_titre: 'Marquage et Impression',
        marquage_texte:
          'Impression numérique et offset haute fidélité, marquage d’objets publicitaires, textiles brodés, présentoirs et dispositifs événementiels clé en main.',
        marquage_image_id: '11111111-1111-4111-8111-111111111103',
      },
      magazine_reussite: {
        badge: 'Presse & Édition',
        titre: 'Magazine Réussite',
        sous_titre: 'Le journal de l’entreprenariat, de l’excellence et du leadership des Guinéens.',
        texte:
          'Fondé en octobre 2016 par l’Agence CONCAM, le magazine Réussite met en lumière les parcours inspirants, les entrepreneurs bâtisseurs et les initiatives économiques qui font rayonner la Guinée.',
        cta: 'Découvrir notre histoire éditoriale',
        image_id: '11111111-1111-4111-8111-111111111106',
      },
      confiance_partenaires: [
        'Ecobank Guinée — Programme Ellever',
        'Institutions publiques & Ministères',
        'Entreprises minières & industrielles',
        'Banques & Assurances de Kaloum',
        'Organisations internationales & ONG',
        'PME & Entrepreneurs de Guinée',
      ],
      contact_final: {
        titre: 'Un projet de communication à orchestrer ?',
        sous_titre: 'Notre équipe de Kaloum étudie votre cahier des charges et vous transmet un devis détaillé sous 24 heures ouvrées.',
        cta: 'Demander un devis',
      },
    },
  },
  {
    slug: 'a-propos',
    titre: 'À propos — Agence CONCAM',
    hero_titre: 'Pour une communication bien orchestrée',
    hero_sous_titre: 'Plus de quinze années d’excellence créative, d’impression et d’édition de presse à Conakry.',
    media_id: '11111111-1111-4111-8111-111111111101',
    contenu_json: {
      frise_histoire: [
        {
          annee: '2010',
          titre: 'Création de l’Agence CONCAM à Kaloum',
          texte:
            'Fondation de CONCAM SARL (« Communication et Press ») au cœur de Manquepas, avec l’ambition d’offrir aux entreprises guinéennes un interlocuteur unique couvrant conseil, design et production.',
          image_id: '11111111-1111-4111-8111-111111111101',
        },
        {
          annee: 'Octobre 2016',
          titre: 'Lancement du magazine « Réussite »',
          texte:
            'Création du magazine Réussite en tant que journal de l’entreprenariat, affirmant la vocation éditoriale de l’agence pour promouvoir les talents et bâtisseurs économiques guinéens.',
          image_id: '11111111-1111-4111-8111-111111111106',
        },
        {
          annee: 'Mars 2025',
          titre: 'Présence remarquée au programme Ellever d’Ecobank',
          texte:
            'Participation distinguée au programme Ellever d’Ecobank dédié au leadership féminin et à la croissance des entreprises dirigées par des femmes en Guinée.',
          image_id: '11111111-1111-4111-8111-111111111104',
        },
      ],
      mot_dg: {
        nom: 'Mme Camara Kadiatou Conté',
        fonction: 'Directrice Générale — Agence CONCAM SARL',
        citation:
          'Depuis 2010, notre conviction reste intacte : chaque organisation mérite une communication cohérente, soignée et fidèle à son ambition. De l’objet publicitaire à la presse spécialisée, nous orchestrons chaque détail pour renforcer durablement votre image de marque.',
        image_id: '11111111-1111-4111-8111-111111111106',
      },
      metiers_internes: [
        {
          titre: 'Conception & Studio graphique',
          description: 'Direction artistique, identité visuelle, mise en page éditoriale et maquettage 3D avant fabrication.',
        },
        {
          titre: 'Impression numérique & Offset',
          description: 'Production haute définition petits et grands formats, façonnage, pelliculage et finitions prestige.',
        },
        {
          titre: 'Atelier de marquage',
          description: 'Sérigraphie, broderie textile, tampographie, sublimation et gravure laser sur tous supports.',
        },
        {
          titre: 'Événementiel & Signalétique',
          description: 'Fabrication d’enseignes, totems, stands modulaires et pose complète par nos équipes techniques.',
        },
      ],
      vocation_editoriale: {
        titre: 'Promotion de l’excellence et du leadership guinéen',
        texte:
          'À travers le magazine « Réussite », l’Agence CONCAM donne la parole aux dirigeants, créateurs d’entreprises et innovateurs qui transforment la Guinée. Une ligne éditoriale rigoureuse, positive et ancrée dans les réalités économiques du pays.',
        citation: '« Mettre en lumière l’excellence et le leadership des Guinéens, pour inspirer les générations présentes et futures. »',
      },
      valeurs: [
        {
          titre: 'Qualité premium',
          description: 'Des supports sélectionnés avec exigence, un contrôle colorimétrique rigoureux et des finitions durables.',
        },
        {
          titre: 'Personnalisation soignée',
          description: 'Chaque objet, imprimé ou enseigne est adapté sur mesure aux codes et usages précis de votre marque.',
        },
        {
          titre: 'Image de marque renforcée',
          description: 'Une cohérence visuelle irréprochable sur tous vos points de contact pour marquer durablement les esprits.',
        },
      ],
    },
  },
  {
    slug: 'services',
    titre: 'Nos Services — Agence CONCAM',
    hero_titre: 'Sept familles, soixante-huit solutions',
    hero_sous_titre: 'Un catalogue complet de communication, impression, marquage, signalétique, événementiel et édition de presse.',
    media_id: '11111111-1111-4111-8111-111111111102',
    contenu_json: {
      intro: 'Explorez nos sept familles de services ou accédez directement à la fiche détaillée de chaque solution pour demander votre devis.',
    },
  },
  {
    slug: 'galerie',
    titre: 'Galerie de réalisations — Agence CONCAM',
    hero_titre: 'Nos réalisations en images',
    hero_sous_titre: 'Découvrez nos productions en objets publicitaires, signalétique, stands événementiels, impression et presse.',
    media_id: '11111111-1111-4111-8111-111111111104',
    contenu_json: {
      appel_projet: 'Vous souhaitez un rendu similaire pour votre entreprise ou événement à Conakry ?',
    },
  },
  {
    slug: 'contact',
    titre: 'Contact & Devis — Agence CONCAM',
    hero_titre: 'Parlons de votre projet',
    hero_sous_titre: 'Demandez un devis détaillé ou rendez-nous visite à Manquepas, Kaloum — Conakry.',
    media_id: '11111111-1111-4111-8111-111111111105',
    contenu_json: {
      intro: 'Remplissez le formulaire ci-dessous pour recevoir une réponse personnalisée ou joignez-nous directement par téléphone ou WhatsApp.',
    },
  },
  {
    slug: 'mentions-legales',
    titre: 'Mentions légales & Confidentialité — Agence CONCAM',
    hero_titre: 'Mentions légales et protection des données',
    hero_sous_titre: 'Informations juridiques de CONCAM SARL et engagements relatifs à vos données personnelles.',
    media_id: '11111111-1111-4111-8111-111111111101',
    contenu_json: {
      editeur: 'CONCAM SARL — Communication et Press, dirigée par Mme Camara Kadiatou Conté.',
      siege: 'Manquepas, à environ 50 mètres de la Pharmacie Manquepas, Commune de Kaloum, Conakry, République de Guinée.',
      donnees_personnelles:
        'Les informations recueillies via le formulaire de contact (nom, organisation, courriel, téléphone, pièce jointe) sont exclusivement destinées au traitement de votre demande de devis par l’équipe CONCAM. Aucune donnée personnelle n’est cédée ou transmise à des tiers sans votre consentement explicite.',
      droits:
        'Conformément aux bonnes pratiques de protection des données, vous disposez d’un droit d’accès, de rectification et de suppression de vos messages en écrivant à agenceconcam@gmail.com.',
    },
  },
];

export const DEFAULT_VITRINE_EXPERIENCE = {
  hero_carousels: {
    accueil: {
      mode: 'balayage' as const,
      interval_ms: 4800,
      media_ids: [
        '11111111-1111-4111-8111-111111111101',
        '11111111-1111-4111-8111-111111111104',
        '11111111-1111-4111-8111-111111111105',
        '11111111-1111-4111-8111-111111111103',
        '11111111-1111-4111-8111-111111111102',
      ],
    },
    services: {
      mode: 'balayage' as const,
      interval_ms: 3600,
      media_ids: [
        '11111111-1111-4111-8111-111111111102',
        '11111111-1111-4111-8111-111111111103',
        '11111111-1111-4111-8111-111111111104',
        '11111111-1111-4111-8111-111111111105',
        '11111111-1111-4111-8111-111111111101',
        '11111111-1111-4111-8111-111111111106',
      ],
    },
    'a-propos': {
      mode: 'balayage' as const,
      interval_ms: 4400,
      media_ids: [
        '11111111-1111-4111-8111-111111111101',
        '11111111-1111-4111-8111-111111111106',
        '11111111-1111-4111-8111-111111111104',
      ],
    },
    galerie: {
      mode: 'balayage' as const,
      interval_ms: 4000,
      media_ids: [
        '11111111-1111-4111-8111-111111111104',
        '11111111-1111-4111-8111-111111111103',
        '11111111-1111-4111-8111-111111111105',
        '11111111-1111-4111-8111-111111111102',
      ],
    },
    contact: {
      mode: 'balayage' as const,
      interval_ms: 4500,
      media_ids: [
        '11111111-1111-4111-8111-111111111105',
        '11111111-1111-4111-8111-111111111101',
        '11111111-1111-4111-8111-111111111102',
      ],
    },
  },
  parallax_videos: [
    {
      id: 'px-accueil-atelier',
      actif: true,
      placement: 'accueil_milieu' as const,
      sur_titre: 'Immersion Studio & Ateliers · Kaloum',
      titre: 'De la conception graphique à l’impression grand format',
      sous_titre:
        'Découvrez nos chaînes de production en mouvement : stands modulaires, enseignes LED 3D, marquage textile et éditions prestige.',
      cta_label: 'Explorer le catalogue complet',
      cta_href: '/services',
      media_id: '11111111-1111-4111-8111-111111111201',
    },
    {
      id: 'px-services-atelier',
      actif: true,
      placement: 'services_bandeau' as const,
      sur_titre: 'Production 100 % internalisée à Conakry',
      titre: 'Maîtrise technique sur 68 supports personnalisables',
      sous_titre:
        'Chaque commande est calibrée dans nos ateliers de Manquepas avec contrôle colorimétrique et validation BAT avant tirage.',
      cta_label: 'Demander un devis sur mesure',
      cta_href: '/contact?intent=devis',
      media_id: '11111111-1111-4111-8111-111111111201',
    },
  ],
  portrait_docks: [
    {
      id: 'dock-accueil-services',
      actif: true,
      placement: 'accueil_services' as const,
      badge: 'Motion Design · CONCAM',
      auto_retract: true,
      loop_playlist: false,
      videos: [
        {
          id: 'pv-1',
          media_id: '11111111-1111-4111-8111-111111111202',
          titre: 'Studio & Signalétique 3D',
          sous_titre: 'Enseignes lumineuses et identité architecturale',
        },
        {
          id: 'pv-2',
          media_id: '11111111-1111-4111-8111-111111111203',
          titre: 'Marquage & Magazine Réussite',
          sous_titre: 'Objets publicitaires, textiles brodés et presse',
        },
      ],
    },
    {
      id: 'dock-accueil-poles',
      actif: true,
      placement: 'accueil_poles' as const,
      badge: 'Aperçu Vertical · Ateliers',
      auto_retract: true,
      loop_playlist: false,
      videos: [
        {
          id: 'pv-3',
          media_id: '11111111-1111-4111-8111-111111111203',
          titre: 'Savoir-faire Marquage',
          sous_titre: 'Production série & finitions premium',
        },
        {
          id: 'pv-4',
          media_id: '11111111-1111-4111-8111-111111111202',
          titre: 'Création & Pose sur site',
          sous_titre: 'Accompagnement complet à Conakry',
        },
      ],
    },
  ],
};

export const DEFAULT_CHATBOT_CONFIG = {
  actif: true,
  titre: 'Assistant CONCAM',
  sous_titre: 'Réponses instantanées · Questions fréquentes',
  message_accueil:
    'Bonjour et bienvenue chez Agence CONCAM ! Sélectionnez une question fréquente ci-dessous ou saisissez un mot-clé pour obtenir une réponse immédiate.',
  message_repli:
    'Nous n’avons pas trouvé de réponse exacte dans notre FAQ. Notre équipe de Kaloum se fera un plaisir de vous répondre directement par devis ou WhatsApp (+224 622 85 70 35).',
  qas: [
    {
      id: 'qa-services-catalogue',
      categorie: 'Services & Catalogue',
      question: 'Quels services propose l’Agence CONCAM ?',
      mots_cles: ['services', 'catalogue', 'prestations', 'poles', 'offres', 'que faites vous'],
      reponse:
        'Depuis 2010, Agence CONCAM couvre 2 pôles complémentaires : Création & Design (identité visuelle, signalétique, décoration numérique, édition de presse avec le magazine Réussite) et Marquage & Impression (68 solutions réparties en 7 familles : objets publicitaires, décoration numérique, salon & événementiel, présentoirs, signalétique d’entreprise, impression papier, presse & médias).',
      cta_label: 'Explorer nos 7 familles de services',
      cta_href: '/services',
      ordre: 1,
      actif: true,
    },
    {
      id: 'qa-devis-delais',
      categorie: 'Devis & Délais',
      question: 'Comment demander un devis et sous quel délai répondez-vous ?',
      mots_cles: ['devis', 'prix', 'tarif', 'cout', 'combien', 'delai', 'estimation', 'facture proforma'],
      reponse:
        'Vous pouvez soumettre votre besoin directement via notre formulaire de devis en ligne en précisant la famille de services, les quantités et éventuellement une maquette (JPG, PNG, WebP ou PDF jusqu’à 10 Mo). Notre équipe de Kaloum analyse votre demande et vous transmet une proposition chiffrée sous 24 heures ouvrées.',
      cta_label: 'Demander un devis gratuit',
      cta_href: '/contact?intent=devis',
      ordre: 2,
      actif: true,
    },
    {
      id: 'qa-adresse-horaires',
      categorie: 'Agence & Contact',
      question: 'Où est située l’agence et quels sont vos horaires ?',
      mots_cles: ['adresse', 'localisation', 'ou', 'kaloum', 'manquepas', 'conakry', 'horaires', 'ouverture', 'heures'],
      reponse:
        'Nos bureaux et ateliers sont situés à Manquepas, à environ 50 mètres de la Pharmacie Manquepas, Commune de Kaloum à Conakry. Nous vous accueillons du lundi au jeudi de 08h00 à 13h00 et de 14h00 à 17h00, et le vendredi de 08h00 à 13h00 et de 14h00 à 16h00.',
      cta_label: 'Voir le plan d’accès',
      cta_href: '/contact',
      ordre: 3,
      actif: true,
    },
    {
      id: 'qa-telephone-whatsapp',
      categorie: 'Agence & Contact',
      question: 'Comment joindre rapidement CONCAM par téléphone ou WhatsApp ?',
      mots_cles: ['telephone', 'whatsapp', 'appeler', 'numero', 'contact', 'mail', 'email', 'courriel'],
      reponse:
        'Vous pouvez appeler nos conseillers au +224 622 85 70 35, +224 620 42 87 29 ou +224 628 20 98 66, nous écrire à agenceconcam@gmail.com, ou discuter directement sur WhatsApp (+224 622 85 70 35) pour un suivi réactif.',
      cta_label: 'Accéder aux coordonnées',
      cta_href: '/contact',
      ordre: 4,
      actif: true,
    },
    {
      id: 'qa-objets-publicitaires',
      categorie: 'Marquage & Objets',
      question: 'Personnalisez-vous des objets publicitaires et textiles en série ?',
      mots_cles: ['objet', 'objets', 'cadeau', 'mug', 'stylo', 'polo', 'tshirt', 'sac', 'broderie', 'serigraphie', 'goodies'],
      reponse:
        'Oui ! Nous personnalisons mugs, stylos gravés, carnets, clés USB, sacs tote, polos brodés, tee-shirts, casquettes et coffrets dirigeants avec différentes techniques durables (sérigraphie, broderie, tampographie, sublimation et gravure laser).',
      cta_label: 'Voir Objets publicitaires',
      cta_href: '/services/objets-publicitaires',
      ordre: 5,
      actif: true,
    },
    {
      id: 'qa-enseignes-signaletique',
      categorie: 'Signalétique & Pose',
      question: 'Concevez-vous et posez-vous des enseignes lumineuses LED ?',
      mots_cles: ['enseigne', 'led', 'lumineuse', 'totem', 'signaletique', 'plaque', 'lettre', '3d', 'facade', 'pose'],
      reponse:
        'Oui, notre pôle technique conçoit, fabrique et installe sur site vos enseignes 3D rétroéclairées LED, totems d’entrée, plaques de portes, vitrophanies et signalétiques intérieures ou routières adaptées au climat côtier de Conakry.',
      cta_label: 'Découvrir la signalétique',
      cta_href: '/services/signaletique-entreprise',
      ordre: 6,
      actif: true,
    },
    {
      id: 'qa-stands-evenementiel',
      categorie: 'Événementiel & Impression',
      question: 'Proposez-vous des stands, roll-ups et kits pour salons et forums ?',
      mots_cles: ['stand', 'salon', 'evenement', 'rollup', 'roll up', 'kakemono', 'photocall', 'badge', 'bache', 'banderole'],
      reponse:
        'Nous livrons des dispositifs clé en main pour forums, conférences et lancements : stands modulaires, murs d’image photocall, roll-ups 85x200 cm, drapeaux oriflammes, badges nominatifs et comptoirs d’accueil personnalisés.',
      cta_label: 'Voir Salon et Événementiel',
      cta_href: '/services/salon-et-evenementiel',
      ordre: 7,
      actif: true,
    },
    {
      id: 'qa-impression-papier',
      categorie: 'Événementiel & Impression',
      question: 'Réalisez-vous l’impression de cartes de visite, brochures et chemises ?',
      mots_cles: ['carte', 'cartes', 'brochure', 'flyer', 'depliant', 'chemise', 'calendrier', 'offset', 'papier', 'carnet'],
      reponse:
        'Notre atelier réalise cartes de visite (pelliculage soft-touch, vernis sélectif, dorure), flyers, dépliants, brochures reliées, chemises à rabats, carnets autocopiants numérotés et calendriers d’entreprise avec validation BAT avant tirage.',
      cta_label: 'Voir Impression papier',
      cta_href: '/services/impression-papier',
      ordre: 8,
      actif: true,
    },
    {
      id: 'qa-magazine-reussite',
      categorie: 'Presse & Médias',
      question: 'Comment paraître dans le magazine « Réussite » ?',
      mots_cles: ['reussite', 'magazine', 'presse', 'journal', 'publireportage', 'interview', 'article', 'media'],
      reponse:
        'Lancé en octobre 2016 par CONCAM, le magazine « Réussite » met en valeur l’entrepreneuriat et le leadership guinéens. Vous pouvez réserver des encarts publicitaires ou commander un publi-reportage rédigé par notre rédaction.',
      cta_label: 'Découvrir Presse & Médias',
      cta_href: '/services/presse-et-medias',
      ordre: 9,
      actif: true,
    },
    {
      id: 'qa-galerie-realisations',
      categorie: 'Services & Catalogue',
      question: 'Où puis-je consulter des exemples concrets de vos réalisations ?',
      mots_cles: ['galerie', 'realisations', 'portfolio', 'exemples', 'photos', 'projets', 'references'],
      reponse:
        'Notre galerie rassemble nos projets réalisés à Conakry et en Guinée par famille de services : habillages de bureaux, stands institutionnels, coffrets cadeaux, enseignes LED et éditions du magazine Réussite.',
      cta_label: 'Parcourir la galerie',
      cta_href: '/galerie',
      ordre: 10,
      actif: true,
    },
  ],
};


