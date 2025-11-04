-- Script para criar o usuário e banco de dados do SceneBase
-- Execute este script conectado como usuário 'postgres' ou outro superusuário

-- 1. Criar usuário
CREATE USER scenebase_user WITH PASSWORD 'R123456r';

-- 2. Criar banco de dados
CREATE DATABASE scenebase_db OWNER scenebase_user;

-- 3. Conceder privilégios
GRANT ALL PRIVILEGES ON DATABASE scenebase_db TO scenebase_user;
