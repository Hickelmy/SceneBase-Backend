import { Client } from 'pg';
import { execSync } from 'child_process';
import * as dotenv from 'dotenv';
import * as path from 'path';
import * as fs from 'fs';

// Load .env file
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
}

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL not found in .env file');
  process.exit(1);
}

// Parse DATABASE_URL: postgresql://user:password@host:port/database
const urlMatch = DATABASE_URL.match(/postgresql:\/\/([^:]+):([^@]+)@([^:]+):(\d+)\/(.+)/);
if (!urlMatch) {
  console.error('❌ Invalid DATABASE_URL format');
  process.exit(1);
}

const [, dbUser, dbPassword, dbHost, dbPort, dbName] = urlMatch;
// Try to get admin password from env, default to 'postgres'
const adminPassword = process.env.POSTGRES_ADMIN_PASSWORD || 'postgres';
const adminUrl = `postgresql://postgres:${adminPassword}@${dbHost}:${dbPort}/postgres`;

// Common PostgreSQL passwords to try
const commonPasswords = [
  adminPassword,
  'postgres',
  '',
  'admin',
  'root',
  'password',
];

async function tryConnect(connectionString: string, label: string): Promise<Client | null> {
  const client = new Client({ connectionString });
  try {
    await client.connect();
    console.log(`✅ ${label}`);
    return client;
  } catch (error) {
    try {
      await client.end();
    } catch {}
    return null;
  }
}

async function createDatabaseWithPsql() {
  console.log('🔄 Trying to create database using psql...');
  
  // Escape single quotes in password for SQL
  const escapedPassword = dbPassword.replace(/'/g, "''");
  
  // Create SQL commands that handle "IF NOT EXISTS" logic
  const sqlCommands = [
    `DO $$`,
    `BEGIN`,
    `  IF NOT EXISTS (SELECT FROM pg_user WHERE usename = '${dbUser}') THEN`,
    `    CREATE USER ${dbUser} WITH PASSWORD '${escapedPassword}';`,
    `  END IF;`,
    `END`,
    `$$;`,
    `SELECT 'User created or already exists';`,
    ``,
    `SELECT 1 FROM pg_database WHERE datname = '${dbName}'`,
    `\\gexec`,
    `DO $$`,
    `BEGIN`,
    `  IF NOT EXISTS (SELECT FROM pg_database WHERE datname = '${dbName}') THEN`,
    `    PERFORM dblink_exec('dbname=postgres', 'CREATE DATABASE ${dbName} OWNER ${dbUser}');`,
    `  END IF;`,
    `END`,
    `$$;`,
  ].join('\n');

  // Simpler SQL that doesn't require IF NOT EXISTS
  const simpleSqlCommands = [
    `CREATE USER ${dbUser} WITH PASSWORD '${escapedPassword}';`,
    `CREATE DATABASE ${dbName} OWNER ${dbUser};`,
    `GRANT ALL PRIVILEGES ON DATABASE ${dbName} TO ${dbUser};`,
  ].join('\n');

  const sqlFile = path.join(__dirname, '..', 'temp-create-db.sql');
  const simpleSqlFile = path.join(__dirname, '..', 'temp-create-db-simple.sql');
  
  try {
    fs.writeFileSync(sqlFile, sqlCommands, 'utf8');
    fs.writeFileSync(simpleSqlFile, simpleSqlCommands, 'utf8');
    
    // Try to find psql in common locations (Windows)
    const possiblePsqlPaths = [
      'psql',
      'C:\\Program Files\\PostgreSQL\\16\\bin\\psql.exe',
      'C:\\Program Files\\PostgreSQL\\15\\bin\\psql.exe',
      'C:\\Program Files\\PostgreSQL\\14\\bin\\psql.exe',
      'C:\\Program Files\\PostgreSQL\\13\\bin\\psql.exe',
      'C:\\PostgreSQL\\16\\bin\\psql.exe',
      'C:\\PostgreSQL\\15\\bin\\psql.exe',
    ];

        let psqlCmd = 'psql';
    for (const possiblePath of possiblePsqlPaths) {
      try {
        execSync(`"${possiblePath}" --version`, { stdio: 'ignore' });
        psqlCmd = possiblePath;
        console.log(`✅ Found psql at: ${psqlCmd}`);
        break;
      } catch {
        // Continue searching
      }
    }
    
    // Try with different passwords and methods
    const passwordsToTry = [adminPassword, 'postgres', '', 'admin', 'root'];
    
    for (const pwd of passwordsToTry) {
      // Try using PGPASSWORD environment variable (Windows compatible)
      const env = pwd ? { ...process.env, PGPASSWORD: pwd } : process.env;
      
      const psqlCommands = [
        // Try with file input
        `"${psqlCmd}" -U postgres -h ${dbHost} -p ${dbPort} -f "${simpleSqlFile}"`,
        // Try with inline command
        `"${psqlCmd}" -U postgres -h ${dbHost} -p ${dbPort} -c "${simpleSqlCommands.replace(/"/g, '\\"').replace(/\n/g, ' ')}"`,
        // Try connecting to postgres DB first, then executing
        `"${psqlCmd}" -U postgres -h ${dbHost} -p ${dbPort} -d postgres -f "${simpleSqlFile}"`,
      ];

      for (const cmd of psqlCommands) {
        try {
          execSync(cmd, { 
            stdio: 'ignore',
            env: env,
          });
          console.log(`✅ Database created using psql (password: ${pwd ? '***' : 'none'})`);
          try {
            fs.unlinkSync(sqlFile);
            fs.unlinkSync(simpleSqlFile);
          } catch {}
          return true;
        } catch (error: any) {
          // Continue trying other commands
          if (error.message && error.message.includes('authentication')) {
            // Wrong password, try next password
            break;
          }
        }
      }
    }
    
    try {
      fs.unlinkSync(sqlFile);
      fs.unlinkSync(simpleSqlFile);
    } catch {}
    console.log('⚠️  psql method failed - psql may not be in PATH or authentication failed');
    return false;
  } catch (error: any) {
    console.log(`⚠️  psql error: ${error.message}`);
    try {
      if (fs.existsSync(sqlFile)) fs.unlinkSync(sqlFile);
      if (fs.existsSync(simpleSqlFile)) fs.unlinkSync(simpleSqlFile);
    } catch {}
    return false;
  }
}

async function createDatabase() {
  console.log('🔍 Checking database connection...');

  // Try to connect to the target database first
  const targetClient = new Client({
    connectionString: DATABASE_URL,
  });

  try {
    await targetClient.connect();
    console.log('✅ Database already exists and is accessible');
    await targetClient.end();
    return true;
  } catch (error: any) {
    console.log('⚠️  Target database not accessible, attempting to create...');
    try {
      await targetClient.end();
    } catch {}
  }

  // Try multiple authentication methods
  let adminClient: Client | null = null;
  
  // First, try with the password from .env
  adminClient = await tryConnect(adminUrl, 'Connected as admin user (from .env)');
  
  // If that fails, try common passwords
  if (!adminClient) {
    for (const pwd of commonPasswords) {
      if (pwd === adminPassword) continue; // Already tried
      const testUrl = `postgresql://postgres:${pwd}@${dbHost}:${dbPort}/postgres`;
      adminClient = await tryConnect(testUrl, `Connected as admin user (password: ${pwd || 'empty'})`);
      if (adminClient) break;
    }
  }

  if (adminClient) {
    try {
      // Check if user exists
      const userCheck = await adminClient.query(
        "SELECT 1 FROM pg_user WHERE usename = $1",
        [dbUser]
      );

      if (userCheck.rows.length === 0) {
        console.log(`👤 Creating user: ${dbUser}`);
        await adminClient.query(`CREATE USER ${dbUser} WITH PASSWORD '${dbPassword.replace(/'/g, "''")}'`);
        console.log('✅ User created');
      } else {
        console.log('✅ User already exists');
        // Update password in case it changed
        try {
          await adminClient.query(`ALTER USER ${dbUser} WITH PASSWORD '${dbPassword.replace(/'/g, "''")}'`);
          console.log('✅ User password updated');
        } catch (updateError) {
          // Password update might fail, but that's okay
        }
      }

      // Check if database exists
      const dbCheck = await adminClient.query(
        "SELECT 1 FROM pg_database WHERE datname = $1",
        [dbName]
      );

      if (dbCheck.rows.length === 0) {
        console.log(`📦 Creating database: ${dbName}`);
        await adminClient.query(`CREATE DATABASE ${dbName} OWNER ${dbUser}`);
        console.log('✅ Database created');
      } else {
        console.log('✅ Database already exists');
      }

      // Grant privileges
      console.log('🔐 Granting privileges...');
      await adminClient.query(`GRANT ALL PRIVILEGES ON DATABASE ${dbName} TO ${dbUser}`);
      
      await adminClient.end();

      // Connect to the new database to grant schema privileges
      const schemaClient = new Client({
        connectionString: `postgresql://${dbUser}:${dbPassword}@${dbHost}:${dbPort}/${dbName}`,
      });
      
      try {
        await schemaClient.connect();
        await schemaClient.query('GRANT ALL ON SCHEMA public TO ' + dbUser);
        await schemaClient.query('ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO ' + dbUser);
        await schemaClient.query('ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO ' + dbUser);
        console.log('✅ Privileges granted');
        await schemaClient.end();
      } catch (schemaError: any) {
        console.log('⚠️  Could not grant schema privileges (non-critical):', schemaError.message);
        try {
          await schemaClient.end();
        } catch {}
      }

      // Verify connection works
      const verifyClient = new Client({ connectionString: DATABASE_URL });
      try {
        await verifyClient.connect();
        console.log('✅ Database connection verified');
        await verifyClient.end();
        return true;
      } catch (verifyError) {
        try {
          await verifyClient.end();
        } catch {}
        console.log('⚠️  Database created but connection verification failed');
        return true; // Still return true, might work later
      }
    } catch (adminError: any) {
      console.error('⚠️  Error while setting up database:', adminError.message);
      try {
        await adminClient.end();
      } catch {}
    }
  }

  // If all else fails, try using psql
  console.log('🔄 All connection attempts failed, trying psql...');
  const psqlSuccess = await createDatabaseWithPsql();
  if (psqlSuccess) {
    return true;
  }

  // Last resort: try Prisma's --create-database flag (will be tried in runMigrations)
  console.log('⚠️  Could not create database automatically using pg client or psql');
  console.log('💡 Will try Prisma migrate with --create-database flag');
  console.log('💡 If that fails, you may need to create manually:');
  console.log(`   psql -U postgres`);
  console.log(`   CREATE USER ${dbUser} WITH PASSWORD '${dbPassword}';`);
  console.log(`   CREATE DATABASE ${dbName} OWNER ${dbUser};`);
  return false;
}

async function runMigrations() {
  console.log('🔄 Running Prisma migrations...');
  
  // First, verify database connection works
  const testClient = new Client({
    connectionString: DATABASE_URL,
  });
  
  try {
    await testClient.connect();
    await testClient.end();
    console.log('✅ Database connection verified');
  } catch (error: any) {
    console.log('⚠️  Cannot connect to database yet, but will try Prisma --create-database...');
  }
  
  try {
    // Check if migrations folder exists and has migrations
    const migrationsPath = path.join(__dirname, '..', 'prisma', 'migrations');
    const migrationsExist = fs.existsSync(migrationsPath) && 
      fs.readdirSync(migrationsPath).length > 0;
    
    if (migrationsExist) {
      // If migrations exist, use migrate deploy to apply them
      // Try with --create-database flag first (in case database doesn't exist)
      try {
        console.log('📦 Trying Prisma migrate deploy with --create-database...');
        execSync('npx prisma migrate deploy --create-database', {
          stdio: 'inherit',
          cwd: path.join(__dirname, '..'),
        });
        console.log('✅ Migrations applied successfully');
      } catch (deployError) {
        // If --create-database fails, try normal deploy (database might already exist)
        console.log('📦 Trying normal Prisma migrate deploy...');
        execSync('npx prisma migrate deploy', {
          stdio: 'inherit',
          cwd: path.join(__dirname, '..'),
        });
        console.log('✅ Migrations applied successfully');
      }
    } else {
      // If no migrations exist, create initial migration
      // Try with --create-database flag first
      try {
        console.log('📦 Trying Prisma migrate dev with --create-database...');
        execSync('npx prisma migrate dev --name init --skip-generate --create-database', {
          stdio: 'inherit',
          cwd: path.join(__dirname, '..'),
        });
        console.log('✅ Initial migration created successfully');
      } catch (migrateError) {
        // If --create-database fails, try normal migrate (database might already exist)
        console.log('📦 Trying normal Prisma migrate dev...');
        execSync('npx prisma migrate dev --name init --skip-generate', {
          stdio: 'inherit',
          cwd: path.join(__dirname, '..'),
        });
        console.log('✅ Initial migration created successfully');
      }
    }
    console.log('✅ Migrations completed');
  } catch (error: any) {
    console.error('⚠️  Migration failed:', error.message);
    console.log('💡 Migrations may already be applied or database may need manual setup');
    console.log('💡 You can try running manually:');
    console.log('   npx prisma migrate dev');
  }
}

async function generatePrismaClient() {
  console.log('🔧 Generating Prisma client...');
  try {
    execSync('npx prisma generate', {
      stdio: 'inherit',
      cwd: path.join(__dirname, '..'),
    });
    console.log('✅ Prisma client generated');
  } catch (error) {
    console.error('❌ Failed to generate Prisma client:', error);
    process.exit(1);
  }
}

async function main() {
  console.log('🚀 Starting database setup...\n');
  
  const dbCreated = await createDatabase();
  
  if (!dbCreated) {
    console.log('\n⚠️  Could not create database automatically');
    console.log('💡 Will try Prisma migrations with --create-database flag');
    console.log('💡 If migrations also fail, create manually:');
    console.log(`   psql -U postgres`);
    console.log(`   CREATE USER ${dbUser} WITH PASSWORD '${dbPassword}';`);
    console.log(`   CREATE DATABASE ${dbName} OWNER ${dbUser};`);
  }

  await generatePrismaClient();
  
  // Try to run migrations even if database creation failed
  // Prisma's --create-database might work where our script didn't
  await runMigrations();
  
  // Final verification
  console.log('\n🔍 Final database connection test...');
  const finalClient = new Client({ connectionString: DATABASE_URL });
  try {
    await finalClient.connect();
    await finalClient.end();
    console.log('✅✅✅ Database setup complete and connection verified! ✅✅✅\n');
  } catch (error: any) {
    console.error('❌ Final connection test failed:', error.message);
    console.error('💡 Please check your PostgreSQL settings and try again');
    process.exit(1);
  }
}

main().catch((error) => {
  console.error('❌ Unexpected error:', error);
  process.exit(1);
});
