const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function main() {
  try {
    console.log('🌱 Seeding database...')

    // Insert default languages
    await prisma.langage.createMany({
      data: [
        { name: 'Français', code: 'FR' },
        { name: 'English', code: 'EN' },
        { name: 'Español', code: 'ES' },
        { name: 'Deutsch', code: 'DE' }
      ],
      skipDuplicates: true
    })

    // Insert sample images
    await prisma.image.createMany({
      data: [
        { name: 'default-logo.png', storage: '/images/logos/default-logo.png' },
        { name: 'product-sample.jpg', storage: '/images/products/product-sample.jpg' },
        { name: 'gamme-banner.jpg', storage: '/images/gammes/gamme-banner.jpg' }
      ],
      skipDuplicates: true
    })

    // Insert sample gammes
    await prisma.gamme.createMany({
      data: [
        { name: 'Gamme Premium', actif: true, ordre: 1, logo: '/images/logos/premium-logo.png' },
        { name: 'Gamme Standard', actif: true, ordre: 2, logo: '/images/logos/standard-logo.png' },
        { name: 'Gamme Économique', actif: true, ordre: 3, logo: '/images/logos/eco-logo.png' }
      ],
      skipDuplicates: true
    })

    // Insert sample groupes
    await prisma.groupe.createMany({
      data: [
        { groupename: 'Électronique', actif: true, ordre: 1 },
        { groupename: 'Mobilier', actif: true, ordre: 2 },
        { groupename: 'Textile', actif: true, ordre: 3 }
      ],
      skipDuplicates: true
    })

    console.log('✅ Database seeded successfully!')
  } catch (error) {
    console.error('❌ Error seeding database:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
