import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create test user
  const hashedPassword = await bcrypt.hash('password123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      password: hashedPassword,
      name: 'Test User',
    },
  });

  console.log('✅ Created user:', user.email);

  // Create sample project
  const sampleProject = {
    id: 'sample-project-1',
    version: 1,
    seed: 42,
    width: 1920,
    height: 1080,
    fps: 30,
    duration: 5,
    sampleRate: 48000,
    background: { r: 255, g: 255, b: 255, a: 1 },
    tracks: [
      {
        id: 'track-1',
        kind: 'video',
        clips: [
          {
            id: 'clip-1',
            start: 0,
            end: 5,
            layer: {
              kind: 'text',
              text: 'Hello Video Editor!',
              font: { id: 'font-arial' },
              textStyle: {
                fontSize: 72,
                color: { r: 0, g: 0, b: 0, a: 1 },
                align: 'center',
                baseline: 'middle',
              },
              transform: {
                anchor: { x: 0.5, y: 0.5 },
                position: {
                  keyframes: [
                    { t: 0, value: { x: 960, y: 540 }, ease: 'ease-out' },
                  ],
                },
                scale: {
                  keyframes: [{ t: 0, value: { x: 1, y: 1 } }],
                },
                rotation: {
                  keyframes: [{ t: 0, value: 0 }],
                },
                opacity: {
                  keyframes: [
                    { t: 0, value: 0, ease: 'ease-in' },
                    { t: 1, value: 1 },
                    { t: 4, value: 1, ease: 'ease-out' },
                    { t: 5, value: 0 },
                  ],
                },
              },
              fx: [
                {
                  kind: 'dropShadow',
                  offset: { x: 4, y: 4 },
                  color: { r: 0, g: 0, b: 0, a: 0.5 },
                  blur: 8,
                },
              ],
            },
          },
        ],
      },
    ],
    assets: {},
    fonts: [
      {
        id: 'font-arial',
        family: 'Arial',
        weight: 400,
        style: 'normal',
      },
    ],
  };

  const project = await prisma.project.upsert({
    where: { id: 'sample-project-1' },
    update: {},
    create: {
      id: 'sample-project-1',
      name: 'Sample Text Animation',
      data: sampleProject as any,
      ownerId: user.id,
    },
  });

  console.log('✅ Created project:', project.name);

  // Create default fonts (system fonts)
  const defaultFonts = [
    { family: 'Arial', weight: 400, style: 'normal' },
    { family: 'Arial', weight: 700, style: 'normal' },
    { family: 'Helvetica', weight: 400, style: 'normal' },
    { family: 'Times New Roman', weight: 400, style: 'normal' },
    { family: 'Courier New', weight: 400, style: 'normal' },
  ];

  for (const font of defaultFonts) {
    await prisma.font.upsert({
      where: {
        family_weight_style: {
          family: font.family,
          weight: font.weight,
          style: font.style,
        },
      },
      update: {},
      create: {
        family: font.family,
        weight: font.weight,
        style: font.style,
        bucketKey: `fonts/system/${font.family}-${font.weight}-${font.style}.ttf`,
        metadata: {
          source: 'system',
          glyphCount: 0,
        },
      },
    });
  }

  console.log('✅ Created default fonts');

  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
