import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// Définition des types pour les traductions
interface Translation {
  object_has_langage_id: number;
  langage_id: number;
  designation: string;
  langage: {
    langage_id: number;
    name: string;
    code: string;
  };
}

// Définition du type pour les produits avec leurs relations
interface ProduitWithRelations {
  produit_id: number;
  name: string;
  code: string;
  colisage: string | null;
  dosage: string | null;
  gamme_id: number | null;
  groupe_id: number | null;
  actif: boolean;
  ordre: number | null;
  photo: string | null;
  object_has_images?: Array<{
    image: {
      image_id: number;
      name: string;
      storage: string;
    };
  }>;
  translations: Translation[];
  gamme?: {
    gamme_id: number;
    name: string;
    translations: Translation[];
  } | null;
  groupe?: {
    groupe_id: number;
    groupename: string;
    translations: Translation[];
  } | null;
}

// Helper function to get images for a product
async function getProductImages(produitId: number) {
  const images = await prisma.objectHasImage.findMany({
    where: {
      object_id: produitId,
      type_object: 'PRODUIT',
    },
    include: {
      image: true,
    },
  })
  return images.map(img => ({
    image_id: img.image_id,
    url: `/api/images/${img.image_id}`,
    name: img.image.name,
  }))
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const language = searchParams.get('language')
  const gammeIds = searchParams.get('gammeIds')
  console.log('Début de la requête GET /api/produits');
  try {
    // Vérifier la connexion à la base de données
    try {
      await prisma.$connect();
      console.log('Connexion à la base de données établie avec succès');
      
      // Vérifier si la table produit existe et contient des données
      const count = await prisma.produit.count();
      console.log(`Nombre de produits dans la base de données: ${count}`);
      
      if (count === 0) {
        console.warn('La table produit est vide');
      }
    } catch (dbError) {
      console.error('Erreur de connexion à la base de données:', dbError);
      return NextResponse.json({ 
        error: 'Erreur de connexion à la base de données',
        details: dbError instanceof Error ? dbError.message : 'Erreur inconnue'
      }, { status: 500 });
    }

    // Récupérer les produits avec leurs relations de base
    console.log('Récupération des produits depuis la base de données...');
    // D'abord, récupérer les produits avec les relations de base
    console.log('Récupération des produits de base...');
    let produits = [];
    try {
      const whereClause: any = {
        actif: true // Filtrer seulement les produits actifs
      }
      
      // Filter by gammeIds if provided
      if (gammeIds) {
        const gammeIdsArray = gammeIds.split(',').map(id => parseInt(id.trim()))
        whereClause.gamme_id = { in: gammeIdsArray }
      }
      
      produits = await prisma.produit.findMany({
        where: whereClause,
        include: {
          gamme: true,
          groupe: true,
          _count: {
            select: { catalogue_details: true },
          },
        },
        orderBy: [
          { ordre: 'asc' },
          { name: 'asc' },
        ],
      });
      console.log(`Produits récupérés: ${produits.length}`);
    } catch (error) {
      console.error('Erreur lors de la récupération des produits:', error);
      return NextResponse.json({ 
        error: 'Erreur lors de la récupération des produits',
        details: error instanceof Error ? error.message : 'Erreur inconnue'
      }, { status: 500 });
    }

    // Ensuite, récupérer les traductions pour tous les produits
    const produitsIds = produits.map(p => p.produit_id);
    const gammesIds = produits.map(p => p.gamme_id).filter((id): id is number => id !== null);
    const groupesIds = produits.map(p => p.groupe_id).filter((id): id is number => id !== null);

    const [translations, gammesTranslations, groupesTranslations] = await Promise.all([
      // Traductions des produits
      prisma.objectHasLangage.findMany({
        where: {
          object_id: { in: produitsIds },
          type_object: 'PRODUIT',
        },
        include: {
          langage: true,
        },
      }),
      // Traductions des gammes
      prisma.objectHasLangage.findMany({
        where: {
          object_id: { in: gammesIds },
          type_object: 'GAMME',
        },
        include: {
          langage: true,
        },
      }),
      // Traductions des groupes
      prisma.objectHasLangage.findMany({
        where: {
          object_id: { in: groupesIds },
          type_object: 'GROUPE',
        },
        include: {
          langage: true,
        },
      }),
    ]);

    // Fusionner les données
    const produitsWithRelations = produits.map(produit => {
      const produitTranslations = translations.filter(t => t.object_id === produit.produit_id);
      const gammeTranslations = produit.gamme_id 
        ? gammesTranslations.filter(t => t.object_id === produit.gamme_id)
        : [];
      const groupeTranslations = produit.groupe_id 
        ? groupesTranslations.filter(t => t.object_id === produit.groupe_id)
        : [];

      return {
        ...produit,
        translations: produitTranslations,
        gamme: produit.gamme ? {
          ...produit.gamme,
          translations: gammeTranslations,
        } : null,
        groupe: produit.groupe ? {
          ...produit.groupe,
          translations: groupeTranslations,
        } : null,
      };
    });

    console.log(`Nombre de produits récupérés: ${produits.length}`);
    
    // Récupérer les images pour chaque produit
    console.log('Récupération des images pour chaque produit...');
    const produitsWithImages = await Promise.all(
      produitsWithRelations.map(async (produit) => {
        const images = await prisma.objectHasImage.findMany({
          where: {
            object_id: produit.produit_id,
            type_object: 'PRODUIT'
          },
          include: {
            image: true
          },
          orderBy: {
            object_has_image_id: 'asc'
          },
          take: 1 // On ne prend que la première image
        });

        return {
          ...produit,
          object_has_images: images
        };
      })
    ) as unknown as ProduitWithRelations[];

    console.log('Formatage des données des produits...');
    // Formater les données des produits
    const produitsFormatted = produitsWithImages.map((produit: ProduitWithRelations) => {
      // Récupérer l'image principale - utiliser directement le chemin de stockage
      const mainImage = produit.object_has_images?.[0]?.image;
      let imageUrl = null;
      
      if (produit.photo) {
        // Si le produit a un champ photo, l'utiliser en priorité
        imageUrl = produit.photo.startsWith('http') ? produit.photo : 
                  produit.photo.startsWith('/') ? produit.photo : 
                  `/uploads/${produit.photo}`;
      } else if (mainImage?.storage) {
        // Sinon, utiliser l'image de la table object_has_images
        imageUrl = mainImage.storage.startsWith('http') ? mainImage.storage : 
                  mainImage.storage.startsWith('/') ? mainImage.storage : 
                  `/uploads/${mainImage.storage}`;
      }
      
      // Formater les traductions
      const translations: Translation[] = (produit.translations || []).map((t: Translation) => ({
        object_has_langage_id: t.object_has_langage_id,
        langage_id: t.langage_id,
        designation: t.designation,
        langage: t.langage
      }));

      // Formater la gamme avec ses traductions
      const gamme = produit.gamme ? {
        gamme_id: produit.gamme.gamme_id,
        name: produit.gamme.name,
        translations: (produit.gamme.translations || []).map((t: Translation) => ({
          object_has_langage_id: t.object_has_langage_id,
          langage_id: t.langage_id,
          designation: t.designation,
          langage: t.langage
        }))
      } : null;

      // Formater le groupe avec ses traductions
      const groupe = produit.groupe ? {
        groupe_id: produit.groupe.groupe_id,
        groupename: (produit.groupe as any).groupename, // Utilisation de any car groupename n'est pas dans le type de base
        translations: ((produit.groupe as any).translations || []).map((t: Translation) => ({
          object_has_langage_id: t.object_has_langage_id,
          langage_id: t.langage_id,
          designation: t.designation,
          langage: t.langage
        }))
      } : null;

      // Retourner l'objet produit formaté
      return {
        ...produit,
        photo: imageUrl,
        translations,
        gamme,
        groupe,
        // Supprimer les propriétés non nécessaires dans la réponse
        object_has_images: undefined
      };
    });

    console.log('Envoi de la réponse avec', produitsFormatted.length, 'produits');
    return NextResponse.json(produitsFormatted)
  } catch (error) {
    console.error("Error fetching produits:", error)
    return NextResponse.json({ 
      error: "Failed to fetch produits",
      message: error instanceof Error ? error.message : 'Erreur inconnue'
    }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, code, colisage, dosage, gamme_id, groupe_id, actif, ordre, image_id } = body

    // Démarrer une transaction
    const produit = await prisma.$transaction(async (prisma) => {
      // Créer le produit
      const newProduit = await prisma.produit.create({
        data: {
          name,
          code,
          colisage,
          dosage,
          gamme_id,
          groupe_id,
          actif,
          ordre,
        },
      })

      // Si une image est sélectionnée, créer la relation
      if (image_id) {
        await prisma.objectHasImage.create({
          data: {
            image_id,
            object_id: newProduit.produit_id,
            type_object: 'PRODUIT',
          },
        })
      }

      // Récupérer le produit avec ses relations
      return prisma.produit.findUnique({
        where: { produit_id: newProduit.produit_id },
        include: {
          gamme: { select: { name: true } },
          groupe: { select: { groupename: true } },
          _count: { select: { catalogue_details: true } },
        },
      })
    })

    return NextResponse.json(produit, { status: 201 })
  } catch (error: any) {
    console.error("Error creating produit:", error)
    return NextResponse.json(
      { 
        error: "Failed to create produit", 
        details: error?.message || 'Unknown error' 
      },
      { status: 500 }
    )}
}
