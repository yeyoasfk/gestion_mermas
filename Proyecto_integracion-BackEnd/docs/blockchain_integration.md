# Integración Blockchain (Hyperledger Fabric) - Proyecto "Gestión de Inventario Inteligente"

Resumen rápido
- Objetivo: garantizar trazabilidad, inmutabilidad y auditoría para mermas y lotes.
- Enfoque inicial: usar Hyperledger Fabric en modo desarrollo (test-network o minifabric).
- Diseño práctico: desplegar chaincode en Node.js y exponer un pequeño *fabric-connector* (servicio Node.js) que use Fabric Node SDK. Django interactúa con ese conector vía HTTP (cliente ligero ya incluido en `gestion_inventario/blockchain/fabric_client.py`).

Arquitectura propuesta
- Red Fabric (test-network/minifabric) con un canal `mychannel`.
- Chaincode (Node.js) con funciones: `RegisterMerma`, `RegisterMermaMovement`, `UpdateMermaStatus`, `GetMermaHistory`, `RegisterLote`, `GetLoteHistory`, `DeactivateMerma`.
- Servicio `fabric-connector` (Node.js) que expondrá endpoints REST:
  - `POST /api/chaincode/submit` -> submit transaction (fcn + args)
  - `POST /api/chaincode/evaluate` -> evaluate (query)
- Django (backend) usará `gestion_inventario/blockchain/fabric_client.py` para comunicarse con el conector.
- Frontend (React) consumirá endpoints Django nuevos: `/api/mermas/{id}/historial/` y `/api/lotes/{id}/historial/`.

¿Por qué usar un conector Node.js?
- Fabric tiene un SDK oficial para Node.js y Go. La comunidad Python tiene proyectos (fabric-sdk-py) menos estables.
- Separar la integración en un servicio facilita migraciones, testing y aislamiento de dependencias (Docker para Fabric y Node service).

Estructura de archivos añadidos
- `gestion_inventario/blockchain/fabric_client.py` : cliente HTTP ligero para el conector.
- `gestion_inventario/models.py` : campos `blockchain_tx_id` añadidos a `Lote` y `RegistroMerma`.
- `gestion_inventario/serializers.py` : expone `blockchain_tx_id` en serializer para merma y lote.
- `gestion_inventario/views/data_views.py` : endpoints `merma_historial` y `lote_historial`.
- `docs/blockchain_integration.md` : esta documentación.

Chaincode (resumen de funciones necesarias)
- RegisterMerma(mermaId, data)
- UpdateMermaStatus(mermaId, estado, usuario)
- RegisterMermaMovement(mermaId, origen, destino, usuario)
- GetMermaHistory(mermaId)
- RegisterLote(loteId, data)
- GetLoteHistory(loteId)
- DeactivateMerma(mermaId, usuario)

Despliegue mínimo (test-network)
1. Instalar dependencias: Docker, Docker Compose, Node.js (v16/18), Go (si usas chaincode en Go).
2. Clonar Fabric samples y lanzar `test-network`:

```powershell
cd ~\fabric-samples\test-network
./network.sh up createChannel -c mychannel -ca
```

3. Empaquetar e instalar el chaincode (si es Node.js, seguir el tutorial de `test-network`):

```powershell
# desde test-network
./network.sh deployCC -ccn merma_chaincode -ccp ../path/to/chaincode -ccl node
```

4. Levantar el `fabric-connector` (servicio Node.js) que use Fabric SDK y que exponga `/api/chaincode/submit` y `/api/chaincode/evaluate`. Configurable con variables env:
- `FABRIC_WALLET_PATH`
- `FABRIC_CONNECTION_PROFILE` (network profile json)
- `FABRIC_CHANNEL_NAME` (ej: mychannel)
- `FABRIC_CHAINCODE_NAME` (ej: merma_chaincode)

Ejemplo mínimo de endpoints del conector (pseudocódigo):
- POST /api/chaincode/submit { channel, chaincode, fcn, args }
- POST /api/chaincode/evaluate { channel, chaincode, fcn, args }

El conector debe devolver JSON con `txId` y/o la respuesta del chaincode.

Cómo probar desde Django (desarrollo)
- Configurar env var en el entorno donde corre Django (o en `.env`):
  - `FABRIC_CONNECTOR_URL=http://localhost:4000`
  - `FABRIC_CHAINCODE_NAME=merma_chaincode`
  - `FABRIC_CHANNEL_NAME=mychannel`
- Crear una merma desde la API existente (`POST /api/registrar_merma/`), el backend intentará registrar la merma en blockchain y guardará `blockchain_tx_id` en el registro.
- Consultar historial: `GET /api/mermas/{id}/historial/` (devuelve la estructura que el chaincode/conector retornen de `GetMermaHistory`).

Alternativa si Fabric no es viable ahora
- Opción simple y rápida: usar una base de datos append-only para registro de eventos (por ejemplo una tabla `BlockchainEvent` que guarde payloads + hash SHA256). Esto provee inmutabilidad relativa (audit trail) y permite migrar fácilmente más adelante:
  - Cuando se quiera migrar a Fabric, escribir un migrador que lea eventos y los someta al ledger.
- Opción EVM: usar Ganache/Hardhat + contratos Solidity si se prefiere ecosistema EVM. Django interactuaría con Web3.py.

Siguientes pasos prácticos que puedo ejecutar ahora
1. Añadir las llamadas a blockchain en los puntos críticos (ya inicié esto: `registrar_merma`, `aprobar_merma`, `rechazar_merma`, `registrar_merma_aprobada`, `eliminar_merma`).
2. Crear el esqueleto del `fabric-connector` (servicio Node.js) y el chaincode básico (Node.js) — puedo generarlo si quieres.
3. Añadir tests unitarios e integración básicos para el cliente y las rutas nuevas.

¿Cómo quieres que proceda ahora?
- Opción A: Genero el `fabric-connector` (Node.js) + chaincode Node.js mínimo y scripts para `test-network`.
- Opción B: Preparo migraciones (Django) y tests unitarios, y te dejo la parte de Fabric/Node para cuando confirmes (si no quieres que cree servicios Node aquí).

Dime cuál opción prefieres y avanzo con esa iteración. Si quieres que genere el chaincode y conector, indícame si prefieres chaincode en Node.js o Go (recomiendo Node.js para compatibilidad con el conector).