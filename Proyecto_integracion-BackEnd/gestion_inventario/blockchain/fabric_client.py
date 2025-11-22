"""
Cliente ligero para interactuar con un conector de Hyperledger Fabric.

Diseño:
- Para simplicidad y compatibilidad con Fabric SDK (Node/Go), este cliente hace llamadas HTTP
  a un servicio "fabric-connector" que ejecuta el SDK de Fabric y expone endpoints REST.
- Variables de entorno configurables:
  - FABRIC_CONNECTOR_URL: base URL del conector (ej: http://localhost:4000)
  - FABRIC_CHAINCODE_NAME: nombre del chaincode
  - FABRIC_CHANNEL_NAME: nombre del canal

El conector REST no está incluido aquí; en la documentación propongo un pequeño servicio Node.js
que usa Fabric Node SDK y expone los endpoints usados abajo.

Funciones principales:
- submit_transaction(operation, payload): invoca transacción (submit)
- evaluate_transaction(operation, payload): consulta (query)
- helpers: register_merma, update_merma_status, get_merma_history, register_lote, get_lote_history
"""

import os
import requests
from typing import Optional, Dict, Any

FABRIC_CONNECTOR_URL = os.getenv('FABRIC_CONNECTOR_URL', 'http://localhost:4000')
FABRIC_CHAINCODE_NAME = os.getenv('FABRIC_CHAINCODE_NAME', 'merma_chaincode')
FABRIC_CHANNEL_NAME = os.getenv('FABRIC_CHANNEL_NAME', 'mychannel')

TIMEOUT = 10

class FabricClientError(Exception):
    pass

class FabricClient:
    def __init__(self, base_url: str = None, chaincode_name: str = None, channel_name: str = None):
        self.base_url = base_url or FABRIC_CONNECTOR_URL
        self.chaincode = chaincode_name or FABRIC_CHAINCODE_NAME
        self.channel = channel_name or FABRIC_CHANNEL_NAME

    def _post(self, path: str, data: Dict[str, Any]) -> Dict[str, Any]:
        url = f"{self.base_url.rstrip('/')}/{path.lstrip('/')}"
        try:
            resp = requests.post(url, json=data, timeout=TIMEOUT)
            resp.raise_for_status()
            return resp.json()
        except Exception as e:
            raise FabricClientError(f"Error POST {url}: {str(e)}")

    def _get(self, path: str, params: Dict[str, Any] = None) -> Dict[str, Any]:
        url = f"{self.base_url.rstrip('/')}/{path.lstrip('/')}"
        try:
            resp = requests.get(url, params=params or {}, timeout=TIMEOUT)
            resp.raise_for_status()
            return resp.json()
        except Exception as e:
            raise FabricClientError(f"Error GET {url}: {str(e)}")

    def submit_transaction(self, function_name: str, args: Dict[str, Any]) -> Dict[str, Any]:
        """Envía una transacción que modifica el ledger. Devuelve el JSON del conector (incluye txId)."""
        payload = {
            'channel': self.channel,
            'chaincode': self.chaincode,
            'fcn': function_name,
            'args': args
        }
        return self._post('/api/chaincode/submit', payload)

    def evaluate_transaction(self, function_name: str, args: Dict[str, Any]) -> Dict[str, Any]:
        payload = {
            'channel': self.channel,
            'chaincode': self.chaincode,
            'fcn': function_name,
            'args': args
        }
        return self._post('/api/chaincode/evaluate', payload)

    # Helpers
    def register_merma(self, merma_id: int, merma_data: Dict[str, Any]) -> str:
        """Registra un evento "create" de merma. Retorna tx_id"""
        result = self.submit_transaction('RegisterMerma', {'mermaId': str(merma_id), 'data': merma_data})
        return result.get('txId') or result.get('tx_id')

    def update_merma_status(self, merma_id: int, status: str, usuario: str) -> str:
        result = self.submit_transaction('UpdateMermaStatus', {'mermaId': str(merma_id), 'estado': status, 'usuario': usuario})
        return result.get('txId') or result.get('tx_id')

    def register_merma_movement(self, merma_id: int, origen: str, destino: str, usuario: str) -> str:
        result = self.submit_transaction('RegisterMermaMovement', {'mermaId': str(merma_id), 'origen': origen, 'destino': destino, 'usuario': usuario})
        return result.get('txId') or result.get('tx_id')

    def get_merma_history(self, merma_id: int) -> Dict[str, Any]:
        result = self.evaluate_transaction('GetMermaHistory', {'mermaId': str(merma_id)})
        return result

    def register_lote(self, lote_id: int, lote_data: Dict[str, Any]) -> str:
        result = self.submit_transaction('RegisterLote', {'loteId': str(lote_id), 'data': lote_data})
        return result.get('txId') or result.get('tx_id')

    def get_lote_history(self, lote_id: int) -> Dict[str, Any]:
        result = self.evaluate_transaction('GetLoteHistory', {'loteId': str(lote_id)})
        return result

# Instancia global por conveniencia
fabric_client = FabricClient()
