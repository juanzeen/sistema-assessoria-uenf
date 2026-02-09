/**
 * Script para popular o banco de dados com os departamentos oficiais da UENF
 * 
 * Uso: node scripts/seed-departments.mjs
 */

import mysql from 'mysql2/promise';

// Departamentos oficiais da UENF
const UENF_DEPARTMENTS = [
  {
    name: 'Reitoria',
    description: 'Gabinete do Reitor - Administração Central da UENF',
  },
  {
    name: 'CCT',
    description: 'Centro de Ciência e Tecnologia',
  },
  {
    name: 'CCTA',
    description: 'Centro de Ciências e Tecnologias Agropecuárias',
  },
  {
    name: 'CBB',
    description: 'Centro de Biociências e Biotecnologia',
  },
  {
    name: 'CCH',
    description: 'Centro de Ciências do Homem',
  },
  {
    name: 'LEAG',
    description: 'Laboratório de Engenharia Agrícola',
  },
  {
    name: 'LAMAV',
    description: 'Laboratório de Materiais Avançados',
  },
  {
    name: 'LENEP',
    description: 'Laboratório de Engenharia e Exploração de Petróleo',
  },
  {
    name: 'Assessoria de Comunicação',
    description: 'Assessoria de Comunicação Social - ASCOM',
  },
  {
    name: 'Pró-Reitoria de Graduação',
    description: 'PROGRAD - Pró-Reitoria de Graduação',
  },
  {
    name: 'Pró-Reitoria de Pesquisa',
    description: 'PROPEP - Pró-Reitoria de Pesquisa e Pós-Graduação',
  },
  {
    name: 'Pró-Reitoria de Extensão',
    description: 'PROEX - Pró-Reitoria de Extensão e Assuntos Comunitários',
  },
  {
    name: 'Biblioteca',
    description: 'Sistema de Bibliotecas da UENF',
  },
];

async function seedDepartments() {
  console.log('🌱 Iniciando seed de departamentos da UENF...\n');

  if (!process.env.DATABASE_URL) {
    console.error('❌ Erro: DATABASE_URL não está definida');
    process.exit(1);
  }

  // Conectar ao banco de dados
  const connection = await mysql.createConnection(process.env.DATABASE_URL);

  let created = 0;
  let skipped = 0;

  try {
    // Obter ID do admin (primeiro usuário admin no sistema)
    const [adminUsers] = await connection.execute(
      'SELECT id FROM users WHERE role = ? LIMIT 1',
      ['admin']
    );

    const adminId = adminUsers.length > 0 ? adminUsers[0].id : 1;

    for (const dept of UENF_DEPARTMENTS) {
      try {
        // Verificar se o departamento já existe
        const [existing] = await connection.execute(
          'SELECT id FROM departments WHERE name = ?',
          [dept.name]
        );

        if (existing.length > 0) {
          console.log(`⏭️  Departamento "${dept.name}" já existe, pulando...`);
          skipped++;
          continue;
        }

        // Inserir departamento
        await connection.execute(
          'INSERT INTO departments (name, description, active, createdAt, createdBy) VALUES (?, ?, ?, ?, ?)',
          [dept.name, dept.description, 1, Date.now(), adminId]
        );

        console.log(`✅ Departamento "${dept.name}" criado com sucesso`);
        created++;
      } catch (error) {
        console.error(`❌ Erro ao criar departamento "${dept.name}":`, error.message);
      }
    }

    console.log(`\n📊 Resumo:`);
    console.log(`   ✅ Criados: ${created}`);
    console.log(`   ⏭️  Pulados: ${skipped}`);
    console.log(`   📦 Total: ${UENF_DEPARTMENTS.length}`);
    console.log('\n✨ Seed concluído com sucesso!\n');
  } finally {
    await connection.end();
  }
}

// Executar seed
seedDepartments().catch((error) => {
  console.error('❌ Erro fatal ao executar seed:', error);
  process.exit(1);
});
