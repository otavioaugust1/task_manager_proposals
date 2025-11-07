#!/usr/bin/env python3
"""
Script para importar dados do Parquet para a base de dados.
Uso: python3 import_parquet.py <caminho_arquivo.parquet>
"""

import sys
import os
import pandas as pd
from datetime import datetime
import mysql.connector
from mysql.connector import Error

# Configuração de conexão com o banco de dados
DB_CONFIG = {
    'host': os.getenv('DB_HOST', 'localhost'),
    'user': os.getenv('DB_USER', 'root'),
    'password': os.getenv('DB_PASSWORD', ''),
    'database': os.getenv('DB_NAME', 'task_manager'),
    'port': int(os.getenv('DB_PORT', 3306))
}

def connect_db():
    """Conecta ao banco de dados MySQL."""
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        return conn
    except Error as e:
        print(f"Erro ao conectar ao banco de dados: {e}")
        return None

def import_parquet(file_path):
    """Importa dados do arquivo Parquet para a base de dados."""
    
    # Verificar se o arquivo existe
    if not os.path.exists(file_path):
        print(f"Erro: Arquivo '{file_path}' não encontrado.")
        sys.exit(1)
    
    # Ler o arquivo Parquet
    try:
        df = pd.read_parquet(file_path)
        print(f"✓ Arquivo lido com sucesso. Total de registros: {len(df)}")
    except Exception as e:
        print(f"Erro ao ler arquivo Parquet: {e}")
        sys.exit(1)
    
    # Validar colunas obrigatórias
    required_columns = ['NUMERO DA PROPOSTA', 'DATA', 'ENTIDADE', 'CNES', 'CNPJ']\n    missing_columns = [col for col in required_columns if col not in df.columns]\n    if missing_columns:\n        print(f\"Erro: Colunas obrigatórias ausentes: {missing_columns}\")\n        print(f\"Colunas disponíveis: {list(df.columns)}\")\n        sys.exit(1)\n    \n    # Conectar ao banco de dados\n    conn = connect_db()\n    if not conn:\n        sys.exit(1)\n    \n    cursor = conn.cursor()\n    \n    try:\n        inserted = 0\n        updated = 0\n        \n        for _, row in df.iterrows():\n            numero_proposta = str(row['NUMERO DA PROPOSTA']).strip()\n            data_proposta = str(row['DATA']).strip() if pd.notna(row['DATA']) else None\n            entidade = str(row['ENTIDADE']).strip() if pd.notna(row['ENTIDADE']) else None\n            cnes = str(row['CNES']).strip() if pd.notna(row['CNES']) else None\n            cnpj = str(row['CNPJ']).strip() if pd.notna(row['CNPJ']) else None\n            \n            # Verificar se a proposta já existe\n            cursor.execute(\n                \"SELECT id FROM propostas WHERE numero_proposta = %s\",\n                (numero_proposta,)\n            )\n            existing = cursor.fetchone()\n            \n            if existing:\n                # Atualizar proposta existente\n                cursor.execute(\n                    \"UPDATE propostas SET data_proposta = %s, entidade = %s, cnes = %s, cnpj = %s, updatedAt = NOW() WHERE numero_proposta = %s\",\n                    (data_proposta, entidade, cnes, cnpj, numero_proposta)\n                )\n                updated += 1\n            else:\n                # Inserir nova proposta\n                cursor.execute(\n                    \"INSERT INTO propostas (numero_proposta, data_proposta, entidade, cnes, cnpj, status_percentual, dias_decorridos, atencao, createdAt, updatedAt) VALUES (%s, %s, %s, %s, %s, 0, 0, 'NORMAL', NOW(), NOW())\",\n                    (numero_proposta, data_proposta, entidade, cnes, cnpj)\n                )\n                inserted += 1\n        \n        conn.commit()\n        print(f\"✓ Importação concluída!\")\n        print(f\"  - Propostas inseridas: {inserted}\")\n        print(f\"  - Propostas atualizadas: {updated}\")\n        \n    except Error as e:\n        print(f\"Erro ao inserir dados: {e}\")\n        conn.rollback()\n    finally:\n        cursor.close()\n        conn.close()\n\nif __name__ == \"__main__\":\n    if len(sys.argv) < 2:\n        print(\"Uso: python3 import_parquet.py <caminho_arquivo.parquet>\")\n        sys.exit(1)\n    \n    file_path = sys.argv[1]\n    import_parquet(file_path)\n
