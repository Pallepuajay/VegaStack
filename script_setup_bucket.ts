import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Creating avatars bucket...');
  try {
    await prisma.$executeRawUnsafe(`
      INSERT INTO storage.buckets (id, name, public) 
      VALUES ('avatars', 'avatars', true) 
      ON CONFLICT DO NOTHING;
    `);
    
    await prisma.$executeRawUnsafe(`
      CREATE POLICY "Public Access" ON storage.objects FOR ALL USING (bucket_id = 'avatars');
    `).catch(e => console.log('Policy may already exist:', e.message));

    console.log('Bucket "avatars" created successfully and made public!');
  } catch (error) {
    console.error('Failed to create bucket:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
