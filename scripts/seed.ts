/**
 * Seed: first admin + starter content taken from the note conceptuelle and the designer's mockup.
 * Run once:  npm run seed   (idempotent: skips what already exists)
 */
import 'dotenv/config'
import path from 'path'
import { fileURLToPath } from 'url'
import { readFile } from 'fs/promises'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const dir = path.dirname(fileURLToPath(import.meta.url))
const pub = (f: string) => path.resolve(dir, '../public/images', f)

const rich = (paras: string[]) => ({
  root: {
    type: 'root', format: '', indent: 0, version: 1, direction: 'ltr',
    children: paras.map((t) => ({ type: 'paragraph', format: '', indent: 0, version: 1, direction: 'ltr', textFormat: 0, textStyle: '', children: [{ type: 'text', text: t, format: 0, style: '', mode: 'normal', detail: 0, version: 1 }] })),
  },
})

async function upload(payload: Awaited<ReturnType<typeof getPayload>>, file: string, alt: string, extra: Record<string, unknown> = {}) {
  const existing = await payload.find({ collection: 'media', where: { alt: { equals: alt } }, limit: 1 })
  if (existing.docs[0]) return existing.docs[0]
  const data = await readFile(pub(file))
  return payload.create({ collection: 'media', data: { alt, ...extra }, file: { data, name: file, mimetype: 'image/webp', size: data.length } })
}

async function main() {
  const payload = await getPayload({ config })

  // 1) admin
  const email = process.env.SEED_ADMIN_EMAIL || 'admin@mohamedvessah.org'
  const users = await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1 })
  if (!users.docs.length) {
    await payload.create({ collection: 'users', data: { email, password: process.env.SEED_ADMIN_PASSWORD || 'ChangeMe-Now-2027!', nom: 'Administrateur', role: 'admin' } })
    console.log('✔ admin créé :', email)
  }

  // 2) site settings
  await payload.updateGlobal({
    slug: 'site',
    data: {
      accroche: 'Massangam, des actes, pas des promesses.',
      citation: 'Pour moi, être un leader, c’est avant tout savoir écouter. C’est comprendre les besoins des populations, apporter des solutions concrètes et assumer pleinement la responsabilité de ses décisions et de leurs résultats.',
      bandeaux: [
        { texte: 'Le 7 février, votez pour le développement', italique: 'votez' },
        { texte: 'Votez pour la prospérité de Massangam', italique: 'prospérité' },
        { texte: 'De l’eau potable dans chaque village', italique: 'chaque village' },
        { texte: 'Des emplois pour nos jeunes', italique: 'nos jeunes' },
        { texte: 'Massangam, grenier de l’Afrique', italique: 'grenier' },
      ],
      chiffres: [
        { valeur: '56 M', label: 'investis dans les 26 villages', source: 'Cameroon Tribune, 17 avril 2024' },
        { valeur: '2350', label: 'Cartes d’identité financées' },
        { valeur: '28', label: 'Forages' },
        { valeur: '15', label: 'Motos offertes' },
        { valeur: '04', label: 'Éditions du Tournoi de l’espoir' },
      ],
      affiliation: 'Site officiel de la campagne de Mohamed Vessah Kossovo, candidat aux élections municipales de Massangam du 7 février 2027. Responsable éditorial : équipe de campagne Vessah 27.',
    },
  })

  // 3) programme
  await payload.updateGlobal({
    slug: 'programme',
    data: {
      titre: 'Ce qu’il faut savoir pour voter en connaissance de cause',
      intro: 'J’aurais aimé faire plus. Mais, en simple citoyen, mes moyens ne me permettaient pas de répondre à toutes vos attentes. C’est de là que naît mon engagement dans la vie municipale : une démarche structurée, des priorités claires, des résultats mesurables, qui tient compte des réalités de chacun de nos 26 villages.',
      engagement: 'Je ne le ferai pas seul. J’ai besoin de vous tous, fils et filles de Massangam. Nous construirons cette commune ensemble, pour nos enfants et pour la postérité.',
      axes: [
        { titre: 'Moderniser l’agriculture : faire de Massangam un grenier', icone: 'agriculture', besoin: 'Les planteurs de café, de cacao et de plantain vendent mal et produisent avec des outils d’un autre âge.', solution: 'Appui aux coopératives, accès aux intrants et au petit matériel, pistes de collecte, organisation de la vente groupée.', resultats: 'Un meilleur prix pour le producteur et plus d’hectares cultivés.', conditions: 'Partenariats avec les coopératives existantes et les services agricoles ; budget communal et partenaires.', competenceCommunale: true },
        { titre: 'L’eau potable dans chaque village', icone: 'eau', besoin: 'Plusieurs villages n’ont pas de point d’eau fonctionnel.', solution: 'Programme de forages et de réhabilitation, comités de gestion formés dans chaque village.', resultats: 'Chaque village équipé d’un point d’eau entretenu.', conditions: 'Plan pluriannuel, suivi public de l’avancement sur ce site.', competenceCommunale: true },
        { titre: 'Routes et pistes rurales praticables', icone: 'route', besoin: 'L’état des routes isole les villages et renchérit le transport des récoltes.', solution: 'Entretien régulier des pistes prioritaires, cantonnage communal.', resultats: 'Des routes praticables toute l’année sur les axes de production.', conditions: 'Programmation annuelle avec les chefs de village.', competenceCommunale: true },
        { titre: 'Écoles, enseignants et bourses', icone: 'ecole', besoin: 'Des écoles sans enseignants suffisants et des familles qui ne peuvent pas suivre.', solution: 'Appui aux enseignants vacataires, bourses communales au mérite, équipement numérique des établissements.', resultats: 'Moins d’abandons, plus de réussite aux examens.', conditions: 'Dans le respect des compétences de l’État et de la commune.', competenceCommunale: true },
        { titre: 'Santé de proximité', icone: 'sante', besoin: 'Les centres de santé manquent de matériel.', solution: 'Équipement des centres de santé, appui au projet de pavillon hospitalier.', resultats: 'Des soins de base accessibles sans quitter l’arrondissement.', conditions: 'Coordination avec le district de santé.', competenceCommunale: true },
        { titre: 'Emploi des jeunes et entrepreneuriat', icone: 'emploi', besoin: 'Les jeunes partent faute d’activité.', solution: 'Appui aux petites entreprises locales, transport, formation professionnelle courte.', resultats: 'Des emplois créés sur place.', conditions: 'Partenariats avec les entreprises de l’arrondissement.', competenceCommunale: true },
      ],
      competences: 'La commune agit sur : l’état civil, les écoles maternelles et primaires, les centres de santé intégrés, l’eau et l’assainissement, les pistes rurales, les marchés et gares routières, l’appui aux activités agricoles et artisanales. Les routes nationales, les lycées et les hôpitaux relèvent de l’État : la commune peut y contribuer et plaider, pas décider seule.',
    },
  })

  // 3b) English versions of the globals
  await payload.updateGlobal({
    slug: 'site', locale: 'en',
    data: {
      accroche: 'Massangam, deeds, not promises.',
      citation: 'For me, being a leader means first of all knowing how to listen. It means understanding people’s needs, bringing concrete solutions and taking full responsibility for one’s decisions and their results.',
      bandeaux: [
        { texte: 'On 7 February, vote for development', italique: 'vote' },
        { texte: 'Vote for the prosperity of Massangam', italique: 'prosperity' },
        { texte: 'Clean water in every village', italique: 'every village' },
        { texte: 'Jobs for our youth', italique: 'our youth' },
        { texte: 'Massangam, breadbasket of Africa', italique: 'breadbasket' },
      ],
      chiffres: [
        { valeur: '56 M', label: 'FCFA invested in the 26 villages', source: 'Cameroon Tribune, 17 April 2024' },
        { valeur: '2350', label: 'ID cards financed' },
        { valeur: '28', label: 'Boreholes' },
        { valeur: '15', label: 'Motorbikes donated' },
        { valeur: '04', label: 'Editions of the Hope Tournament' },
      ],
      affiliation: 'Official campaign website of Mohamed Vessah Kossovo, candidate in the Massangam municipal elections of 7 February 2027. Editorial responsibility: Vessah 27 campaign team.',
    },
  })
  await payload.updateGlobal({
    slug: 'programme', locale: 'en',
    data: {
      titre: 'What you need to know to vote with full knowledge',
      intro: 'I wish I could have done more. But as a private citizen, my means did not allow me to meet all your expectations. That is where my commitment to municipal life comes from: a structured approach, clear priorities, measurable results, that takes into account the realities of each of our 26 villages.',
      engagement: 'I will not do it alone. I need all of you, sons and daughters of Massangam. We will build this municipality together, for our children and for posterity.',
      axes: [
        { titre: 'Modernise agriculture: make Massangam a breadbasket', icone: 'agriculture', besoin: 'Coffee, cocoa and plantain farmers sell badly and produce with outdated tools.', solution: 'Support for cooperatives, access to inputs and small equipment, collection tracks, organised group selling.', resultats: 'A better price for the producer and more hectares under cultivation.', conditions: 'Partnerships with existing cooperatives and agricultural services; municipal budget and partners.', competenceCommunale: true },
        { titre: 'Clean water in every village', icone: 'eau', besoin: 'Several villages have no working water point.', solution: 'Borehole and rehabilitation programme, trained management committees in each village.', resultats: 'Every village equipped with a maintained water point.', conditions: 'Multi-year plan, public progress tracking on this site.', competenceCommunale: true },
        { titre: 'Passable roads and rural tracks', icone: 'route', besoin: 'The state of the roads isolates villages and raises the cost of transporting harvests.', solution: 'Regular maintenance of priority tracks, municipal road gangs.', resultats: 'Roads passable all year round on production routes.', conditions: 'Annual programming with village chiefs.', competenceCommunale: true },
        { titre: 'Schools, teachers and scholarships', icone: 'ecole', besoin: 'Schools without enough teachers and families who cannot keep up.', solution: 'Support for contract teachers, merit-based municipal scholarships, digital equipment for schools.', resultats: 'Fewer dropouts, more exam success.', conditions: 'Within the competences of the State and the municipality.', competenceCommunale: true },
        { titre: 'Local healthcare', icone: 'sante', besoin: 'Health centres lack equipment.', solution: 'Equipping health centres, support for the hospital ward project.', resultats: 'Basic care accessible without leaving the district.', conditions: 'Coordination with the health district.', competenceCommunale: true },
        { titre: 'Youth employment and entrepreneurship', icone: 'emploi', besoin: 'Young people leave for lack of activity.', solution: 'Support for small local businesses, transport, short vocational training.', resultats: 'Jobs created locally.', conditions: 'Partnerships with the district’s businesses.', competenceCommunale: true },
      ],
      competences: 'The municipality acts on: civil registry, nursery and primary schools, integrated health centres, water and sanitation, rural tracks, markets and bus stations, support for agricultural and craft activities. National roads, high schools and hospitals belong to the State: the municipality can contribute and advocate, not decide alone.',
    },
  })

  // 4) media + articles (from the mockup)
  const terrain = await upload(payload, 'photo-terrain.webp', 'Mohamed Vessah à l’écoute des habitants sur le terrain', { lieu: 'Massangam' })
  const manioc = await upload(payload, 'photo-manioc.webp', 'Récolte de manioc à Massangam', { lieu: 'Massangam' })
  const interview = await upload(payload, 'photo-interview.webp', 'Mohamed Vessah répond à la presse', { lieu: 'Massangam' })
  const market = await upload(payload, 'photo-market.webp', 'Mohamed Vessah au marché avec les habitants', { lieu: 'Massangam' })

  const articles = [
    { titre: '28 forages, 26 villages : l’eau potable, une promesse déjà tenue', slug: '28-forages-26-villages', date: '2026-12-12', categorie: 'actualite', couverture: terrain.id, extrait: 'Avant même la campagne, 28 forages ont été financés et réalisés dans les villages de l’arrondissement. Retour sur un engagement concret.', contenu: rich(['Depuis 2019, Mohamed Vessah a financé la réalisation de forages dans plusieurs villages de Massangam. Chaque forage est confié à un comité de gestion local.', 'Les prochaines étapes : la réhabilitation des points d’eau anciens et l’équipement des villages non encore couverts.']) },
    { titre: 'Agriculture : vivre de son travail de la terre', slug: 'agriculture-vivre-de-son-travail', date: '2026-12-16', categorie: 'terrain', couverture: manioc.id, extrait: 'Café, cacao, manioc, plantain : la richesse de Massangam est dans ses champs. Comment en faire le grenier de la région.', contenu: rich(['Massangam produit, mais les producteurs vendent mal. La modernisation de l’agriculture est l’axe central du programme municipal.', 'Vente groupée, intrants, pistes de collecte : trois leviers concrets à la portée d’une commune.']) },
    { titre: 'Massangam 2027 : la candidature de Mohamed Vessah est officielle', slug: 'candidature-officielle', date: '2027-01-05', categorie: 'communique', couverture: interview.id, extrait: 'Mohamed Vessah Kossovo est officiellement candidat aux élections municipales de Massangam du 7 février 2027.', contenu: rich(['Communiqué de l’équipe de campagne. Les détails du programme sont disponibles dans la rubrique Municipales 2027 et dans les documents officiels.']) },
  ]
  const articlesEn: Record<string, { titre: string; extrait: string; contenu: unknown }> = {
    '28-forages-26-villages': { titre: '28 boreholes, 26 villages: clean water, a promise already kept', extrait: 'Even before the campaign, 28 boreholes were financed and built in the villages of the district. A look back at a concrete commitment.', contenu: rich(['Since 2019, Mohamed Vessah has financed boreholes in several villages of Massangam. Each borehole is entrusted to a local management committee.', 'Next steps: rehabilitating old water points and equipping the villages not yet covered.']) },
    'agriculture-vivre-de-son-travail': { titre: 'Agriculture: making a living from the land', extrait: 'Coffee, cocoa, cassava, plantain: Massangam’s wealth is in its fields. How to make it the region’s breadbasket.', contenu: rich(['Massangam produces, but producers sell badly. Modernising agriculture is the central axis of the municipal programme.', 'Group selling, inputs, collection tracks: three concrete levers within a municipality’s reach.']) },
    'candidature-officielle': { titre: 'Massangam 2027: Mohamed Vessah’s candidacy is official', extrait: 'Mohamed Vessah Kossovo is officially a candidate in the Massangam municipal elections of 7 February 2027.', contenu: rich(['Campaign team press release. Programme details are available under Municipal 2027 and in the official documents.']) },
  }
  for (const a of articles) {
    const ex = await payload.find({ collection: 'articles', where: { slug: { equals: a.slug } }, limit: 1 })
    let id = ex.docs[0]?.id
    if (!id) id = (await payload.create({ collection: 'articles', data: { ...a, _status: 'published' } as never })).id
    const en = articlesEn[a.slug]
    if (en) await payload.update({ collection: 'articles', id, locale: 'en', data: { ...en, _status: 'published' } as never })
  }

  // 5) a first réalisation
  const ex = await payload.find({ collection: 'realisations', where: { slug: { equals: 'forages-villages' } }, limit: 1 })
  if (!ex.docs.length) {
    await payload.create({ collection: 'realisations', data: { titre: 'Forages dans plusieurs villages', slug: 'forages-villages', secteur: 'eau', village: 'Massangam (26 villages)', date: '2024-04-01', etat: 'achevee', resume: 'Financement et réalisation de forages dans plusieurs villages de l’arrondissement, rapportés par la presse en avril 2024.', photos: [terrain.id, market.id], sources: [{ titre: 'Cameroon Tribune — 56 millions de FCFA pour le développement de Massangam (17 avril 2024)', url: 'https://www.cameroon-tribune.cm/article.html/64425/fr.html/details_2' }], _status: 'published' } as never })
  }

  // 6) album
  const al = await payload.find({ collection: 'albums', where: { slug: { equals: 'sur-le-terrain' } }, limit: 1 })
  if (!al.docs.length) {
    await payload.create({ collection: 'albums', data: { titre: 'Sur le terrain avec les habitants', slug: 'sur-le-terrain', date: '2026-12-01', lieu: 'Massangam', couverture: market.id, medias: [market.id, terrain.id, manioc.id, interview.id], description: 'Premières images de la campagne : marchés, champs, rencontres.' } })
  }

  // 7) documents officiels (placeholders to replace in the admin)
  const DOCS = [
    ['manifeste', 'Manifeste municipal (PDF complet)', 'Ma vision et mon projet pour Massangam, en 27 pages', 1, false],
    ['contrat-moral', 'Contrat moral de performance', 'Mes cinq engagements pour gouverner avec intégrité et rendre compte de ma gestion', 2, false],
    ['100-jours', 'Les 100 premiers jours', 'Ce que je ferai dès mon arrivée à la mairie', 3, true],
    ['visuels', 'Affiche et visuels de campagne', 'À imprimer ou à partager sur WhatsApp et Facebook', 4, false],
  ] as const
  for (const [f, titre, description, ordre, miseEnAvant] of DOCS) {
    const ex = await payload.find({ collection: 'documents', where: { titre: { equals: titre } }, limit: 1 })
    if (ex.docs.length) continue
    const data = await readFile(path.resolve(dir, 'placeholders', `${f}.pdf`))
    await payload.create({ collection: 'documents', data: { titre, description, ordre, miseEnAvant, public: true }, file: { data, name: `${f}.pdf`, mimetype: 'application/pdf', size: data.length } })
  }

  console.log('✔ contenu de démarrage en place')
  process.exit(0)
}

main().catch((e) => { console.error(e); process.exit(1) })
