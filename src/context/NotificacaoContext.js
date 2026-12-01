// ============================================================
// context/NotificacaoContext.js - CRIA o contexto (o "canal" global)
// Fica em arquivo separado para evitar import circular e porque o
// Provider (componente) e o hook (função) ficam em arquivos próprios.
//
// Arquivos desta pasta:
//   NotificacaoContext.js   -> cria o canal (este)
//   NotificacaoProvider.jsx -> guarda o estado e oferece as funções
//   useNotificacao.js       -> atalho (hook) para usar nas páginas
// ============================================================
import { createContext } from 'react';

// Começa com null; o Provider coloca as funções aqui dentro.
export const NotificacaoContext = createContext(null);
